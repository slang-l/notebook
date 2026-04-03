import type { PageMeta } from '@/entities/page/types'
import type { PageId } from '@/shared/types'
import { useWorkspaceStore } from '@/stores/workspace.store'
import { useRouter } from 'vue-router'

/**
 * 页面操作 composable —— 封装 store + router 的联动逻辑。
 * 所有涉及"修改页面数据 + 路由跳转"的场景都应通过此 composable，
 * 而非在组件中手动拼 router.push 路径。
 */
export function usePageActions() {
  const store = useWorkspaceStore()
  const router = useRouter()

  function createPage(title?: string, parentId?: PageId | null): PageMeta {
    const page = store.createPage(title || '无标题', parentId ?? null)
    router.push(`/workspace/page/${page.id}`)
    return page
  }

  function createSubpage(parentId: PageId, title?: string): PageMeta {
    return createPage(title, parentId)
  }

  function deletePage(id: PageId): void {
    const isCurrent = store.currentPageId === id
    store.softDeletePage(id)
    if (isCurrent) {
      navigateToAvailablePage()
    }
  }

  function renamePage(id: PageId, newTitle: string): void {
    const trimmed = newTitle.trim()
    if (trimmed) {
      store.updatePage(id, { title: trimmed })
    }
  }

  function toggleFavorite(id: PageId): void {
    store.toggleFavorite(id)
  }

  function navigateToPage(id: PageId): void {
    store.setCurrentPage(id)
    router.push(`/workspace/page/${id}`)
  }

  function navigateToAvailablePage(): void {
    const nextId = store.getFirstAvailablePageId()
    if (nextId) {
      router.push(`/workspace/page/${nextId}`)
    } else {
      router.push('/workspace')
    }
  }

  return {
    createPage,
    createSubpage,
    deletePage,
    renamePage,
    toggleFavorite,
    navigateToPage,
    navigateToAvailablePage,
  }
}
