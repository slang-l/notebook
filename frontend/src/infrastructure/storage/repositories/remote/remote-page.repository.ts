import type { CreatePageInput, PageContent, PageMeta, UpdatePageInput } from '@/entities/page/types'
import type { PageId } from '@/shared/types'
import { apiClient } from '@/infrastructure/api'
import type { PageContentRepository, PageRepository } from '../types'

export class RemotePageRepository implements PageRepository {
  constructor(private workspaceId: string) {}

  async listPageMetas(): Promise<PageMeta[]> {
    return apiClient.get(`/pages?workspaceId=${this.workspaceId}`)
  }

  async saveAllPages(): Promise<void> {
    /* 远程模式下由后端管理，无需批量写入 */
  }

  async getPageMeta(id: PageId): Promise<PageMeta | null> {
    try {
      return await apiClient.get(`/pages/${id}`)
    } catch {
      return null
    }
  }

  async createPage(input: CreatePageInput): Promise<PageMeta> {
    return apiClient.post('/pages', { workspaceId: this.workspaceId, ...input })
  }

  async updatePage(id: PageId, patch: UpdatePageInput): Promise<PageMeta> {
    return apiClient.patch(`/pages/${id}`, patch)
  }

  async softDeletePage(id: PageId): Promise<void> {
    await apiClient.delete(`/pages/${id}`)
  }

  async restorePage(id: PageId): Promise<void> {
    await apiClient.post(`/pages/${id}/restore`)
  }

  async permanentlyDeletePage(id: PageId): Promise<void> {
    await apiClient.delete(`/pages/${id}/permanent`)
  }
}

export class RemotePageContentRepository implements PageContentRepository {
  async getContent(pageId: PageId): Promise<PageContent | null> {
    try {
      return await apiClient.get(`/pages/${pageId}/content`)
    } catch {
      return null
    }
  }

  async saveContent(pageId: PageId, content: PageContent): Promise<void> {
    await apiClient.put(`/pages/${pageId}/content`, content)
  }

  async deleteContent(pageId: PageId): Promise<void> {
    await apiClient.delete(`/pages/${pageId}/content`)
  }
}
