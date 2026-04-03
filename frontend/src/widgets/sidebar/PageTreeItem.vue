<script setup lang="ts">
import type { PageTreeNode } from '@/entities/page/types'
import { usePageActions } from '@/features/page-management'
import BaseIcon from '@/shared/ui/BaseIcon.vue'
import { useWorkspaceStore } from '@/stores/workspace.store'
import { ref } from 'vue'

const props = defineProps<{
  node: PageTreeNode
  depth?: number
}>()

const workspaceStore = useWorkspaceStore()
const { navigateToPage, createSubpage, deletePage, renamePage, toggleFavorite } = usePageActions()

const showMenu = ref(false)
const isRenaming = ref(false)
const renameValue = ref('')
const renameInputRef = ref<HTMLInputElement | null>(null)

const depth = props.depth ?? 0

function handleClick() {
  navigateToPage(props.node.meta.id)
}

function handleToggle(e: Event) {
  e.stopPropagation()
  workspaceStore.toggleExpanded(props.node.meta.id)
}

function handleAddSubpage(e: Event) {
  e.stopPropagation()
  createSubpage(props.node.meta.id)
}

function handleMore(e: Event) {
  e.stopPropagation()
  showMenu.value = !showMenu.value
}

function handleDelete() {
  showMenu.value = false
  deletePage(props.node.meta.id)
}

function startRename() {
  showMenu.value = false
  renameValue.value = props.node.meta.title
  isRenaming.value = true
  setTimeout(() => {
    renameInputRef.value?.focus()
    renameInputRef.value?.select()
  }, 0)
}

function commitRename() {
  isRenaming.value = false
  const trimmed = renameValue.value.trim()
  if (trimmed && trimmed !== props.node.meta.title) {
    renamePage(props.node.meta.id, trimmed)
  }
}

function handleRenameKeydown(e: KeyboardEvent) {
  if (e.key === 'Enter') {
    e.preventDefault()
    ;(e.target as HTMLInputElement).blur()
  }
  if (e.key === 'Escape') {
    isRenaming.value = false
  }
}

function handleToggleFavorite() {
  showMenu.value = false
  toggleFavorite(props.node.meta.id)
}
</script>

<template>
  <div class="page-tree-item">
    <div
      class="page-tree-item__row"
      :class="{ 'page-tree-item__row--active': workspaceStore.currentPageId === node.meta.id }"
      :style="{ paddingLeft: `${12 + depth * 16}px` }"
      @click="handleClick"
    >
      <button
        v-if="node.children.length > 0"
        class="page-tree-item__toggle"
        @click="handleToggle"
      >
        <BaseIcon
          :name="node.isExpanded ? 'chevron-down' : 'chevron-right'"
          :size="12"
        />
      </button>
      <span v-else class="page-tree-item__toggle-placeholder" />

      <BaseIcon name="file" :size="14" class="page-tree-item__icon" />

      <input
        v-if="isRenaming"
        ref="renameInputRef"
        v-model="renameValue"
        class="page-tree-item__rename-input"
        @blur="commitRename"
        @keydown="handleRenameKeydown"
        @click.stop
      />
      <span v-else class="page-tree-item__title truncate">
        {{ node.meta.title || '无标题' }}
      </span>

      <div v-if="!isRenaming" class="page-tree-item__actions">
        <button class="page-tree-item__action" title="更多" @click="handleMore">
          <BaseIcon name="more-horizontal" :size="14" />
        </button>
        <button class="page-tree-item__action" title="添加子页面" @click="handleAddSubpage">
          <BaseIcon name="plus" :size="14" />
        </button>
      </div>
    </div>

    <div v-if="showMenu" class="page-tree-item__menu" @mouseleave="showMenu = false">
      <button class="page-tree-item__menu-item" @click="startRename">
        重命名
      </button>
      <button class="page-tree-item__menu-item" @click="handleToggleFavorite">
        {{ node.meta.isFavorite ? '取消收藏' : '收藏' }}
      </button>
      <button
        class="page-tree-item__menu-item page-tree-item__menu-item--danger"
        @click="handleDelete"
      >
        删除
      </button>
    </div>

    <div v-if="node.isExpanded && node.children.length > 0">
      <PageTreeItem
        v-for="child in node.children"
        :key="child.meta.id"
        :node="child"
        :depth="depth + 1"
      />
    </div>
  </div>
</template>

<style scoped>
.page-tree-item {
  position: relative;
}

.page-tree-item__row {
  display: flex;
  align-items: center;
  gap: 4px;
  height: 30px;
  padding-right: 8px;
  cursor: pointer;
  border-radius: var(--radius-sm);
  margin: 0 4px;
  transition: background var(--transition-fast);
  color: var(--color-text-secondary);
}
.page-tree-item__row:hover {
  background: var(--color-bg-hover);
  color: var(--color-text-primary);
}
.page-tree-item__row--active {
  background: var(--color-bg-active);
  color: var(--color-text-primary);
}

.page-tree-item__toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  border-radius: 2px;
  color: var(--color-text-tertiary);
}
.page-tree-item__toggle:hover {
  background: var(--color-bg-active);
  color: var(--color-text-primary);
}

.page-tree-item__toggle-placeholder {
  width: 18px;
  flex-shrink: 0;
}

.page-tree-item__icon {
  flex-shrink: 0;
  color: var(--color-text-tertiary);
}

.page-tree-item__title {
  flex: 1;
  font-size: var(--font-size-sm);
  min-width: 0;
}

.page-tree-item__rename-input {
  flex: 1;
  min-width: 0;
  height: 22px;
  padding: 0 4px;
  font-size: var(--font-size-sm);
  border: 1px solid var(--color-accent);
  border-radius: var(--radius-sm);
  background: var(--color-bg-primary);
  color: var(--color-text-primary);
  outline: none;
}

.page-tree-item__actions {
  display: none;
  align-items: center;
  gap: 2px;
  flex-shrink: 0;
}
.page-tree-item__row:hover .page-tree-item__actions {
  display: flex;
}

.page-tree-item__action {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border-radius: var(--radius-sm);
  color: var(--color-text-tertiary);
}
.page-tree-item__action:hover {
  background: var(--color-bg-active);
  color: var(--color-text-primary);
}

.page-tree-item__menu {
  position: absolute;
  right: 8px;
  top: 32px;
  z-index: 50;
  min-width: 120px;
  background: var(--color-bg-primary);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-md);
  padding: 4px;
}

.page-tree-item__menu-item {
  display: block;
  width: 100%;
  text-align: left;
  padding: 6px 10px;
  font-size: var(--font-size-xs);
  border-radius: var(--radius-sm);
  color: var(--color-text-primary);
  transition: background var(--transition-fast);
}
.page-tree-item__menu-item:hover {
  background: var(--color-bg-hover);
}
.page-tree-item__menu-item--danger {
  color: var(--color-danger);
}
.page-tree-item__menu-item--danger:hover {
  background: rgba(235, 87, 87, 0.08);
}
</style>
