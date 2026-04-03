import { STORAGE_KEYS } from '@/shared/constants'
import { localStorageAdapter } from '@/infrastructure/storage/adapters/local-storage.adapter'
import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

export const useUiStore = defineStore('ui', () => {
  const sidebarCollapsed = ref(
    localStorageAdapter.get<boolean>(STORAGE_KEYS.SIDEBAR_COLLAPSED) ?? false,
  )
  const searchOpen = ref(false)
  const settingsOpen = ref(false)

  function toggleSidebar() {
    sidebarCollapsed.value = !sidebarCollapsed.value
  }

  function openSearch() {
    searchOpen.value = true
  }

  function closeSearch() {
    searchOpen.value = false
  }

  function toggleSearch() {
    searchOpen.value = !searchOpen.value
  }

  watch(sidebarCollapsed, (val) => {
    localStorageAdapter.set(STORAGE_KEYS.SIDEBAR_COLLAPSED, val)
  })

  return {
    sidebarCollapsed,
    searchOpen,
    settingsOpen,
    toggleSidebar,
    openSearch,
    closeSearch,
    toggleSearch,
  }
})
