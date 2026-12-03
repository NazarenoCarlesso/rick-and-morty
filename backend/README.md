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

## Database Schema

Current PostgreSQL schema managed with Drizzle ORM ([src/db/schema.ts](./src/db/schema.ts)):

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
    users ||--|| profiles : "has"
    users ||--o{ favorites : "bookmarks"
    users ||--o{ matches : "plays"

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
