<script setup lang="ts">
import { usePageActions } from '@/features/page-management'
import BaseIcon from '@/shared/ui/BaseIcon.vue'
import { useWorkspaceStore } from '@/stores/workspace.store'
import { useRouter } from 'vue-router'
import SidebarSection from './SidebarSection.vue'
import PageTreeItem from './PageTreeItem.vue'

const workspaceStore = useWorkspaceStore()
const router = useRouter()
const { createPage, navigateToPage } = usePageActions()

function handleNewPage() {
  createPage()
}
</script>

<template>
  <aside class="app-sidebar">
    <div class="app-sidebar__header">
      <span class="app-sidebar__workspace-name truncate">
        {{ workspaceStore.workspace.name }}
      </span>
    </div>

    <div class="app-sidebar__content">
      <!-- 收藏 -->
      <SidebarSection v-if="workspaceStore.favoritePages.length > 0" title="收藏" collapsible>
        <div
          v-for="page in workspaceStore.favoritePages"
          :key="page.id"
          class="sidebar-item"
          :class="{ 'sidebar-item--active': workspaceStore.currentPageId === page.id }"
          @click="navigateToPage(page.id)"
        >
          <BaseIcon name="star-filled" :size="14" class="sidebar-item__icon sidebar-item__icon--star" />
          <span class="truncate">{{ page.title || '无标题' }}</span>
        </div>
      </SidebarSection>

      <!-- 页面树 -->
      <SidebarSection title="页面" collapsible>
        <template v-if="workspaceStore.pageTree.length > 0">
          <PageTreeItem
            v-for="node in workspaceStore.pageTree"
            :key="node.meta.id"
            :node="node"
          />
        </template>
        <div v-else class="sidebar-empty">暂无页面</div>
      </SidebarSection>

      <!-- 新建页面按钮 -->
      <button class="sidebar-new-page" @click="handleNewPage">
        <BaseIcon name="plus" :size="14" />
        <span>新建页面</span>
      </button>
    </div>

    <div class="app-sidebar__footer">
      <!-- 最近访问 -->
      <SidebarSection v-if="workspaceStore.recentPages.length > 0" title="最近" collapsible>
        <div
          v-for="page in workspaceStore.recentPages.slice(0, 5)"
          :key="page.id"
          class="sidebar-item"
          :class="{ 'sidebar-item--active': workspaceStore.currentPageId === page.id }"
          @click="navigateToPage(page.id)"
        >
          <BaseIcon name="clock" :size="14" class="sidebar-item__icon" />
          <span class="truncate">{{ page.title || '无标题' }}</span>
        </div>
      </SidebarSection>

      <!-- 回收站入口 -->
      <button
        class="sidebar-item sidebar-item--nav"
        @click="router.push('/trash')"
      >
        <BaseIcon name="trash" :size="14" class="sidebar-item__icon" />
        <span>回收站</span>
      </button>
    </div>
  </aside>
</template>

<style scoped>
.app-sidebar {
  width: var(--sidebar-width);
  height: 100%;
  background: var(--sidebar-bg);
  border-right: 1px solid var(--color-border);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  flex-shrink: 0;
  transition: width var(--transition-normal);
}

.app-sidebar__header {
  display: flex;
  align-items: center;
  height: var(--header-height);
  padding: 0 16px;
  border-bottom: 1px solid transparent;
}

.app-sidebar__workspace-name {
  font-size: var(--font-size-sm);
  font-weight: 600;
  color: var(--color-text-primary);
}

.app-sidebar__content {
  flex: 1;
  overflow-y: auto;
  padding: 8px 0;
}

.app-sidebar__footer {
  padding: 8px 0;
  border-top: 1px solid var(--color-border);
}

.sidebar-item {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 30px;
  padding: 0 12px;
  margin: 0 4px;
  cursor: pointer;
  border-radius: var(--radius-sm);
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  transition: background var(--transition-fast), color var(--transition-fast);
}
.sidebar-item:hover {
  background: var(--color-bg-hover);
  color: var(--color-text-primary);
}
.sidebar-item--active {
  background: var(--color-bg-active);
  color: var(--color-text-primary);
}
.sidebar-item--nav {
  width: calc(100% - 8px);
}

.sidebar-item__icon {
  flex-shrink: 0;
  color: var(--color-text-tertiary);
}
.sidebar-item__icon--star {
  color: var(--color-warning);
}

.sidebar-empty {
  padding: 8px 16px;
  font-size: var(--font-size-xs);
  color: var(--color-text-tertiary);
}

.sidebar-new-page {
  display: flex;
  align-items: center;
  gap: 8px;
  width: calc(100% - 8px);
  height: 30px;
  padding: 0 12px;
  margin: 2px 4px;
  border-radius: var(--radius-sm);
  font-size: var(--font-size-sm);
  color: var(--color-text-tertiary);
  transition: background var(--transition-fast), color var(--transition-fast);
}
.sidebar-new-page:hover {
  background: var(--color-bg-hover);
  color: var(--color-text-primary);
}
</style>
