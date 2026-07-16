# Rust Admin Backend

Backend Fastify + Prisma + WebSocket para administração de servidores Rust.

## Como usar

1. Instale as dependências:
   ```bash
   cd backend
   npm install
   ```
2. Configure o arquivo .env com base no .env.example.
3. Suba o PostgreSQL e o backend:
   ```bash
   docker compose up -d postgres
   npm run prisma:migrate
   npm run dev
   ```

## Endpoints principais

- GET /api/profile
- GET /api/server
- GET /api/server/status
- GET /api/server/players
- GET /api/server/info
- POST /api/server/connect
- POST /api/server/command
- POST /api/server/restart
- POST /api/auth/logout

## WebSocket

Conecte-se em ws://localhost:3001/ws.
