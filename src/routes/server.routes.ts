import { FastifyInstance } from 'fastify';
import { ServerController } from '../controllers/server.controller';
import { adminMiddleware, authMiddleware } from '../middleware/auth';

export async function serverRoutes(app: FastifyInstance) {
  const controller = new ServerController();

  app.get('/api/server', { preHandler: authMiddleware }, controller.list.bind(controller));
  app.get('/api/server/status/:serverId', { preHandler: authMiddleware }, controller.status.bind(controller));
  app.get('/api/server/players/:serverId', { preHandler: authMiddleware }, controller.players.bind(controller));
  app.get('/api/server/info/:serverId', { preHandler: authMiddleware }, controller.info.bind(controller));
  app.post('/api/server/connect', { preHandler: [authMiddleware, adminMiddleware] }, controller.connect.bind(controller));
  app.post('/api/server', { preHandler: [authMiddleware, adminMiddleware] }, controller.create.bind(controller));
  app.post('/api/server/command', { preHandler: [authMiddleware, adminMiddleware] }, controller.command.bind(controller));
  app.post('/api/server/restart', { preHandler: [authMiddleware, adminMiddleware] }, controller.restart.bind(controller));
  app.get('/api/server/logs/:serverId?', { preHandler: [authMiddleware, adminMiddleware] }, controller.logs.bind(controller));
}
