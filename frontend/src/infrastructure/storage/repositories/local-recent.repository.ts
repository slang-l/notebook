import { STORAGE_KEYS } from '@/shared/constants'
import type { PageId } from '@/shared/types'
import { localStorageAdapter } from '../adapters/local-storage.adapter'
import type { RecentPagesRepository } from './types'

/**
 * 基于 localStorage 的最近访问页面持久化实现。
 */
export class LocalRecentPagesRepository implements RecentPagesRepository {
  private readIds(): PageId[] {
    return localStorageAdapter.get<PageId[]>(STORAGE_KEYS.RECENT_PAGES) ?? []
  }

  private writeIds(ids: PageId[]): void {
    localStorageAdapter.set(STORAGE_KEYS.RECENT_PAGES, ids)
  }

  async getRecentPageIds(): Promise<PageId[]> {
    return this.readIds()
  }

  async addRecentPage(pageId: PageId, maxCount: number): Promise<PageId[]> {
    const ids = this.readIds()
    const updated = [pageId, ...ids.filter((id) => id !== pageId)].slice(0, maxCount)
    this.writeIds(updated)
    return updated
  }

  async removeRecentPage(pageId: PageId): Promise<void> {
    const ids = this.readIds()
    this.writeIds(ids.filter((id) => id !== pageId))
  }

  async saveRecentPageIds(ids: PageId[]): Promise<void> {
    this.writeIds(ids)
  }

  async clear(): Promise<void> {
    this.writeIds([])
  }
}

export const localRecentRepository = new LocalRecentPagesRepository()
