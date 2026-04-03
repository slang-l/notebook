/**
 * 本地存储适配器 —— 对 localStorage 的类型安全封装。
 * 未来可替换为 IndexedDB 或远程 API 而不影响上层。
 */
export class LocalStorageAdapter {
  get<T>(key: string): T | null {
    try {
      const raw = localStorage.getItem(key)
      if (raw === null) return null
      return JSON.parse(raw) as T
    } catch {
      return null
    }
  }

  set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch (error) {
      console.error(`[LocalStorage] Failed to set key "${key}":`, error)
    }
  }

  remove(key: string): void {
    localStorage.removeItem(key)
  }

  has(key: string): boolean {
    return localStorage.getItem(key) !== null
  }
}

export const localStorageAdapter = new LocalStorageAdapter()
