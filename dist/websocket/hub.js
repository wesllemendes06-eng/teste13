import { WebSocket } from 'ws';
export class WebSocketHub {
    static instance;
    clients = new Set();
    static getInstance() {
        if (!WebSocketHub.instance) {
            WebSocketHub.instance = new WebSocketHub();
        }
        return WebSocketHub.instance;
    }
    register(client) {
        this.clients.add(client);
    }
    unregister(client) {
        this.clients.delete(client);
    }
    async broadcast(message) {
        const payload = JSON.stringify(message);
        for (const client of Array.from(this.clients)) {
            if (client.readyState === WebSocket.OPEN) {
                client.send(payload);
            }
        }
    }
}
