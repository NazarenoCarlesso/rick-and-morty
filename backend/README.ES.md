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

## Esquema de Base de Datos

Esquema actual de PostgreSQL gestionado con Drizzle ORM ([src/db/schema.ts](./src/db/schema.ts)):

```mermaid
%%{init: {
  'theme': 'base',
  'themeVariables': {
    'darkMode': true,
    'fontFamily': 'Consolas, Monaco, monospace',
    'background': '#0f172a',
    'primaryColor': '#1e1b4b',
    'primaryTextColor': '#e2e8f0',
    'primaryBorderColor': '#818cf8',
    'lineColor': '#38bdf8',
    'secondaryColor': '#0f172a',
    'tertiaryColor': '#1e293b',
    'textColor': '#e2e8f0'
  }
}}%%
erDiagram
    users ||--|| profiles : "tiene"
    users ||--o{ favorites : "guarda"
    users ||--o{ matches : "juega"

    users {
        text id PK
        text email UK
        text display_name
        text avatar_url
        text password_hash
        timestamptz created_at
        timestamptz updated_at
    }

    profiles {
        text id PK,FK
        integer portal_fluid
        jsonb owned_card_ids
        jsonb active_deck_ids
        integer wins
        integer losses
        integer draws
        integer current_streak
        integer best_streak
        timestamptz updated_at
    }

    favorites {
        text user_id PK,FK
        integer id PK
        text name
        text image
        text species
        text gender
        text status
        timestamptz created_at
    }

    matches {
        text id PK
        text user_id FK
        text opponent_name
        text status
        text end_reason
        text winner
        integer player_hp
        integer opponent_hp
        jsonb state
        timestamptz created_at
        timestamptz updated_at
    }
```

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
