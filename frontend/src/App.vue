<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useWorkspaceStore } from '@/stores/workspace.store'
import { useRouter, useRoute } from 'vue-router'

const workspaceStore = useWorkspaceStore()
const router = useRouter()
const route = useRoute()
const ready = ref(false)


onMounted(async () => {
  await workspaceStore.initialize()

  if (workspaceStore.activePages.length === 0) {
    workspaceStore.createPage('欢迎使用 NoteFlow')
  }

  if (
    (route.name === 'workspace' || route.path === '/') &&
    workspaceStore.activePages.length > 0
  ) {
    const firstId = workspaceStore.getFirstAvailablePageId()
    if (firstId) {
      router.replace(`/workspace/page/${firstId}`)
    }
  }

  ready.value = true
})
</script>

<template>
  <router-view v-if="ready" />
  <div v-else class="app-loading">
    <div class="app-loading__spinner" />
  </div>
</template>

<style>
.app-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100vh;
  width: 100vw;
  background: var(--color-bg-primary, #ffffff);
}

.app-loading__spinner {
  width: 24px;
  height: 24px;
  border: 2px solid var(--color-border, #e3e2e0);
  border-top-color: var(--color-accent, #2b5ce6);
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
