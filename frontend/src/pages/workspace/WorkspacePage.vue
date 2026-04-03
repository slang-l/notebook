<script setup lang="ts">
import { usePageActions, usePageRouter } from '@/features/page-management'
import BaseIcon from '@/shared/ui/BaseIcon.vue'
import EditorShell from '@/widgets/editor-shell/EditorShell.vue'
import { useWorkspaceStore } from '@/stores/workspace.store'
import { ref, watch, nextTick } from 'vue'

const workspaceStore = useWorkspaceStore()
const { createPage } = usePageActions()
usePageRouter()

const titleInputRef = ref<HTMLInputElement | null>(null)
const editingTitle = ref('')
const isEditingTitle = ref(false)

watch(
  () => workspaceStore.currentPage,
  (page) => {
    if (page) {
      editingTitle.value = page.title
    }
    isEditingTitle.value = false
  },
  { immediate: true },
)

function startTitleEdit() {
  if (!workspaceStore.currentPage) return
  editingTitle.value = workspaceStore.currentPage.title
  isEditingTitle.value = true
  nextTick(() => {
    titleInputRef.value?.focus()
    titleInputRef.value?.select()
  })
}

function commitTitleEdit() {
  isEditingTitle.value = false
  if (!workspaceStore.currentPage) return

  const trimmed = editingTitle.value.trim()
  if (trimmed && trimmed !== workspaceStore.currentPage.title) {
    workspaceStore.updatePage(workspaceStore.currentPage.id, { title: trimmed })
  } else {
    editingTitle.value = workspaceStore.currentPage.title
  }
}

function handleTitleKeydown(e: KeyboardEvent) {
  if (e.key === 'Enter') {
    e.preventDefault()
    ;(e.target as HTMLInputElement).blur()
  }
  if (e.key === 'Escape') {
    editingTitle.value = workspaceStore.currentPage?.title ?? ''
    isEditingTitle.value = false
  }
}

function handleNewPage() {
  createPage()
}
</script>

<template>
  <div class="workspace-page">
    <template v-if="workspaceStore.currentPage">
      <div class="workspace-page__header">
        <div class="workspace-page__title-area">
          <input
            v-if="isEditingTitle"
            ref="titleInputRef"
            v-model="editingTitle"
            class="workspace-page__title-input"
            placeholder="无标题"
            @blur="commitTitleEdit"
            @keydown="handleTitleKeydown"
          />
          <h1
            v-else
            class="workspace-page__title"
            @click="startTitleEdit"
          >
            {{ workspaceStore.currentPage.title || '无标题' }}
          </h1>
        </div>
      </div>

      <div class="workspace-page__body">
        <EditorShell />
      </div>
    </template>

    <template v-else>
      <div class="workspace-page__empty">
        <div class="workspace-page__empty-icon">
          <BaseIcon name="file" :size="48" />
        </div>
        <h2 class="workspace-page__empty-title">选择或创建一个页面</h2>
        <p class="workspace-page__empty-desc">
          从左侧页面树中选择一个页面，或点击下方按钮新建
        </p>
        <button class="workspace-page__empty-action" @click="handleNewPage">
          <BaseIcon name="plus" :size="16" />
          <span>新建页面</span>
        </button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.workspace-page {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.workspace-page__header {
  flex-shrink: 0;
  max-width: 720px;
  width: 100%;
  margin: 0 auto;
  padding: 40px 24px 0;
}

.workspace-page__title-area {
  margin-bottom: 8px;
}

.workspace-page__title {
  font-size: var(--font-size-2xl);
  font-weight: 700;
  line-height: var(--line-height-tight);
  color: var(--color-text-primary);
  cursor: text;
  border-radius: var(--radius-sm);
  padding: 2px 4px;
  margin: -2px -4px;
  transition: background var(--transition-fast);
}
.workspace-page__title:hover {
  background: var(--color-bg-hover);
}

.workspace-page__title-input {
  display: block;
  width: 100%;
  font-size: var(--font-size-2xl);
  font-weight: 700;
  line-height: var(--line-height-tight);
  color: var(--color-text-primary);
  background: transparent;
  padding: 2px 4px;
  margin: -2px -4px;
  border: none;
  outline: none;
  border-radius: var(--radius-sm);
  caret-color: var(--color-accent);
}
.workspace-page__title-input::placeholder {
  color: var(--color-text-tertiary);
}

.workspace-page__body {
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.workspace-page__empty {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 40px;
}

.workspace-page__empty-icon {
  color: var(--color-text-tertiary);
  opacity: 0.5;
  margin-bottom: 8px;
}

.workspace-page__empty-title {
  font-size: var(--font-size-lg);
  font-weight: 600;
  color: var(--color-text-primary);
}

.workspace-page__empty-desc {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  text-align: center;
  max-width: 360px;
}

.workspace-page__empty-action {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 12px;
  padding: 8px 16px;
  border-radius: var(--radius-md);
  background: var(--color-accent);
  color: var(--color-text-inverse);
  font-size: var(--font-size-sm);
  font-weight: 500;
  transition: background var(--transition-fast);
}
.workspace-page__empty-action:hover {
  background: var(--color-accent-hover);
}
</style>
