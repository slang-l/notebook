import type { Workspace } from '@/entities/workspace/types'
import { apiClient } from '@/infrastructure/api'
import type { WorkspaceRepository } from '../types'

export class RemoteWorkspaceRepository implements WorkspaceRepository {
  async getWorkspace(): Promise<Workspace | null> {
    try {
      return await apiClient.get('/workspaces')
    } catch {
      return null
    }
  }

  async saveWorkspace(workspace: Workspace): Promise<void> {
    await apiClient.patch(`/workspaces/${workspace.id}`, { name: workspace.name })
  }
}
