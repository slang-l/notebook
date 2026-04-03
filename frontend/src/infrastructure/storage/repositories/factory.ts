import type { PageContentRepository, PageRepository, RecentPagesRepository, WorkspaceRepository } from './types'
import { localPageRepository } from './local-page.repository'
import { localPageContentRepository } from './local-page-content.repository'
import { localWorkspaceRepository } from './local-workspace.repository'
import { localRecentRepository } from './local-recent.repository'

export type StorageMode = 'local' | 'remote'

export interface Repositories {
  page: PageRepository
  pageContent: PageContentRepository
  workspace: WorkspaceRepository
  recent: RecentPagesRepository
}

let currentMode: StorageMode = 'local'
let repos: Repositories = createLocalRepositories()

function createLocalRepositories(): Repositories {
  return {
    page: localPageRepository,
    pageContent: localPageContentRepository,
    workspace: localWorkspaceRepository,
    recent: localRecentRepository,
  }
}

export async function setStorageMode(mode: StorageMode, workspaceId?: string): Promise<void> {
  currentMode = mode
  if (mode === 'remote' && workspaceId) {
    const { RemotePageRepository, RemotePageContentRepository } = await import('./remote/remote-page.repository')
    const { RemoteWorkspaceRepository } = await import('./remote/remote-workspace.repository')
    repos = {
      page: new RemotePageRepository(workspaceId),
      pageContent: new RemotePageContentRepository(),
      workspace: new RemoteWorkspaceRepository(),
      recent: localRecentRepository,
    }
  } else {
    repos = createLocalRepositories()
  }
}

export function getStorageMode(): StorageMode {
  return currentMode
}

export function getRepositories(): Repositories {
  return repos
}
