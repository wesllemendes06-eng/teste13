import { prisma } from '../prisma/client';

export class AuthRepository {
  async findUserBySteamId(steamId: string) {
    return prisma.user.findUnique({ where: { steamId } });
  }

  async createUser(data: { steamId: string; username: string; avatarUrl?: string | null; role?: string }) {
    return prisma.user.create({ data });
  }

  async findUserById(id: string) {
    return prisma.user.findUnique({ where: { id } });
  }

  async createSession(data: { userId: string; tokenHash: string; expiresAt: Date }) {
    return prisma.session.create({ data });
  }

  async deleteSession(tokenHash: string) {
    return prisma.session.deleteMany({ where: { tokenHash } });
  }
}
