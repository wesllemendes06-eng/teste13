import { FastifyReply, FastifyRequest } from 'fastify';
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
  constructor(private readonly serverService = new ServerService()) {}

  async list(request: FastifyRequest, reply: FastifyReply) {
    reply.send(await this.serverService.listServers());
  }

  async status(request: FastifyRequest, reply: FastifyReply) {
    const { serverId } = request.params as { serverId: string };
    reply.send(await this.serverService.getStatus(serverId));
  }

  async players(request: FastifyRequest, reply: FastifyReply) {
    const { serverId } = request.params as { serverId: string };
    reply.send(await this.serverService.getPlayers(serverId));
  }

  async info(request: FastifyRequest, reply: FastifyReply) {
    const { serverId } = request.params as { serverId: string };
    reply.send(await this.serverService.getInfo(serverId));
  }

  async connect(request: FastifyRequest, reply: FastifyReply) {
    const body = request.body as { serverId: string };
    reply.send(await this.serverService.connectServer(body.serverId));
  }

  async create(request: FastifyRequest, reply: FastifyReply) {
    const body = createServerSchema.parse(request.body);
    reply.send(await this.serverService.createServer(body));
  }

  async command(request: FastifyRequest, reply: FastifyReply) {
    const body = commandSchema.parse(request.body);
    reply.send(await this.serverService.sendCommand(body.serverId, body.command));
  }

  async restart(request: FastifyRequest, reply: FastifyReply) {
    const body = request.body as { serverId: string };
    reply.send(await this.serverService.restartServer(body.serverId));
  }

  async logs(request: FastifyRequest, reply: FastifyReply) {
    const { serverId } = request.params as { serverId?: string };
    reply.send(await this.serverService.listLogs(serverId));
  }
}
