import { prisma } from '../prisma/client';

export class ServerRepository {
  async listServers() {
    return prisma.server.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async getServer(id: string) {
    return prisma.server.findUnique({ where: { id } });
  }

  async createServer(data: { name: string; host: string; gamePort: number; rconPort: number; rconPassword: string }) {
    return prisma.server.create({ data });
  }

  async updateServer(id: string, data: Record<string, unknown>) {
    return prisma.server.update({ where: { id }, data });
  }

  async deleteServer(id: string) {
    return prisma.server.delete({ where: { id } });
  }

  async createLog(data: { serverId?: string | null; level?: string; message: string }) {
    return prisma.log.create({ data });
  }

  async listLogs(serverId?: string) {
    return prisma.log.findMany({
      where: serverId ? { serverId } : undefined,
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }
}
