import { FastifyInstance } from 'fastify';
import { AuthController } from '../controllers/auth.controller';
import { authMiddleware } from '../middleware/auth';

export async function authRoutes(app: FastifyInstance) {
  const controller = new AuthController();

  app.get('/api/auth/steam/start', controller.steamStart.bind(controller));
  app.get('/api/auth/steam/callback', controller.steamCallback.bind(controller));
  app.post('/api/auth/logout', { preHandler: authMiddleware }, controller.logout.bind(controller));
  app.get('/api/profile', { preHandler: authMiddleware }, controller.profile.bind(controller));
}
