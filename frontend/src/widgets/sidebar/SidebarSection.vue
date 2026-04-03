<script setup lang="ts">
import { ref } from 'vue'
import BaseIcon from '@/shared/ui/BaseIcon.vue'

defineProps<{
  title: string
  collapsible?: boolean
}>()

const collapsed = ref(false)
</script>

<template>
  <div class="sidebar-section">
    <button
      v-if="collapsible"
      class="sidebar-section__header"
      @click="collapsed = !collapsed"
    >
      <BaseIcon
        :name="collapsed ? 'chevron-right' : 'chevron-down'"
        :size="12"
      />
      <span class="sidebar-section__title">{{ title }}</span>
    </button>
    <div v-else class="sidebar-section__header sidebar-section__header--static">
      <span class="sidebar-section__title">{{ title }}</span>
    </div>
    <div v-show="!collapsed" class="sidebar-section__content">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.sidebar-section {
  margin-bottom: 4px;
}

.sidebar-section__header {
  display: flex;
  align-items: center;
  gap: 4px;
  width: 100%;
  padding: 4px 12px;
  font-size: var(--font-size-xs);
  font-weight: 500;
  color: var(--color-text-tertiary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border-radius: var(--radius-sm);
  transition: color var(--transition-fast);
}
.sidebar-section__header:hover {
  color: var(--color-text-secondary);
}

.sidebar-section__header--static {
  cursor: default;
}

.sidebar-section__title {
  flex: 1;
  text-align: left;
}

.sidebar-section__content {
  padding: 2px 0;
}
</style>
