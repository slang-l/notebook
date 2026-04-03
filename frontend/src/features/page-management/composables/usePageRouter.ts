import { useWorkspaceStore } from '@/stores/workspace.store'
import { onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

/**
 * 页面路由同步 composable —— 在工作区页面中使用，负责：
 * 1. 将 route.params.pageId 同步到 store.currentPageId
 * 2. 验证页面存在且未删除，否则重定向
 * 3. 当在 /workspace 无具体页面时，自动跳转到第一个可用页面
 */
export function usePageRouter() {
  const store = useWorkspaceStore()
  const router = useRouter()
  const route = useRoute()

  function syncCurrentPage() {
    if (!store.initialized) return

    const pageId = route.params.pageId as string | undefined

    if (!pageId) {
      store.setCurrentPage(null)
      autoNavigateToFirstPage()
      return
    }

    const page = store.pages.find((p) => p.id === pageId && !p.isDeleted)
    if (!page) {
      redirectToAvailablePage()
      return
    }

    store.setCurrentPage(pageId)
  }

  function autoNavigateToFirstPage() {
    if (store.activePages.length > 0) {
      const firstId = store.getFirstAvailablePageId()
      if (firstId) {
        router.replace(`/workspace/page/${firstId}`)
      }
    }
  }

  function redirectToAvailablePage() {
    const nextId = store.getFirstAvailablePageId()
    if (nextId) {
      router.replace(`/workspace/page/${nextId}`)
    } else {
      store.setCurrentPage(null)
    }
  }

  watch(
    () => route.params.pageId,
    () => {
      if (route.name === 'workspace' || route.name === 'workspace-page') {
        syncCurrentPage()
      }
    },
  )

  onMounted(() => {
    if (route.name === 'workspace' || route.name === 'workspace-page') {
      syncCurrentPage()
    }
  })

  return { syncCurrentPage }
}
