import { prisma } from '../prisma/client';
export class ServerRepository {
    async listServers() {
        return prisma.server.findMany({ orderBy: { createdAt: 'desc' } });
    }
    async getServer(id) {
        return prisma.server.findUnique({ where: { id } });
    }
    async createServer(data) {
        return prisma.server.create({ data });
    }
    async updateServer(id, data) {
        return prisma.server.update({ where: { id }, data });
    }
    async deleteServer(id) {
        return prisma.server.delete({ where: { id } });
    }
    async createLog(data) {
        return prisma.log.create({ data });
    }
    async listLogs(serverId) {
        return prisma.log.findMany({
            where: serverId ? { serverId } : undefined,
            orderBy: { createdAt: 'desc' },
            take: 100,
        });
    }
}
