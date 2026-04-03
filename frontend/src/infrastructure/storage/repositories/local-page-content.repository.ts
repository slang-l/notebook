import type { PageContent } from '@/entities/page/types'
import { STORAGE_KEYS } from '@/shared/constants'
import type { PageId } from '@/shared/types'
import { localStorageAdapter } from '../adapters/local-storage.adapter'
import type { PageContentRepository } from './types'

/**
 * 基于 localStorage 的页面正文内容持久化实现。
 *
 * 每个页面的内容独立存储在 `noteflow:content:{pageId}` key 下。
 * 这避免了将所有页面内容放进一个巨大 JSON 导致的性能问题。
 *
 * 未来可替换为 IndexedDB 实现以支持更大的内容体积。
 */
export class LocalPageContentRepository implements PageContentRepository {
  private contentKey(pageId: PageId): string {
    return `${STORAGE_KEYS.PAGE_CONTENT_PREFIX}${pageId}`
  }

  async getContent(pageId: PageId): Promise<PageContent | null> {
    return localStorageAdapter.get<PageContent>(this.contentKey(pageId))
  }

  async saveContent(pageId: PageId, content: PageContent): Promise<void> {
    localStorageAdapter.set(this.contentKey(pageId), content)
  }

  async deleteContent(pageId: PageId): Promise<void> {
    localStorageAdapter.remove(this.contentKey(pageId))
  }
}

export const localPageContentRepository = new LocalPageContentRepository()
