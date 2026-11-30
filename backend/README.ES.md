# Juego de Cartas del Multiverso de Rick & Morty — Backend API

API REST autoritativa construida con **Node.js**, **Express**, **TypeScript**, **Drizzle ORM** y **PostgreSQL**, compartiendo la lógica pura de dominio desde `@rick-and-morty/shared`.

## Arquitectura

Arquitectura en capas separada por dominio:

```text
routes/ ──▶ controllers/ ──▶ services/ ──▶ repositories/ ──▶ PostgreSQL (Drizzle)
                                  └──▶ @rick-and-morty/shared (reglas de dominio)
```

- **Especificación OpenAPI 3.1**: [openapi.yaml](./openapi.yaml)
- **Reglas del Juego**: [../shared/GAME_RULES.ES.md](../shared/GAME_RULES.ES.md)
- **English**: [README.md](./README.md)

[![Abrir en Swagger Editor](https://img.shields.io/badge/Swagger-Ver%20Docs%20Interactivos-85EA2D?style=flat-square&logo=swagger&logoColor=black)](https://editor.swagger.io/?url=https://raw.githubusercontent.com/NazarenoCarlesso/rick-and-morty/main/backend/openapi.yaml)

## Inicio Rápido (Local con Docker)

1. Levantá PostgreSQL 16 desde la raíz del repositorio:
   ```bash
   docker compose up -d --wait
   ```
2. Copiá `backend/.env.example` a `backend/.env`.
3. Aplicá el esquema de Drizzle en PostgreSQL:
   ```bash
   npm run db:push -w backend
   ```
4. Iniciá el servidor en modo desarrollo:
   ```bash
   npm run dev -w backend
   ```

## Scripts

```bash
npm run dev -w backend           # Modo watch con tsx
npm run build -w backend         # Compila el build de producción en dist/
npm run typecheck -w backend     # Ejecuta tsc --noEmit
npm test -w backend              # Ejecuta tests de integración (supertest + Postgres)
npm run test:coverage -w backend # Ejecuta tests con reporte nativo de cobertura
npm run db:push -w backend       # Aplica el esquema de Drizzle en PostgreSQL
npm run db:studio -w backend     # Abre Drizzle Studio
```
