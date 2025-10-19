# API de RH (Node + Express, TypeScript)

Backend da plataforma de RH, sem frontend neste projeto. Futuramente podemos conectar um frontend separado (React/Vite, etc.).

## Stack
- Node.js + Express
- TypeScript
- ESLint (Flat config simples)
- Dotenv
- Zod (validações)

## Estrutura
```
src/
  └─ server.ts         # Servidor Express com rotas base
```

## Endpoints iniciais
- `GET /health` → status da API
- `GET /api/funcionarios` → lista placeholder de colaboradores

## Ambiente
Crie um arquivo `.env` baseado em `.env.example`.

Exemplo:
```
PORT=4000
NODE_ENV=development
DATABASE_URL="postgresql://user:password@localhost:5432/hr_portal?schema=public"
```

## Executar em desenvolvimento
```bash
npm install
npm run dev
```
A API ficará disponível em `http://localhost:4000`. Teste `http://localhost:4000/health`.

## Build e produção
```bash
npm run build
npm start
```

## Próximos passos
- Definir modelo de dados e persistência (Postgres + Prisma, por exemplo)
- Implementar autenticação (JWT/OAuth) e multi-tenant (organizações)
- Modularizar rotas (ex.: `src/routes/funcionarios.ts`)
- Documentar API (OpenAPI/Swagger)
- Observabilidade: logs, métricas e tracing
