<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?: 'default' | 'ghost' | 'danger' | 'primary'
    size?: 'sm' | 'md'
  }>(),
  {
    variant: 'default',
    size: 'md',
  },
)
</script>

<template>
  <button
    class="base-button"
    :class="[`base-button--${variant}`, `base-button--${size}`]"
  >
    <slot />
  </button>
</template>

<style scoped>
.base-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border-radius: var(--radius-md);
  font-size: var(--font-size-sm);
  font-weight: 500;
  transition: background var(--transition-fast), color var(--transition-fast);
  white-space: nowrap;
  user-select: none;
}

.base-button--sm {
  height: 28px;
  padding: 0 8px;
  font-size: var(--font-size-xs);
}

.base-button--md {
  height: 32px;
  padding: 0 12px;
}

.base-button--default {
  background: var(--color-bg-hover);
  color: var(--color-text-primary);
}
.base-button--default:hover {
  background: var(--color-bg-active);
}

.base-button--ghost {
  background: transparent;
  color: var(--color-text-secondary);
}
.base-button--ghost:hover {
  background: var(--color-bg-hover);
  color: var(--color-text-primary);
}

.base-button--primary {
  background: var(--color-accent);
  color: var(--color-text-inverse);
}
.base-button--primary:hover {
  background: var(--color-accent-hover);
}

.base-button--danger {
  background: transparent;
  color: var(--color-danger);
}
.base-button--danger:hover {
  background: rgba(235, 87, 87, 0.08);
}
</style>
