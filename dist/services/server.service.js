import { ServerRepository } from '../repositories/server.repository';
import { RconClient } from '../rcon/client';
import { WebSocketHub } from '../websocket/hub';
export class ServerService {
    repository = new ServerRepository();
    rconClients = new Map();
    hub = WebSocketHub.getInstance();
    async listServers() {
        return this.repository.listServers();
    }
    async getServer(id) {
        return this.repository.getServer(id);
    }
    async createServer(input) {
        const server = await this.repository.createServer(input);
        await this.repository.createLog({ serverId: server.id, level: 'info', message: `Servidor ${server.name} cadastrado` });
        await this.hub.broadcast({ type: 'log', payload: { message: `Servidor ${server.name} cadastrado` } });
        return server;
    }
    async connectServer(serverId) {
        const server = await this.repository.getServer(serverId);
        if (!server)
            throw new Error('Servidor não encontrado');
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
    async sendCommand(serverId, command) {
        const client = this.rconClients.get(serverId);
        if (!client) {
            throw new Error('Servidor não conectado');
        }
        return client.sendCommand(command);
    }
    async restartServer(serverId) {
        const client = this.rconClients.get(serverId);
        if (!client) {
            throw new Error('Servidor não conectado');
        }
        return client.sendCommand('quit');
    }
    async getStatus(serverId) {
        const client = this.rconClients.get(serverId);
        if (!client)
            return { status: 'offline' };
        return client.getStatus();
    }
    async getPlayers(serverId) {
        const client = this.rconClients.get(serverId);
        if (!client)
            return [];
        return client.getPlayers();
    }
    async getInfo(serverId) {
        const client = this.rconClients.get(serverId);
        if (!client)
            return { name: 'Servidor offline', map: 'N/A', seed: 'N/A', size: 'N/A', fps: 0, uptime: 'N/A', players: 0, maxPlayers: 0, queue: 0, wipeTime: 'N/A' };
        return client.getInfo();
    }
    async listLogs(serverId) {
        return this.repository.listLogs(serverId);
    }
}
