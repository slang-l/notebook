import { STORAGE_KEYS } from '@/shared/constants'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import type { ResolvedTheme, ThemeMode } from '../types'

function getStoredTheme(): ThemeMode {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.THEME)
    if (stored === 'light' || stored === 'dark' || stored === 'system') {
      return stored
    }
  } catch {
    // ignore
  }
  return 'system'
}

function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined') return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

const themeMode = ref<ThemeMode>(getStoredTheme())
const systemTheme = ref<ResolvedTheme>(getSystemTheme())

export function useTheme() {
  const resolvedTheme = computed<ResolvedTheme>(() =>
    themeMode.value === 'system' ? systemTheme.value : themeMode.value,
  )

  const isDark = computed(() => resolvedTheme.value === 'dark')

  function setTheme(mode: ThemeMode) {
    themeMode.value = mode
  }

  function cycleTheme() {
    const order: ThemeMode[] = ['light', 'dark', 'system']
    const current = order.indexOf(themeMode.value)
    themeMode.value = order[(current + 1) % order.length]
  }

  let mediaQuery: MediaQueryList | null = null
  const handleSystemChange = (e: MediaQueryListEvent) => {
    systemTheme.value = e.matches ? 'dark' : 'light'
  }

  onMounted(() => {
    mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    mediaQuery.addEventListener('change', handleSystemChange)
  })

  onUnmounted(() => {
    mediaQuery?.removeEventListener('change', handleSystemChange)
  })

  watch(
    themeMode,
    (mode) => {
      localStorage.setItem(STORAGE_KEYS.THEME, mode)
    },
    { immediate: false },
  )

  watch(
    resolvedTheme,
    (theme) => {
      document.documentElement.setAttribute('data-theme', theme)
    },
    { immediate: true },
  )

  return {
    themeMode,
    resolvedTheme,
    isDark,
    setTheme,
    cycleTheme,
  }
}
