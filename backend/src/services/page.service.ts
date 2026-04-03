import type { CreatePageInput, UpdatePageInput, PageMeta, PageContent } from '@noteflow/shared'
import { prisma } from '../repositories/prisma.js'

function toPageMeta(row: any): PageMeta {
  return {
    id: row.id,
    title: row.title,
    icon: row.icon ?? undefined,
    cover: row.cover ?? undefined,
    parentId: row.parentId,
    isFavorite: row.isFavorite,
    isDeleted: row.isDeleted,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    deletedAt: row.deletedAt?.toISOString() ?? null,
    sortOrder: row.sortOrder,
  }
}

export const pageService = {
  async list(workspaceId: string): Promise<PageMeta[]> {
    const rows = await prisma.page.findMany({
      where: { workspaceId, isDeleted: false },
      orderBy: { sortOrder: 'asc' },
    })
    return rows.map(toPageMeta)
  },

  async getById(id: string): Promise<PageMeta | null> {
    const row = await prisma.page.findUnique({ where: { id } })
    return row ? toPageMeta(row) : null
  },

  async create(workspaceId: string, input: CreatePageInput): Promise<PageMeta> {
    const count = await prisma.page.count({ where: { workspaceId, parentId: input.parentId ?? null } })
    const row = await prisma.page.create({
      data: {
        title: input.title,
        icon: input.icon,
        parentId: input.parentId ?? null,
        sortOrder: count,
        workspaceId,
      },
    })
    return toPageMeta(row)
  },

  async update(id: string, input: UpdatePageInput): Promise<PageMeta> {
    const row = await prisma.page.update({
      where: { id },
      data: {
        ...(input.title !== undefined && { title: input.title }),
        ...(input.icon !== undefined && { icon: input.icon }),
        ...(input.cover !== undefined && { cover: input.cover }),
        ...(input.parentId !== undefined && { parentId: input.parentId }),
        ...(input.isFavorite !== undefined && { isFavorite: input.isFavorite }),
        ...(input.sortOrder !== undefined && { sortOrder: input.sortOrder }),
      },
    })
    return toPageMeta(row)
  },

  async softDelete(id: string): Promise<void> {
    await prisma.page.update({
      where: { id },
      data: { isDeleted: true, deletedAt: new Date() },
    })
  },

  async restore(id: string): Promise<void> {
    await prisma.page.update({
      where: { id },
      data: { isDeleted: false, deletedAt: null },
    })
  },

  async hardDelete(id: string): Promise<void> {
    await prisma.page.delete({ where: { id } })
  },

  async getContent(pageId: string): Promise<PageContent | null> {
    const row = await prisma.pageContent.findUnique({ where: { pageId } })
    if (!row) return null
    return {
      pageId: row.pageId,
      docFormat: row.docFormat,
      content: Buffer.from(row.content).toString('base64'),
      version: row.version,
    }
  },

  async saveContent(pageId: string, docFormat: string, base64Content: string, version: number): Promise<void> {
    const buffer = Buffer.from(base64Content, 'base64')
    await prisma.pageContent.upsert({
      where: { pageId },
      create: { pageId, docFormat, content: buffer, version },
      update: { docFormat, content: buffer, version },
    })
  },
}
