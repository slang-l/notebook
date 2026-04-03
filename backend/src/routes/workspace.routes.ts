import type { FastifyInstance } from 'fastify'
import { workspaceService } from '../services/workspace.service.js'

export async function workspaceRoutes(app: FastifyInstance) {
  app.get('/', async () => {
    return workspaceService.getOrCreate()
  })

  app.patch<{ Params: { id: string }; Body: { name: string } }>('/:id', async (req) => {
    return workspaceService.update(req.params.id, req.body.name)
  })
}
