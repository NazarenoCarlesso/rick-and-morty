![Rick and Morty](frontend/public/img/nav_logo.png)

# Rick & Morty — Multiverse Card Game

A full-stack **TypeScript** monorepo that turns the 826 characters of the Rick & Morty universe into a tactical card game with deterministic stats, 8-card deck synergies, 20 HP dimension battles, and Portal Pack progression.

[![CI](https://github.com/NazarenoCarlesso/rick-and-morty/actions/workflows/ci.yml/badge.svg)](https://github.com/NazarenoCarlesso/rick-and-morty/actions/workflows/ci.yml)
[![Netlify Status](https://api.netlify.com/api/v1/badges/709b8e18-30dc-434d-bcdf-c277222fbd34/deploy-status)](https://app.netlify.com/sites/nazarenocarlesso-rick-and-morty/deploys)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-18-20232A?logo=react&logoColor=61DAFB)
![Redux Toolkit](https://img.shields.io/badge/Redux_Toolkit-2.13-764ABC?logo=redux&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)
![Drizzle ORM](https://img.shields.io/badge/Drizzle_ORM-0.41-000000?logo=drizzle&logoColor=C5F74F)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-5-6E9F18?logo=vitest&logoColor=white)

Built with a **Shared Kernel + Ports & Adapters** architecture so the exact same domain rules power both:
- **Fullstack Mode (`api`)**: Express + Drizzle ORM + PostgreSQL 16 (Docker).
- **Static Demo Mode (`static`)**: 100% static Vite bundle using `localStorage` + the public Rick & Morty API (zero backend hosting required).

---

## Architecture

```text
rick-and-morty/
├── shared/               # Isomorphic Shared Kernel (@rick-and-morty/shared)
│                         # Pure TS domain rules, types, constants & adapter Ports
├── backend/              # Layered Express API (routes → controllers → services → repositories)
│                         # PostgreSQL 16 (Docker) + Drizzle ORM + OpenAPI 3.1
├── frontend/             # React 18 + Vite 7 + Redux Toolkit + Motion
│                         # Dual adapters (HTTP API vs Local/Static)
└── docker-compose.yml    # Local PostgreSQL 16 service
```

### Documentation
- **Game Rules & Balance**: [English](shared/GAME_RULES.md) · [Español](shared/GAME_RULES.ES.md)
- **Shared Kernel**: [shared/README.md](shared/README.md) · [Español](shared/README.ES.md)
- **Backend API & OpenAPI 3.1**: [backend/README.md](backend/README.md) · [openapi.yaml](backend/openapi.yaml) · [Open in Swagger Editor](https://editor.swagger.io/?url=https://raw.githubusercontent.com/NazarenoCarlesso/rick-and-morty/main/backend/openapi.yaml)

---

## Getting Started

### Prerequisites
- **Node.js >= 20** (npm workspaces)
- **Docker Desktop** *(only required for Fullstack Mode with PostgreSQL)*

### 1. Install dependencies (from repository root)

```bash
npm install
npm run build:shared
```

---

### Option A — Static Mode (Frontend only, no Docker/DB needed)

1. Copy `frontend/.env.example` to `frontend/.env`:
   ```env
   VITE_DATA_SOURCE=static
   VITE_RICK_AND_MORTY_API_URL=https://rickandmortyapi.com
   ```
2. Start the frontend dev server:
   ```bash
   npm run dev -w frontend
   ```

---

### Option B — Fullstack Mode (Docker + PostgreSQL + Express + Frontend)

1. Start PostgreSQL 16 with Docker Compose:
   ```bash
   docker compose up -d --wait
   ```
2. Copy `backend/.env.example` to `backend/.env`:
   ```env
   PORT=3000
   RICK_AND_MORTY_API_URL=https://rickandmortyapi.com
   CORS_ORIGIN=http://localhost:5173
   DATABASE_URL=postgresql://rick:morty@localhost:5432/rick_and_morty
   ```
3. Push the Drizzle schema to PostgreSQL:
   ```bash
   npm run db:push -w backend
   ```
4. Copy `frontend/.env.example` to `frontend/.env` and set API mode:
   ```env
   VITE_DATA_SOURCE=api
   VITE_API_BASE_URL=http://localhost:3000
   ```
5. Start backend and frontend in separate terminals:
   ```bash
   npm run dev -w backend
   npm run dev -w frontend
   ```

---

## Useful Scripts

```bash
npm run typecheck                  # Typecheck shared, backend, and frontend
npm run test:shared                # Run shared domain unit tests
npm run test:coverage -w shared    # Shared unit test coverage report
npm run test:backend               # Run backend integration tests (requires Postgres)
npm run test:frontend              # Run frontend Vitest suite
npm run lint:frontend              # Run ESLint on frontend
npm run build:frontend             # Build static production bundle in frontend/dist/
npm run db:studio -w backend       # Open Drizzle Studio for PostgreSQL
```

---

## Made by

#### Nazareno Carlesso
Fullstack Web Developer focused on TypeScript, React, Node.js, and clean architecture.

---

## Screenshots

![signin](screenshots/signin.png)
![home](screenshots/home.png)
![deck](screenshots/deck.png)
![favorites](screenshots/favorites.png)
![about](screenshots/about.png)
![detail](screenshots/detail.png)
![responsive](screenshots/responsive.png)

### Thanks for visiting
Would be nice if you leave a star!
