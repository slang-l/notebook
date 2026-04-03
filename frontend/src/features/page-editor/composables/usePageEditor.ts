import type { PageContent } from '@/entities/page/types'
import { editorAdapter, DOC_FORMAT_YJS_V1 } from '@/infrastructure/editor/blocksuite'
import { localPageContentRepository } from '@/infrastructure/storage/repositories/local-page-content.repository'
import { AUTOSAVE_DEBOUNCE_MS, STORAGE_KEYS } from '@/shared/constants'
import type { PageId } from '@/shared/types'
import { useEditorStore } from '@/stores/editor.store'
import { useWorkspaceStore } from '@/stores/workspace.store'
import { onMounted, onUnmounted, watch, type Ref } from 'vue'

/**
 * 页面编辑器 composable —— 管理 BlockSuite 编辑器的完整生命周期。
 *
 * 职责：
 * 1. 创建 AffineEditorContainer 并挂载到 containerRef
 * 2. 监听 workspaceStore.currentPageId 切换文档
 * 3. 从 repository 加载已保存内容，或创建空白文档
 * 4. 监听内容变更并自动保存（debounce）
 * 5. 页面切换前保存脏数据
 * 6. 组件卸载时清理资源
 *
 * @param containerRef - 编辑器挂载容器的 DOM ref
 */
export function usePageEditor(containerRef: Ref<HTMLElement | null>) {
  const workspaceStore = useWorkspaceStore()
  const editorStore = useEditorStore()

  let editor: InstanceType<typeof import('@blocksuite/presets').AffineEditorContainer> | null = null
  let unsubChange: (() => void) | null = null
  let saveTimerId: ReturnType<typeof setTimeout> | null = null
  let editorMounted = false

  // ---- 编辑器初始化 ----

  onMounted(() => {
    if (!containerRef.value) return
    editor = editorAdapter.createEditorElement()
    editor.style.width = '100%'
    editor.style.height = '100%'
    editorMounted = true

    if (workspaceStore.currentPageId) {
      loadPage(workspaceStore.currentPageId)
    }
  })

  // ---- 页面切换 ----

  watch(
    () => workspaceStore.currentPageId,
    async (newId, oldId) => {
      if (!editorMounted) return

      if (oldId && editorStore.isDirty) {
        await flushSave(oldId)
      }

      cleanupListeners()

      if (newId) {
        await loadPage(newId)
      } else {
        editorStore.reset()
      }
    },
  )

  // ---- 核心操作 ----

  /**
   * 挂载编辑器到 DOM。
   * 必须在 editor.doc 已设置之后调用，否则 connectedCallback 会因 doc 为空而报错。
   */
  function mountEditorIfNeeded(): void {
    if (!editor || !containerRef.value) return
    if (!editor.parentElement) {
      containerRef.value.appendChild(editor)
    }
  }

  async function loadPage(pageId: PageId): Promise<void> {
    editorStore.setLoading(pageId)

    try {
      let doc = editorAdapter.getDoc(pageId)

      if (!doc) {
        const saved = await localPageContentRepository.getContent(pageId)
        if (saved?.content && typeof saved.content === 'string') {
          doc = editorAdapter.createDocWithSavedContent(pageId, saved.content)
        } else {
          doc = editorAdapter.createFreshDoc(pageId)
        }
      }

      if (editor) {
        editor.doc = doc
        mountEditorIfNeeded()
      }

      setupChangeListener(pageId)
      editorStore.setReady()
    } catch (err) {
      console.error('[usePageEditor] Failed to load page:', err)
      editorStore.setError(String(err))
    }
  }

  function setupChangeListener(pageId: PageId): void {
    unsubChange = editorAdapter.onDocChange(pageId, () => {
      if (editorStore.activePageId !== pageId) return
      editorStore.markDirty()
      scheduleSave(pageId)
    })
  }

  // ---- 自动保存 ----

  function scheduleSave(pageId: PageId): void {
    if (saveTimerId !== null) clearTimeout(saveTimerId)
    saveTimerId = setTimeout(() => {
      doSave(pageId)
    }, AUTOSAVE_DEBOUNCE_MS)
  }

  async function doSave(pageId: PageId): Promise<void> {
    if (!editorStore.isDirty) return

    editorStore.setSaving()
    try {
      const serialized = editorAdapter.serializeDoc(pageId)
      if (serialized !== null) {
        const pageContent: PageContent = {
          pageId,
          docFormat: DOC_FORMAT_YJS_V1,
          content: serialized,
          version: 1,
        }
        await localPageContentRepository.saveContent(pageId, pageContent)
      }
      editorStore.setSaved()
    } catch (err) {
      console.error('[usePageEditor] Failed to save:', err)
      editorStore.setError(`保存失败: ${err}`)
    }
  }

  async function flushSave(pageId: PageId): Promise<void> {
    if (saveTimerId !== null) {
      clearTimeout(saveTimerId)
      saveTimerId = null
    }
    await doSave(pageId)
  }

  // ---- beforeunload 兜底（同步写入） ----

  function handleBeforeUnload(): void {
    if (!editorStore.isDirty || !editorStore.activePageId) return

    const pageId = editorStore.activePageId
    const serialized = editorAdapter.serializeDoc(pageId)
    if (serialized === null) return

    try {
      const pageContent: PageContent = {
        pageId,
        docFormat: DOC_FORMAT_YJS_V1,
        content: serialized,
        version: 1,
      }
      localStorage.setItem(
        `${STORAGE_KEYS.PAGE_CONTENT_PREFIX}${pageId}`,
        JSON.stringify(pageContent),
      )
    } catch {
      // localStorage 满等边界情况 —— 静默失败
    }
  }

  onMounted(() => {
    window.addEventListener('beforeunload', handleBeforeUnload)
  })

  // ---- 清理 ----

  function cleanupListeners(): void {
    if (unsubChange) {
      unsubChange()
      unsubChange = null
    }
    if (saveTimerId !== null) {
      clearTimeout(saveTimerId)
      saveTimerId = null
    }
  }

  onUnmounted(async () => {
    window.removeEventListener('beforeunload', handleBeforeUnload)
    cleanupListeners()

    if (editorStore.isDirty && editorStore.activePageId) {
      await doSave(editorStore.activePageId)
    }

    if (editor) {
      editor.remove()
      editor = null
    }
    editorMounted = false
  })

  return {
    /** 手动触发保存（供外部调用） */
    save: async () => {
      if (editorStore.activePageId) {
        await flushSave(editorStore.activePageId)
      }
    },
  }
}
