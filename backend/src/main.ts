import Fastify from 'fastify'
import cors from '@fastify/cors'
import { config } from './config.js'
import { pageRoutes } from './routes/page.routes.js'
import { workspaceRoutes } from './routes/workspace.routes.js'

async function bootstrap() {
  const app = Fastify({ logger: true })

  await app.register(cors, { origin: config.cors.origin })

  app.get('/api/health', async () => ({ status: 'ok' }))
  await app.register(pageRoutes, { prefix: '/api/pages' })
  await app.register(workspaceRoutes, { prefix: '/api/workspaces' })

  await app.listen({ port: config.port, host: config.host })
  console.log(`NoteFlow API running on http://${config.host}:${config.port}`)
}

bootstrap().catch((err) => {
  console.error(err)
  process.exit(1)
})
