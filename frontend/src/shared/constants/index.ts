export { MAX_RECENT_PAGES } from '@noteflow/shared'

export const APP_NAME = 'NoteFlow'

export const DEFAULT_WORKSPACE_NAME = '我的工作区'

export const AUTOSAVE_DEBOUNCE_MS = 1500

export const STORAGE_KEYS = {
  PAGES: 'noteflow:pages',
  PAGE_CONTENT_PREFIX: 'noteflow:content:',
  WORKSPACE: 'noteflow:workspace',
  RECENT_PAGES: 'noteflow:recent-pages',
  THEME: 'noteflow:theme',
  SIDEBAR_COLLAPSED: 'noteflow:sidebar-collapsed',
} as const
