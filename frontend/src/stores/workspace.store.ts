import type { PageMeta, PageTreeNode, UpdatePageInput } from '@/entities/page/types'
import { buildPageTree } from '@/entities/page/model/build-page-tree'
import type { Workspace } from '@/entities/workspace/types'
import { DEFAULT_WORKSPACE_NAME, MAX_RECENT_PAGES, STORAGE_KEYS } from '@/shared/constants'
import type { PageId } from '@/shared/types'
import { nowISO } from '@/shared/utils/date'
import { generateId } from '@/shared/utils/id'
import { localStorageAdapter } from '@/infrastructure/storage/adapters/local-storage.adapter'
import { localPageRepository } from '@/infrastructure/storage/repositories/local-page.repository'
import { localRecentRepository } from '@/infrastructure/storage/repositories/local-recent.repository'
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

export const useWorkspaceStore = defineStore('workspace', () => {
  // ---- state ----
  const workspace = ref<Workspace>({
    id: 'default',
    name: DEFAULT_WORKSPACE_NAME,
    createdAt: nowISO(),
    updatedAt: nowISO(),
  })

  const pages = ref<PageMeta[]>([])
  const currentPageId = ref<PageId | null>(null)
  const recentPageIds = ref<PageId[]>([])
  const expandedPageIds = ref<Set<PageId>>(new Set())
  const initialized = ref(false)

  // ---- getters ----
  const activePages = computed(() => pages.value.filter((p) => !p.isDeleted))

  const deletedPages = computed(() => pages.value.filter((p) => p.isDeleted))

  const favoritePages = computed(() => activePages.value.filter((p) => p.isFavorite))

  const recentPages = computed(() => {
    return recentPageIds.value
      .map((id) => activePages.value.find((p) => p.id === id))
      .filter((p): p is PageMeta => p !== undefined)
  })

  const currentPage = computed(() =>
    pages.value.find((p) => p.id === currentPageId.value && !p.isDeleted) ?? null,
  )

  const pageTree = computed<PageTreeNode[]>(() =>
    buildPageTree(pages.value, expandedPageIds.value),
  )

  // ---- initialization ----
  async function initialize(): Promise<void> {
    if (initialized.value) return

    const storedPages = await localPageRepository.listPageMetas()
    pages.value = storedPages

    const storedRecent = await localRecentRepository.getRecentPageIds()
    recentPageIds.value = storedRecent

    const storedWorkspace = localStorageAdapter.get<Workspace>(STORAGE_KEYS.WORKSPACE)
    if (storedWorkspace) workspace.value = storedWorkspace

    initialized.value = true
  }

  // ---- persistence helpers ----
  function persistPages(): void {
    localPageRepository.saveAllPages([...pages.value]).catch((err) => {
      console.error('[WorkspaceStore] Failed to persist pages:', err)
    })
  }

  function persistRecent(): void {
    localRecentRepository.saveRecentPageIds([...recentPageIds.value]).catch((err) => {
      console.error('[WorkspaceStore] Failed to persist recent pages:', err)
    })
  }

  // ---- page CRUD actions ----

  /**
   * 创建新页面。同步返回 PageMeta，持久化在后台异步完成。
   */
  function createPage(title: string, parentId: PageId | null = null): PageMeta {
    const now = nowISO()
    const siblings = activePages.value.filter((p) => p.parentId === parentId)
    const maxSort = siblings.reduce((max, p) => Math.max(max, p.sortOrder), 0)

    const newPage: PageMeta = {
      id: generateId(),
      title: title || '无标题',
      parentId,
      isFavorite: false,
      isDeleted: false,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
      sortOrder: maxSort + 1,
    }

    pages.value.push(newPage)
    persistPages()

    if (parentId) {
      expandedPageIds.value.add(parentId)
    }

    return newPage
  }

  function updatePage(id: PageId, patch: UpdatePageInput): void {
    const index = pages.value.findIndex((p) => p.id === id)
    if (index === -1) return

    pages.value[index] = {
      ...pages.value[index],
      ...patch,
      updatedAt: nowISO(),
    }
    persistPages()
  }

  function softDeletePage(id: PageId): void {
    const now = nowISO()
    const idsToDelete = collectDescendantIds(id, false)
    idsToDelete.add(id)

    for (const targetId of idsToDelete) {
      const idx = pages.value.findIndex((p) => p.id === targetId)
      if (idx !== -1) {
        pages.value[idx] = {
          ...pages.value[idx],
          isDeleted: true,
          deletedAt: now,
          updatedAt: now,
        }
      }
    }
    persistPages()
    removeFromRecent(id)
  }

  function restorePage(id: PageId): void {
    const page = pages.value.find((p) => p.id === id)
    if (!page) return

    const parentExists =
      page.parentId != null && activePages.value.some((p) => p.id === page.parentId)

    const idsToRestore = collectDescendantIds(id, true)
    idsToRestore.add(id)

    const now = nowISO()
    for (const targetId of idsToRestore) {
      const idx = pages.value.findIndex((p) => p.id === targetId)
      if (idx !== -1) {
        pages.value[idx] = {
          ...pages.value[idx],
          isDeleted: false,
          deletedAt: null,
          parentId: targetId === id && !parentExists ? null : pages.value[idx].parentId,
          updatedAt: now,
        }
      }
    }
    persistPages()
  }

  function permanentlyDeletePage(id: PageId): void {
    const idsToRemove = collectDescendantIds(id, true)
    idsToRemove.add(id)
    pages.value = pages.value.filter((p) => !idsToRemove.has(p.id))
    persistPages()
    removeFromRecent(id)
  }

  // ---- favorite / current / expand ----

  function toggleFavorite(id: PageId): void {
    const page = pages.value.find((p) => p.id === id)
    if (page) {
      updatePage(id, { isFavorite: !page.isFavorite })
    }
  }

  function setCurrentPage(id: PageId | null): void {
    currentPageId.value = id
    if (id) addToRecent(id)
  }

  function toggleExpanded(id: PageId): void {
    if (expandedPageIds.value.has(id)) {
      expandedPageIds.value.delete(id)
    } else {
      expandedPageIds.value.add(id)
    }
  }

  // ---- recent pages ----

  function addToRecent(id: PageId): void {
    recentPageIds.value = [
      id,
      ...recentPageIds.value.filter((pid) => pid !== id),
    ].slice(0, MAX_RECENT_PAGES)
    persistRecent()
  }

  function removeFromRecent(id: PageId): void {
    recentPageIds.value = recentPageIds.value.filter((pid) => pid !== id)
    persistRecent()
  }

  // ---- helpers ----

  function collectDescendantIds(parentId: PageId, includeDeleted: boolean): Set<PageId> {
    const result = new Set<PageId>()
    const source = includeDeleted ? pages.value : activePages.value
    const children = source.filter((p) => p.parentId === parentId)
    for (const child of children) {
      result.add(child.id)
      for (const descendant of collectDescendantIds(child.id, includeDeleted)) {
        result.add(descendant)
      }
    }
    return result
  }

  function getFirstAvailablePageId(): PageId | null {
    return activePages.value[0]?.id ?? null
  }

  return {
    // state
    workspace,
    pages,
    currentPageId,
    recentPageIds,
    expandedPageIds,
    initialized,
    // getters
    activePages,
    deletedPages,
    favoritePages,
    recentPages,
    currentPage,
    pageTree,
    // actions
    initialize,
    createPage,
    updatePage,
    softDeletePage,
    restorePage,
    permanentlyDeletePage,
    toggleFavorite,
    setCurrentPage,
    toggleExpanded,
    getFirstAvailablePageId,
  }
})
