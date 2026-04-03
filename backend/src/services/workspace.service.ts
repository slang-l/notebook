import type { Workspace } from '@noteflow/shared'
import { prisma } from '../repositories/prisma.js'

function toWorkspace(row: any): Workspace {
  return {
    id: row.id,
    name: row.name,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }
}

export const workspaceService = {
  async getOrCreate(): Promise<Workspace> {
    let ws = await prisma.workspace.findFirst()
    if (!ws) {
      ws = await prisma.workspace.create({
        data: { name: '我的工作区' },
      })
    }
    return toWorkspace(ws)
  },

  async update(id: string, name: string): Promise<Workspace> {
    const row = await prisma.workspace.update({
      where: { id },
      data: { name },
    })
    return toWorkspace(row)
  },
}
