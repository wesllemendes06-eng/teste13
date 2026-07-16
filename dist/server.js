import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import websocket from '@fastify/websocket';
import { authRoutes } from './routes/auth.routes';
import { serverRoutes } from './routes/server.routes';
import { env } from './config/env';
import { WebSocketHub } from './websocket/hub';
const app = Fastify({ logger: env.NODE_ENV !== 'production' });
async function start() {
    await app.register(helmet);
    await app.register(cors, { origin: true });
    await app.register(rateLimit, { max: 100, timeWindow: '1 minute' });
    await app.register(websocket);
    await app.register(authRoutes);
    await app.register(serverRoutes);
    app.get('/health', async () => ({ ok: true }));
    app.register(async (instance) => {
        instance.get('/ws', { websocket: true }, (connection) => {
            const hub = WebSocketHub.getInstance();
            hub.register(connection.socket);
            connection.socket.on('close', () => hub.unregister(connection.socket));
        });
    });
    await app.listen({ port: env.PORT, host: '0.0.0.0' });
}
start().catch((error) => {
    console.error(error);
    process.exit(1);
});
