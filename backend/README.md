# Rick & Morty Multiverse Card Game — Backend API

Authoritative REST API built with **Node.js**, **Express**, **TypeScript**, **Drizzle ORM**, and **PostgreSQL**, sharing pure domain logic from `@rick-and-morty/shared`.

## Architecture

Layered architecture separated by domain:

```text
routes/ ──▶ controllers/ ──▶ services/ ──▶ repositories/ ──▶ PostgreSQL (Drizzle)
                                  └──▶ @rick-and-morty/shared (domain rules)
```

- **OpenAPI 3.1 Specification**: [openapi.yaml](./openapi.yaml)
- **Game Rules**: [../shared/GAME_RULES.md](../shared/GAME_RULES.md)
- **Español**: [README.ES.md](./README.ES.md)

[![Open in Swagger Editor](https://img.shields.io/badge/Swagger-Open%20Interactive%20Docs-85EA2D?style=flat-square&logo=swagger&logoColor=black)](https://editor.swagger.io/?url=https://raw.githubusercontent.com/NazarenoCarlesso/rick-and-morty/main/backend/openapi.yaml)

## Quick Start (Local with Docker)

1. Start PostgreSQL 16 from the repository root:
   ```bash
   docker compose up -d --wait
   ```
2. Copy `backend/.env.example` to `backend/.env`.
3. Push the Drizzle schema to PostgreSQL:
   ```bash
   npm run db:push -w backend
   ```
4. Start the development server:
   ```bash
   npm run dev -w backend
   ```

## Scripts

```bash
npm run dev -w backend           # Watch mode with tsx
npm run build -w backend         # Compile production build to dist/
npm run typecheck -w backend     # Run tsc --noEmit
npm test -w backend              # Run integration tests (supertest + Postgres)
npm run test:coverage -w backend # Run tests with native coverage report
npm run db:push -w backend       # Push Drizzle schema to PostgreSQL
npm run db:studio -w backend     # Open Drizzle Studio UI
```
