import type { Timestamp, WorkspaceId } from './common'

export interface Workspace {
  id: WorkspaceId
  name: string
  createdAt: Timestamp
  updatedAt: Timestamp
}
