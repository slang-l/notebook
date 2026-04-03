<script setup lang="ts">
import { useTheme } from '@/features/theme/composables/useTheme'
import { usePageActions } from '@/features/page-management'
import BaseButton from '@/shared/ui/BaseButton.vue'
import BaseIcon from '@/shared/ui/BaseIcon.vue'
import { APP_NAME } from '@/shared/constants'
import { useUiStore } from '@/stores/ui.store'
import { useRouter } from 'vue-router'

const uiStore = useUiStore()
const router = useRouter()
const { themeMode, cycleTheme } = useTheme()
const { createPage } = usePageActions()

const themeIconMap = { light: 'sun', dark: 'moon', system: 'monitor' } as const

function handleNewPage() {
  createPage()
}
</script>

<template>
  <header class="app-header">
    <div class="app-header__left">
      <button
        class="app-header__toggle"
        :title="uiStore.sidebarCollapsed ? '展开侧边栏' : '收起侧边栏'"
        @click="uiStore.toggleSidebar()"
      >
        <BaseIcon :name="uiStore.sidebarCollapsed ? 'menu-expand' : 'menu-collapse'" :size="16" />
      </button>
      <span class="app-header__logo">{{ APP_NAME }}</span>
    </div>

    <div class="app-header__center">
      <button class="app-header__search" @click="uiStore.openSearch()">
        <BaseIcon name="search" :size="14" />
        <span>搜索…</span>
        <kbd>Ctrl+K</kbd>
      </button>
    </div>

    <div class="app-header__right">
      <BaseButton variant="ghost" size="sm" @click="handleNewPage">
        <BaseIcon name="plus" :size="16" />
      </BaseButton>
      <BaseButton variant="ghost" size="sm" @click="cycleTheme()">
        <BaseIcon :name="themeIconMap[themeMode]" :size="16" />
      </BaseButton>
      <BaseButton variant="ghost" size="sm" @click="router.push('/settings')">
        <BaseIcon name="settings" :size="16" />
      </BaseButton>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  height: var(--header-height);
  background: var(--header-bg);
  border-bottom: 1px solid var(--color-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 12px;
  gap: 12px;
  flex-shrink: 0;
  -webkit-app-region: drag;
  user-select: none;
  z-index: 10;
}

.app-header__left {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 120px;
}

.app-header__toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: var(--radius-sm);
  color: var(--color-text-secondary);
  transition: background var(--transition-fast);
  -webkit-app-region: no-drag;
}
.app-header__toggle:hover {
  background: var(--color-bg-hover);
  color: var(--color-text-primary);
}

.app-header__logo {
  font-size: var(--font-size-sm);
  font-weight: 600;
  color: var(--color-text-primary);
  letter-spacing: -0.01em;
}

.app-header__center {
  flex: 1;
  max-width: 400px;
  -webkit-app-region: no-drag;
}

.app-header__search {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  height: 30px;
  padding: 0 10px;
  border-radius: var(--radius-md);
  background: var(--color-bg-tertiary);
  color: var(--color-text-tertiary);
  font-size: var(--font-size-xs);
  transition: background var(--transition-fast);
}
.app-header__search:hover {
  background: var(--color-bg-active);
}
.app-header__search kbd {
  margin-left: auto;
  font-size: 11px;
  font-family: var(--font-sans);
  padding: 1px 5px;
  border-radius: 3px;
  background: var(--color-bg-primary);
  border: 1px solid var(--color-border);
  color: var(--color-text-tertiary);
}

.app-header__right {
  display: flex;
  align-items: center;
  gap: 2px;
  -webkit-app-region: no-drag;
}
</style>
