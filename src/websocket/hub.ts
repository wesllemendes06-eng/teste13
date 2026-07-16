import { WebSocket } from 'ws';

export class WebSocketHub {
  private static instance: WebSocketHub;
  private clients = new Set<WebSocket>();

  static getInstance() {
    if (!WebSocketHub.instance) {
      WebSocketHub.instance = new WebSocketHub();
    }
    return WebSocketHub.instance;
  }

  register(client: WebSocket) {
    this.clients.add(client);
  }

  unregister(client: WebSocket) {
    this.clients.delete(client);
  }

  async broadcast(message: { type: string; payload: unknown }) {
    const payload = JSON.stringify(message);
    for (const client of Array.from(this.clients)) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(payload);
      }
    }
  }
}
