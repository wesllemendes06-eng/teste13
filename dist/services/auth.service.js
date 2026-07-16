import jwt from 'jsonwebtoken';
import { AuthRepository } from '../repositories/auth.repository';
import { env } from '../config/env';
export class AuthService {
    authRepository;
    constructor(authRepository = new AuthRepository()) {
        this.authRepository = authRepository;
    }
    async loginSteam(profile) {
        let user = await this.authRepository.findUserBySteamId(profile.steamId);
        if (!user) {
            user = await this.authRepository.createUser({
                steamId: profile.steamId,
                username: profile.username,
                avatarUrl: profile.avatarUrl ?? null,
                role: 'ADMIN',
            });
        }
        const token = jwt.sign({ sub: user.id, role: user.role }, env.JWT_SECRET, { expiresIn: '7d' });
        const tokenHash = Buffer.from(token).toString('base64');
        await this.authRepository.createSession({ userId: user.id, tokenHash, expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) });
        return { user, token };
    }
    async getProfile(userId) {
        return this.authRepository.findUserById(userId);
    }
    async logout(token) {
        const tokenHash = Buffer.from(token).toString('base64');
        await this.authRepository.deleteSession(tokenHash);
    }
}
