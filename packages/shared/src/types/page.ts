import type { PageId, Timestamp } from './common'

export interface PageMeta {
  id: PageId
  title: string
  icon?: string
  cover?: string
  parentId: PageId | null
  isFavorite: boolean
  isDeleted: boolean
  createdAt: Timestamp
  updatedAt: Timestamp
  deletedAt?: Timestamp | null
  sortOrder: number
}

export interface PageContent {
  pageId: PageId
  docFormat: string
  content: unknown
  version: number
}

export type CreatePageInput = Pick<PageMeta, 'title'> &
  Partial<Pick<PageMeta, 'parentId' | 'icon'>>

export type UpdatePageInput = Partial<
  Pick<PageMeta, 'title' | 'icon' | 'cover' | 'parentId' | 'isFavorite' | 'sortOrder'>
>
