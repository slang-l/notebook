<script setup lang="ts">
import { useTheme } from '@/features/theme/composables/useTheme'
import { THEME_OPTIONS } from '@/features/theme/constants'
import type { ThemeMode } from '@/features/theme/types'
import { APP_NAME } from '@/shared/constants'

const { themeMode, setTheme } = useTheme()
</script>

<template>
  <div class="settings-page">
    <div class="settings-page__container">
      <h1 class="settings-page__title">设置</h1>

      <section class="settings-section">
        <h2 class="settings-section__title">外观</h2>
        <div class="settings-section__content">
          <div class="settings-row">
            <div class="settings-row__label">
              <span class="settings-row__name">主题</span>
              <span class="settings-row__desc">选择应用的配色方案</span>
            </div>
            <div class="settings-row__control">
              <div class="theme-selector">
                <button
                  v-for="option in THEME_OPTIONS"
                  :key="option.value"
                  class="theme-selector__option"
                  :class="{ 'theme-selector__option--active': themeMode === option.value }"
                  @click="setTheme(option.value as ThemeMode)"
                >
                  {{ option.label }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="settings-section">
        <h2 class="settings-section__title">关于</h2>
        <div class="settings-section__content">
          <div class="settings-row">
            <div class="settings-row__label">
              <span class="settings-row__name">{{ APP_NAME }}</span>
              <span class="settings-row__desc">v0.1.0 · 基于 BlockSuite 的类 Notion 知识管理系统</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.settings-page {
  height: 100%;
  overflow-y: auto;
  padding: 40px 24px 80px;
}

.settings-page__container {
  max-width: 560px;
  margin: 0 auto;
}

.settings-page__title {
  font-size: var(--font-size-xl);
  font-weight: 700;
  color: var(--color-text-primary);
  margin-bottom: 32px;
}

.settings-section {
  margin-bottom: 32px;
}

.settings-section__title {
  font-size: var(--font-size-sm);
  font-weight: 600;
  color: var(--color-text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--color-border);
}

.settings-section__content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.settings-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.settings-row__label {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.settings-row__name {
  font-size: var(--font-size-base);
  font-weight: 500;
  color: var(--color-text-primary);
}

.settings-row__desc {
  font-size: var(--font-size-xs);
  color: var(--color-text-secondary);
}

.theme-selector {
  display: flex;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  overflow: hidden;
}

.theme-selector__option {
  padding: 6px 14px;
  font-size: var(--font-size-xs);
  font-weight: 500;
  color: var(--color-text-secondary);
  border-right: 1px solid var(--color-border);
  transition: background var(--transition-fast), color var(--transition-fast);
}
.theme-selector__option:last-child {
  border-right: none;
}
.theme-selector__option:hover {
  background: var(--color-bg-hover);
}
.theme-selector__option--active {
  background: var(--color-accent-soft);
  color: var(--color-accent);
}
</style>
