import { ServerRepository } from '../repositories/server.repository';
import { RconClient } from '../rcon/client';
import { WebSocketHub } from '../websocket/hub';
import { env } from '../config/env';

export class ServerService {
  private readonly repository = new ServerRepository();
  private readonly rconClients = new Map<string, RconClient>();
  private readonly hub = WebSocketHub.getInstance();

  async listServers() {
    return this.repository.listServers();
  }

  async getServer(id: string) {
    return this.repository.getServer(id);
  }

  async createServer(input: { name: string; host: string; gamePort: number; rconPort: number; rconPassword: string }) {
    const server = await this.repository.createServer(input);
    await this.repository.createLog({ serverId: server.id, level: 'info', message: `Servidor ${server.name} cadastrado` });
    await this.hub.broadcast({ type: 'log', payload: { message: `Servidor ${server.name} cadastrado` } });
    return server;
  }

  async connectServer(serverId: string) {
    const server = await this.repository.getServer(serverId);
    if (!server) throw new Error('Servidor não encontrado');

    const existing = this.rconClients.get(serverId);
    if (existing) {
      existing.reconnect();
      return { connected: true, server };
    }

    const client = new RconClient(server, this.repository, this.hub);
    this.rconClients.set(serverId, client);
    await client.connect();
    return { connected: true, server };
  }

  async sendCommand(serverId: string, command: string) {
    const client = this.rconClients.get(serverId);
    if (!client) {
      throw new Error('Servidor não conectado');
    }
    return client.sendCommand(command);
  }

  async restartServer(serverId: string) {
    const client = this.rconClients.get(serverId);
    if (!client) {
      throw new Error('Servidor não conectado');
    }
    return client.sendCommand('quit');
  }

  async getStatus(serverId: string) {
    const client = this.rconClients.get(serverId);
    if (!client) return { status: 'offline' };
    return client.getStatus();
  }

  async getPlayers(serverId: string) {
    const client = this.rconClients.get(serverId);
    if (!client) return [];
    return client.getPlayers();
  }

  async getInfo(serverId: string) {
    const client = this.rconClients.get(serverId);
    if (!client) return { name: 'Servidor offline', map: 'N/A', seed: 'N/A', size: 'N/A', fps: 0, uptime: 'N/A', players: 0, maxPlayers: 0, queue: 0, wipeTime: 'N/A' };
    return client.getInfo();
  }

  async listLogs(serverId?: string) {
    return this.repository.listLogs(serverId);
  }
}
