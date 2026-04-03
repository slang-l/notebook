import type { Workspace } from '@/entities/workspace/types'
import { STORAGE_KEYS } from '@/shared/constants'
import { localStorageAdapter } from '../adapters/local-storage.adapter'
import type { WorkspaceRepository } from './types'

export class LocalWorkspaceRepository implements WorkspaceRepository {
  async getWorkspace(): Promise<Workspace | null> {
    return localStorageAdapter.get<Workspace>(STORAGE_KEYS.WORKSPACE)
  }

  async saveWorkspace(workspace: Workspace): Promise<void> {
    localStorageAdapter.set(STORAGE_KEYS.WORKSPACE, workspace)
  }
}

export const localWorkspaceRepository = new LocalWorkspaceRepository()
