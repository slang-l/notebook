<script setup lang="ts">
import AppHeader from '@/widgets/header/AppHeader.vue'
import AppSidebar from '@/widgets/sidebar/AppSidebar.vue'
import { useUiStore } from '@/stores/ui.store'
import { useTheme } from '@/features/theme/composables/useTheme'

const uiStore = useUiStore()

// 初始化主题（确保 data-theme 属性被设置）
useTheme()
</script>

<template>
  <div class="app-layout">
    <AppHeader />
    <div class="app-layout__body">
      <AppSidebar v-show="!uiStore.sidebarCollapsed" />
      <main class="app-layout__main">
        <router-view />
      </main>
    </div>
  </div>
</template>

<style scoped>
.app-layout {
  display: flex;
  flex-direction: column;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
}

.app-layout__body {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.app-layout__main {
  flex: 1;
  overflow-y: auto;
  background: var(--color-bg-primary);
}
</style>
