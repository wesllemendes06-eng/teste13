import { prisma } from '../prisma/client';
export class AuthRepository {
    async findUserBySteamId(steamId) {
        return prisma.user.findUnique({ where: { steamId } });
    }
    async createUser(data) {
        return prisma.user.create({ data });
    }
    async findUserById(id) {
        return prisma.user.findUnique({ where: { id } });
    }
    async createSession(data) {
        return prisma.session.create({ data });
    }
    async deleteSession(tokenHash) {
        return prisma.session.deleteMany({ where: { tokenHash } });
    }
}
