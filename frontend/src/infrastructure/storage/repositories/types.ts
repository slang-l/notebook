import type { CreatePageInput, PageContent, PageMeta, UpdatePageInput } from '@/entities/page/types'
import type { Workspace } from '@/entities/workspace/types'
import type { PageId } from '@/shared/types'

export interface PageRepository {
  /** 加载全部页面元数据（含已删除） */
  listPageMetas(): Promise<PageMeta[]>

  /** 批量保存完整页面列表（store 持久化用） */
  saveAllPages(pages: PageMeta[]): Promise<void>

  /** 根据 ID 获取单个页面 */
  getPageMeta(id: PageId): Promise<PageMeta | null>

  /** 创建页面 */
  createPage(input: CreatePageInput): Promise<PageMeta>

  /** 更新页面 */
  updatePage(id: PageId, patch: UpdatePageInput): Promise<PageMeta>

  /** 软删除页面（含后代级联） */
  softDeletePage(id: PageId): Promise<void>

  /** 恢复页面（含后代级联） */
  restorePage(id: PageId): Promise<void>

  /** 永久删除页面（含后代级联） */
  permanentlyDeletePage(id: PageId): Promise<void>
}

export interface PageContentRepository {
  getContent(pageId: PageId): Promise<PageContent | null>
  saveContent(pageId: PageId, content: PageContent): Promise<void>
  deleteContent(pageId: PageId): Promise<void>
}

export interface WorkspaceRepository {
  getWorkspace(): Promise<Workspace | null>
  saveWorkspace(workspace: Workspace): Promise<void>
}

export interface RecentPagesRepository {
  getRecentPageIds(): Promise<PageId[]>
  addRecentPage(pageId: PageId, maxCount: number): Promise<PageId[]>
  removeRecentPage(pageId: PageId): Promise<void>
  saveRecentPageIds(ids: PageId[]): Promise<void>
  clear(): Promise<void>
}
