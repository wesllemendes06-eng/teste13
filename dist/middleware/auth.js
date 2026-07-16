import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AuthService } from '../services/auth.service';
export async function authMiddleware(request, reply) {
    const header = request.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
        reply.code(401).send({ error: 'Unauthorized' });
        return;
    }
    const token = header.slice(7);
    try {
        const payload = jwt.verify(token, env.JWT_SECRET);
        const authService = new AuthService();
        const user = await authService.getProfile(payload.sub);
        if (!user) {
            reply.code(401).send({ error: 'Unauthorized' });
            return;
        }
        request.user = user;
    }
    catch {
        reply.code(401).send({ error: 'Unauthorized' });
    }
}
export async function adminMiddleware(request, reply) {
    if (request.user?.role !== 'ADMIN') {
        reply.code(403).send({ error: 'Forbidden' });
        return;
    }
}
