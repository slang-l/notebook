import type { PageId } from '@/shared/types'
import { defineStore } from 'pinia'
import { ref } from 'vue'

export type EditorStatus = 'idle' | 'loading' | 'ready' | 'saving' | 'error'

export const useEditorStore = defineStore('editor', () => {
  const activePageId = ref<PageId | null>(null)
  const status = ref<EditorStatus>('idle')
  const isDirty = ref(false)
  const lastSavedAt = ref<string | null>(null)
  const errorMessage = ref<string | null>(null)

  function setLoading(pageId: PageId) {
    activePageId.value = pageId
    status.value = 'loading'
    isDirty.value = false
    errorMessage.value = null
  }

  function setReady() {
    status.value = 'ready'
  }

  function setSaving() {
    status.value = 'saving'
  }

  function setSaved() {
    status.value = 'ready'
    isDirty.value = false
    lastSavedAt.value = new Date().toISOString()
  }

  function setError(message: string) {
    status.value = 'error'
    errorMessage.value = message
  }

  function markDirty() {
    isDirty.value = true
  }

  function reset() {
    activePageId.value = null
    status.value = 'idle'
    isDirty.value = false
    lastSavedAt.value = null
    errorMessage.value = null
  }

  return {
    activePageId,
    status,
    isDirty,
    lastSavedAt,
    errorMessage,
    setLoading,
    setReady,
    setSaving,
    setSaved,
    setError,
    markDirty,
    reset,
  }
})
