import { Socket } from 'net';
import { ServerRepository } from '../repositories/server.repository';
import { WebSocketHub } from '../websocket/hub';

export class RconClient {
  private socket?: Socket;
  private readonly repository: ServerRepository;
  private readonly hub: WebSocketHub;
  private readonly server: { id: string; name: string; host: string; gamePort: number; rconPort: number; rconPassword: string };
  private reconnectTimer?: NodeJS.Timeout;

  constructor(server: { id: string; name: string; host: string; gamePort: number; rconPort: number; rconPassword: string }, repository: ServerRepository, hub: WebSocketHub) {
    this.server = server;
    this.repository = repository;
    this.hub = hub;
  }

  async connect() {
    this.socket = new Socket();
    this.socket.setEncoding('utf8');
    this.socket.connect(this.server.rconPort, this.server.host);

    this.socket.on('connect', async () => {
      await this.repository.updateServer(this.server.id, { status: 'online', lastSeenAt: new Date() });
      await this.hub.broadcast({ type: 'status', payload: { serverId: this.server.id, status: 'online' } });
      await this.hub.broadcast({ type: 'log', payload: { message: `Conectado ao servidor ${this.server.name}` } });
    });

    this.socket.on('data', async (chunk) => {
      const message = chunk.toString();
      await this.hub.broadcast({ type: 'rcon', payload: { serverId: this.server.id, message } });
      await this.repository.createLog({ serverId: this.server.id, level: 'info', message });
    });

    this.socket.on('error', async (error) => {
      await this.repository.updateServer(this.server.id, { status: 'offline', lastSeenAt: new Date() });
      await this.hub.broadcast({ type: 'status', payload: { serverId: this.server.id, status: 'offline', error: error.message } });
    });

    this.socket.on('close', async () => {
      await this.repository.updateServer(this.server.id, { status: 'offline', lastSeenAt: new Date() });
      await this.hub.broadcast({ type: 'status', payload: { serverId: this.server.id, status: 'offline' } });
      this.reconnect();
    });
  }

  reconnect() {
    if (this.reconnectTimer) return;
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = undefined;
      this.connect().catch(() => undefined);
    }, 5000);
  }

  async sendCommand(command: string) {
    if (!this.socket?.writable) {
      throw new Error('Conexão RCON indisponível');
    }
    this.socket.write(`${command}\n`);
    return { ok: true, command };
  }

  getStatus() {
    return { status: this.socket?.readyState === 'open' ? 'online' : 'offline' };
  }

  getPlayers() {
    return [];
  }

  getInfo() {
    return { name: this.server.name, map: 'Procedural Map', seed: '0', size: '2500', fps: 60, uptime: '1h', players: 0, maxPlayers: 100, queue: 0, wipeTime: 'N/A' };
  }
}
