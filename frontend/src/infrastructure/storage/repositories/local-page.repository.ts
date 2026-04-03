import type { CreatePageInput, PageMeta, UpdatePageInput } from '@/entities/page/types'
import { STORAGE_KEYS } from '@/shared/constants'
import type { PageId } from '@/shared/types'
import { nowISO } from '@/shared/utils/date'
import { generateId } from '@/shared/utils/id'
import { localStorageAdapter } from '../adapters/local-storage.adapter'
import type { PageRepository } from './types'

/**
 * 基于 localStorage 的页面元数据持久化实现。
 *
 * 存储策略：将完整 PageMeta[] 序列化为 JSON 存入单个 key。
 * 优点：实现简单，读写原子性好。
 * 缺点：数据量极大时性能下降 —— 届时可替换为 IndexedDB 实现。
 */
export class LocalPageRepository implements PageRepository {
  private readAll(): PageMeta[] {
    return localStorageAdapter.get<PageMeta[]>(STORAGE_KEYS.PAGES) ?? []
  }

  private writeAll(pages: PageMeta[]): void {
    localStorageAdapter.set(STORAGE_KEYS.PAGES, pages)
  }

  async listPageMetas(): Promise<PageMeta[]> {
    return this.readAll()
  }

  async saveAllPages(pages: PageMeta[]): Promise<void> {
    this.writeAll(pages)
  }

  async getPageMeta(id: PageId): Promise<PageMeta | null> {
    return this.readAll().find((p) => p.id === id) ?? null
  }

  async createPage(input: CreatePageInput): Promise<PageMeta> {
    const pages = this.readAll()
    const parentId = input.parentId ?? null
    const siblings = pages.filter((p) => !p.isDeleted && p.parentId === parentId)
    const maxSort = siblings.reduce((max, p) => Math.max(max, p.sortOrder), 0)
    const now = nowISO()

    const page: PageMeta = {
      id: generateId(),
      title: input.title || '无标题',
      icon: input.icon,
      parentId,
      isFavorite: false,
      isDeleted: false,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
      sortOrder: maxSort + 1,
    }

    pages.push(page)
    this.writeAll(pages)
    return page
  }

  async updatePage(id: PageId, patch: UpdatePageInput): Promise<PageMeta> {
    const pages = this.readAll()
    const index = pages.findIndex((p) => p.id === id)
    if (index === -1) {
      throw new Error(`[LocalPageRepository] Page not found: ${id}`)
    }

    pages[index] = { ...pages[index], ...patch, updatedAt: nowISO() }
    this.writeAll(pages)
    return pages[index]
  }

  async softDeletePage(id: PageId): Promise<void> {
    const pages = this.readAll()
    const now = nowISO()
    const idsToDelete = this.collectDescendantIds(pages, id, false)
    idsToDelete.add(id)

    for (const targetId of idsToDelete) {
      const idx = pages.findIndex((p) => p.id === targetId)
      if (idx !== -1) {
        pages[idx] = { ...pages[idx], isDeleted: true, deletedAt: now, updatedAt: now }
      }
    }
    this.writeAll(pages)
  }

  async restorePage(id: PageId): Promise<void> {
    const pages = this.readAll()
    const page = pages.find((p) => p.id === id)
    if (!page) return

    const activePages = pages.filter((p) => !p.isDeleted)
    const parentExists = page.parentId != null && activePages.some((p) => p.id === page.parentId)

    const idsToRestore = this.collectDescendantIds(pages, id, true)
    idsToRestore.add(id)

    const now = nowISO()
    for (const targetId of idsToRestore) {
      const idx = pages.findIndex((p) => p.id === targetId)
      if (idx !== -1) {
        pages[idx] = {
          ...pages[idx],
          isDeleted: false,
          deletedAt: null,
          parentId: targetId === id && !parentExists ? null : pages[idx].parentId,
          updatedAt: now,
        }
      }
    }
    this.writeAll(pages)
  }

  async permanentlyDeletePage(id: PageId): Promise<void> {
    const pages = this.readAll()
    const idsToRemove = this.collectDescendantIds(pages, id, true)
    idsToRemove.add(id)
    this.writeAll(pages.filter((p) => !idsToRemove.has(p.id)))
  }

  private collectDescendantIds(
    pages: PageMeta[],
    parentId: PageId,
    includeDeleted: boolean,
  ): Set<PageId> {
    const result = new Set<PageId>()
    const source = includeDeleted ? pages : pages.filter((p) => !p.isDeleted)
    const children = source.filter((p) => p.parentId === parentId)

    for (const child of children) {
      result.add(child.id)
      for (const id of this.collectDescendantIds(pages, child.id, includeDeleted)) {
        result.add(id)
      }
    }
    return result
  }
}

export const localPageRepository = new LocalPageRepository()
