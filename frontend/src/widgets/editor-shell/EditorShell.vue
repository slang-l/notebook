<script setup lang="ts">
import { usePageEditor } from '@/features/page-editor'
import { useEditorStore } from '@/stores/editor.store'
import { ref } from 'vue'

const containerRef = ref<HTMLElement | null>(null)
const editorStore = useEditorStore()
usePageEditor(containerRef)
</script>

<template>
  <div class="editor-shell">
    <div
      v-if="editorStore.status === 'loading'"
      class="editor-shell__overlay"
    >
      <div class="editor-shell__spinner" />
    </div>

    <div
      v-if="editorStore.status === 'error'"
      class="editor-shell__error"
    >
      <p>{{ editorStore.errorMessage || '编辑器加载失败' }}</p>
    </div>

    <div ref="containerRef" class="editor-shell__container" />

    <div v-if="editorStore.status !== 'idle'" class="editor-shell__status-bar">
      <span v-if="editorStore.status === 'saving'" class="editor-shell__status editor-shell__status--saving">
        正在保存…
      </span>
      <span
        v-else-if="editorStore.lastSavedAt && !editorStore.isDirty"
        class="editor-shell__status editor-shell__status--saved"
      >
        已保存
      </span>
    </div>
  </div>
</template>

<style scoped>
.editor-shell {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.editor-shell__container {
  flex: 1;
  min-height: 0;
  overflow: auto;
}

/* 深度样式覆盖 —— 让 AffineEditorContainer 填满容器 */
.editor-shell__container :deep(affine-editor-container) {
  width: 100%;
  min-height: 100%;
}

.editor-shell__overlay {
  position: absolute;
  inset: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-bg-primary);
  opacity: 0.85;
}

.editor-shell__spinner {
  width: 28px;
  height: 28px;
  border: 3px solid var(--color-border);
  border-top-color: var(--color-accent);
  border-radius: 50%;
  animation: editor-spin 0.6s linear infinite;
}

@keyframes editor-spin {
  to {
    transform: rotate(360deg);
  }
}

.editor-shell__error {
  padding: 16px 24px;
  color: var(--color-text-danger, #e53e3e);
  font-size: var(--font-size-sm);
  text-align: center;
}

.editor-shell__status-bar {
  position: absolute;
  bottom: 8px;
  right: 16px;
  z-index: 5;
  pointer-events: none;
}

.editor-shell__status {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: var(--radius-sm);
  background: var(--color-bg-secondary);
}

.editor-shell__status--saving {
  color: var(--color-text-tertiary);
}

.editor-shell__status--saved {
  color: var(--color-text-tertiary);
  opacity: 0.7;
}
</style>
