<script setup lang="ts">
import BaseButton from '@/shared/ui/BaseButton.vue'
import BaseIcon from '@/shared/ui/BaseIcon.vue'
import { formatRelativeTime } from '@/shared/utils/date'
import { useWorkspaceStore } from '@/stores/workspace.store'
import { useRouter } from 'vue-router'

const workspaceStore = useWorkspaceStore()
const router = useRouter()

function handlePermanentDelete(id: string) {
  if (confirm('确定要永久删除这个页面吗？此操作不可撤销。')) {
    workspaceStore.permanentlyDeletePage(id)
  }
}

function handleRestoreAndOpen(id: string) {
  workspaceStore.restorePage(id)
  router.push(`/workspace/page/${id}`)
}
</script>

<template>
  <div class="trash-page">
    <div class="trash-page__container">
      <h1 class="trash-page__title">
        <BaseIcon name="trash" :size="24" />
        回收站
      </h1>

      <div v-if="workspaceStore.deletedPages.length > 0" class="trash-page__list">
        <div
          v-for="page in workspaceStore.deletedPages"
          :key="page.id"
          class="trash-item"
        >
          <div class="trash-item__info">
            <BaseIcon name="file" :size="16" class="trash-item__icon" />
            <span class="trash-item__title truncate">{{ page.title || '无标题' }}</span>
            <span class="trash-item__date">
              {{ page.deletedAt ? formatRelativeTime(page.deletedAt) : '' }}
            </span>
          </div>
          <div class="trash-item__actions">
            <BaseButton variant="ghost" size="sm" @click="handleRestoreAndOpen(page.id)">
              <BaseIcon name="rotate-ccw" :size="14" />
              恢复
            </BaseButton>
            <BaseButton variant="danger" size="sm" @click="handlePermanentDelete(page.id)">
              <BaseIcon name="x" :size="14" />
              永久删除
            </BaseButton>
          </div>
        </div>
      </div>

      <div v-else class="trash-page__empty">
        <BaseIcon name="trash" :size="48" />
        <p>回收站为空</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.trash-page {
  height: 100%;
  overflow-y: auto;
  padding: 40px 24px 80px;
}

.trash-page__container {
  max-width: 640px;
  margin: 0 auto;
}

.trash-page__title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: var(--font-size-xl);
  font-weight: 700;
  color: var(--color-text-primary);
  margin-bottom: 24px;
}

.trash-page__list {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.trash-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 12px;
  border-radius: var(--radius-md);
  transition: background var(--transition-fast);
}
.trash-item:hover {
  background: var(--color-bg-hover);
}

.trash-item__info {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  flex: 1;
}

.trash-item__icon {
  flex-shrink: 0;
  color: var(--color-text-tertiary);
}

.trash-item__title {
  font-size: var(--font-size-sm);
  color: var(--color-text-primary);
  min-width: 0;
}

.trash-item__date {
  flex-shrink: 0;
  font-size: var(--font-size-xs);
  color: var(--color-text-tertiary);
}

.trash-item__actions {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
  opacity: 0;
  transition: opacity var(--transition-fast);
}
.trash-item:hover .trash-item__actions {
  opacity: 1;
}

.trash-page__empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 60px 0;
  color: var(--color-text-tertiary);
  font-size: var(--font-size-sm);
  opacity: 0.6;
}
</style>
