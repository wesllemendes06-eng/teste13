import { z } from 'zod';
import { ServerService } from '../services/server.service';
const createServerSchema = z.object({
    name: z.string().min(1),
    host: z.string().min(1),
    gamePort: z.number().int().positive(),
    rconPort: z.number().int().positive(),
    rconPassword: z.string().min(1),
});
const commandSchema = z.object({
    serverId: z.string().min(1),
    command: z.string().min(1),
});
export class ServerController {
    serverService;
    constructor(serverService = new ServerService()) {
        this.serverService = serverService;
    }
    async list(request, reply) {
        reply.send(await this.serverService.listServers());
    }
    async status(request, reply) {
        const { serverId } = request.params;
        reply.send(await this.serverService.getStatus(serverId));
    }
    async players(request, reply) {
        const { serverId } = request.params;
        reply.send(await this.serverService.getPlayers(serverId));
    }
    async info(request, reply) {
        const { serverId } = request.params;
        reply.send(await this.serverService.getInfo(serverId));
    }
    async connect(request, reply) {
        const body = request.body;
        reply.send(await this.serverService.connectServer(body.serverId));
    }
    async create(request, reply) {
        const body = createServerSchema.parse(request.body);
        reply.send(await this.serverService.createServer(body));
    }
    async command(request, reply) {
        const body = commandSchema.parse(request.body);
        reply.send(await this.serverService.sendCommand(body.serverId, body.command));
    }
    async restart(request, reply) {
        const body = request.body;
        reply.send(await this.serverService.restartServer(body.serverId));
    }
    async logs(request, reply) {
        const { serverId } = request.params;
        reply.send(await this.serverService.listLogs(serverId));
    }
}
