import type { FastifyInstance } from 'fastify'
import { pageService } from '../services/page.service.js'

export async function pageRoutes(app: FastifyInstance) {
  app.get<{ Querystring: { workspaceId: string } }>('/', async (req) => {
    return pageService.list(req.query.workspaceId)
  })

  app.get<{ Params: { id: string } }>('/:id', async (req, reply) => {
    const page = await pageService.getById(req.params.id)
    if (!page) return reply.code(404).send({ error: 'Page not found' })
    return page
  })

  app.post<{ Body: { workspaceId: string; title: string; parentId?: string; icon?: string } }>('/', async (req) => {
    const { workspaceId, ...input } = req.body
    return pageService.create(workspaceId, input)
  })

  app.patch<{ Params: { id: string }; Body: Record<string, unknown> }>('/:id', async (req) => {
    return pageService.update(req.params.id, req.body as any)
  })

  app.delete<{ Params: { id: string } }>('/:id', async (req) => {
    await pageService.softDelete(req.params.id)
    return { ok: true }
  })

  app.post<{ Params: { id: string } }>('/:id/restore', async (req) => {
    await pageService.restore(req.params.id)
    return { ok: true }
  })

  app.delete<{ Params: { id: string } }>('/:id/permanent', async (req) => {
    await pageService.hardDelete(req.params.id)
    return { ok: true }
  })

  app.get<{ Params: { id: string } }>('/:id/content', async (req, reply) => {
    const content = await pageService.getContent(req.params.id)
    if (!content) return reply.code(404).send({ error: 'Content not found' })
    return content
  })

  app.put<{ Params: { id: string }; Body: { docFormat: string; content: string; version: number } }>(
    '/:id/content',
    async (req) => {
      const { docFormat, content, version } = req.body
      await pageService.saveContent(req.params.id, docFormat, content, version)
      return { ok: true }
    },
  )
}
