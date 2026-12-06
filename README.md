![Rick and Morty Banner](docs/banner.png)

# Rick & Morty — Multiverse Card Game

A full-stack **TypeScript** monorepo that transforms all **826 characters** from the Rick & Morty universe into a tactical card battler with deterministic combat stats, 8-card squad synergies, 20 HP dimension clashes, async PvP leaderboard duels, and Portal Booster Pack progression — running seamlessly across **3 interchangeable backends** (`static`, `firebase`, and `api`).

[![CI](https://github.com/NazarenoCarlesso/rick-and-morty/actions/workflows/ci.yml/badge.svg)](https://github.com/NazarenoCarlesso/rick-and-morty/actions/workflows/ci.yml)
[![Netlify Status](https://api.netlify.com/api/v1/badges/709b8e18-30dc-434d-bcdf-c277222fbd34/deploy-status)](https://app.netlify.com/sites/nazarenocarlesso-rick-and-morty/deploys)
[![License: MIT](https://img.shields.io/github/license/NazarenoCarlesso/rick-and-morty?label=License)](./LICENSE)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-18-20232A?logo=react&logoColor=61DAFB)
![Redux Toolkit](https://img.shields.io/badge/Redux_Toolkit-2-764ABC?logo=redux&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)
![Drizzle ORM](https://img.shields.io/badge/Drizzle_ORM-0.41-000000?logo=drizzle&logoColor=C5F74F)
![Firebase](https://img.shields.io/badge/Firebase-Auth_%26_Firestore-FFCA28?logo=firebase&logoColor=black)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-5-6E9F18?logo=vitest&logoColor=white)

> **Quick Links**
> - **Live Demo (Vercel):** https://rick-and-morty-mauve-psi.vercel.app/
> - **Live Demo (Netlify):** https://nazarenocarlesso-rick-and-morty.netlify.app/
> - **Live Demo (GitHub Pages):** https://nazarenocarlesso.github.io/rick-and-morty/
> - **OpenAPI 3.1 Contract:** [Open in Swagger Editor](https://editor.swagger.io/?url=https://raw.githubusercontent.com/NazarenoCarlesso/rick-and-morty/main/backend/openapi.yaml)
> - **Language:** **English** · [Español](README.ES.md)

## Preview

| Home & Character Search | Multiverse Battle Arena | Deck Architect (Drag & Drop) |
| :---: | :---: | :---: |
| ![Home](screenshots/home.png) | ![Battle Arena](screenshots/battle.png) | ![Deck Architect](screenshots/deck.png) |

| Portal Booster Packs | Multiverse Leaderboard | Mobile Responsive UI |
| :---: | :---: | :---: |
| ![Portal Packs](screenshots/packs.png) | ![Leaderboard](screenshots/leaderboard.png) | ![Responsive](screenshots/responsive.png) |

<details>
<summary><strong>More screenshots</strong> (Sign In, Rivals, Victory, Favorites Vault, Character Dossier, About)</summary>

| Sign In (Email + Google + Guest) | Choose Your Rival | Match Victory & Rewards |
| :---: | :---: | :---: |
| ![Sign In](screenshots/signin.png) | ![Rival Lobby](screenshots/rival.png) | ![Victory Modal](screenshots/victory.png) |

| Favorites Vault | Character Combat Dossier | About & Stack Inspector |
| :---: | :---: | :---: |
| ![Favorites](screenshots/favorites.png) | ![Detail](screenshots/detail.png) | ![About](screenshots/about.png) |

</details>

---

## Key Features

- **Deterministic 826-card catalog:** derives rarity tier, energy cost, base power, and tactical trait (`Steady`, `Last Breath`, `Chaos`) directly from canonical Rick & Morty API attributes without maintaining a static card spreadsheet.
- **Deck Architect with Drag & Drop + Navigation Guard:** build an 8-card squad within a 20 Energy budget, swap cards in place via HTML5 Drag & Drop with smooth `Motion` layout animations, run the one-click **Auto-Optimize** solver, and rely on an unsaved-changes guard modal (`Stay` / `Discard & Leave` / `Save & Leave`) plus `beforeunload` protection.
- **Multiverse Battle Arena & Async PvP:** 20 HP, 8-turn clashes across 4 rotating dimensions (switching every 2 turns) with species & origin synergies. Duel preset AI squads or **challenge any player's saved 8-card deck directly from the Leaderboard**.
- **Portal Booster Packs & Economy:** earn Portal Fluid (`PF`) from victories and win streaks (`3+` consecutive wins), open 5-card packs (`100 PF`) with 1 guaranteed featured character, and receive automatic `+8 PF` duplicate refunds.
- **Three interchangeable persistence backends:** run the exact same UI and domain rules in **Static Mode** (`localStorage`), **Firebase Mode** (Email/Password & Google Auth + Firestore with automatic fallback), or **Fullstack API Mode** (Express + `scrypt`/HS256 `HttpOnly` cookies + Drizzle ORM + PostgreSQL 16).
- **Zero-dependency EN / ES Localization & 100% Responsive UI:** typed bilingual dictionary (`en.ts` / `es.ts`) with `localStorage` persistence, a balanced responsive NavBar with mobile drawer, and touch-friendly layouts tested down to `360px` and iOS devices.

---

## Architecture & Technical Decisions

The repository implements a strict **Shared Kernel + Ports & Adapters** architecture. All domain rules, types, validation, and combat math live in `@rick-and-morty/shared` and are consumed identically by both the Express backend and the React frontend.

```mermaid
flowchart LR
  subgraph Shared["Shared Kernel (@rick-and-morty/shared)"]
    RULES["Pure TS Domain Rules\nCards · Decks · Battle · Progression · Search"]:::shared
    PORTS["Adapter Port Interfaces\nCharacters · Favorites · Progression · Battle · Auth · Leaderboard"]:::shared
  end

  subgraph Frontend["Frontend (React 18 · Redux Toolkit · Vite 7 · Motion)"]
    UI["Pages, DnD Deck Builder\nBattle Arena · i18n (EN/ES)"]:::fe
    STORE["Redux Slices & Hooks"]:::fe
    FACTORY["Adapter Factory\n(VITE_DATA_SOURCE)"]:::fe
    UI --> STORE --> FACTORY
  end

  subgraph Modes["Interchangeable Data Adapters"]
    STATIC["Static Adapter\nlocalStorage + Public API"]:::static
    FB["Firebase Adapter\nFirebase Auth + Firestore"]:::firebase
    HTTP["HTTP API Adapter\nCredentials: include"]:::api
  end

  subgraph Backend["Backend (Express 4 · Drizzle ORM · PostgreSQL 16)"]
    API["Layered REST API\nRoutes → Controllers → Services → Repos"]:::be
    AUTH["Auth & Security\nscrypt · HS256 HttpOnly · Rate Limit"]:::be
    DB[("PostgreSQL 16\nusers · profiles · favorites · matches")]:::db
    API --> AUTH --> DB
  end

  RULES -.-> Frontend
  RULES -.-> Backend
  PORTS -.-> FACTORY
  FACTORY --> STATIC
  FACTORY --> FB
  FACTORY --> HTTP
  HTTP --> API

  classDef shared fill:#102a1d,stroke:#39ff88,stroke-width:1.5px,color:#d9ffe8
  classDef fe fill:#172038,stroke:#60a5fa,stroke-width:1.5px,color:#dbeafe
  classDef static fill:#0c2430,stroke:#06b6d4,stroke-width:1.5px,color:#cffafe
  classDef firebase fill:#2e2108,stroke:#f59e0b,stroke-width:1.5px,color:#fef3c7
  classDef api fill:#26163b,stroke:#a855f7,stroke-width:1.5px,color:#f3e8ff
  classDef be fill:#2b1b12,stroke:#f97316,stroke-width:1.5px,color:#ffedd5
  classDef db fill:#1e1b4b,stroke:#818cf8,stroke-width:1.5px,color:#e0e7ff

  style Shared fill:#091a12,stroke:#39ff88,stroke-width:1px,color:#7dff9f
  style Frontend fill:#101729,stroke:#60a5fa,stroke-width:1px,color:#bfdbfe
  style Modes fill:#14141f,stroke:#94a3b8,stroke-width:1px,color:#cbd5e1
  style Backend fill:#1c1410,stroke:#f97316,stroke-width:1px,color:#fdba74
```

### Key Design Decisions

- **Why an isomorphic Shared Domain Kernel (`@rick-and-morty/shared`)?**  
  Centralizing card stat derivation, 8-card deck validation, battle resolution, and progression economics in a zero-dependency TypeScript package guarantees **zero rule drift** between client-side static/Firebase modes and server-authoritative Express mode.
- **Why Ports & Adapters with 3 backends?**  
  Decoupling React & Redux from persistence through typed port interfaces allows deploying zero-cost interactive demos on Vercel, Netlify, and GitHub Pages (`firebase` with automatic fallback to `static` when Firebase env vars are absent), while preserving a production-grade PostgreSQL backend for local/containerized fullstack execution.
- **Why deterministic card derivation instead of storing 826 cards?**  
  Every character's rarity, energy cost, base power, and trait is computed deterministically from its episode appearances and canonical status. Any character fetched on demand from the Rick & Morty API immediately becomes a playable, balanced card.
- **Security-first self-hosted authentication:**  
  In `api` mode, authentication uses Node's built-in async `crypto.scrypt` with random salts and timing-safe comparison, HS256-signed `HttpOnly` session cookies (`SameSite=Lax`), explicit `CORS_ORIGIN` allowlists, `express-rate-limit` on auth and API routes, and linear-time email validation (`MAX_EMAIL_LENGTH = 254`) hardened against ReDoS.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Shared Domain** | TypeScript 5.8 (strict), Node native test runner (`tsx --test`) |
| **Frontend & UI** | React 18, React Router v7, Redux Toolkit, Vite 7, Motion (`LazyMotion strict`), CSS Modules, custom zero-dep i18n (`EN`/`ES`) |
| **Backend & Auth** | Node.js 22, Express 4, `crypto.scrypt`, HS256 `HttpOnly` cookies, `express-rate-limit`, OpenAPI 3.1 |
| **Persistence & Cloud** | Drizzle ORM, PostgreSQL 16 (Docker Compose), Firebase Auth (Email + Google) & Cloud Firestore, `localStorage` |
| **Testing & Quality** | Vitest 5, Testing Library, `jsdom`, Supertest (real PostgreSQL), ESLint, GitHub CodeQL |
| **CI/CD & Deploys** | GitHub Actions (`CI`, `Deploy to GitHub Pages`), Vercel, Netlify |

---

## Game Specifications & Balance

Full mechanics, formulas, and dimension tables are documented in [shared/GAME_RULES.md](shared/GAME_RULES.md) ([Español](shared/GAME_RULES.ES.md)).

| Parameter | Value | Purpose |
| --- | --- | --- |
| **Active Squad Size** | `8` unique cards | Balances synergy depth with 8-turn match length |
| **Deck Energy Budget** | `20` Energy max (`1–4` per card) | Prevents stacking only Legendaries; rewards low-cost counters |
| **Match Health & Turns** | `20 HP` each · `8` turns max | Fast tactical duels decided by KO or HP lead |
| **Dimension Rotation** | Every `2` turns (`4` dimensions/match) | Shifts optimal card counters mid-duel |
| **Tactical Traits** | `Steady (+1)` · `Last Breath (+2 next)` · `Chaos (+0..3)` | Deterministically mapped from character status |
| **Portal Pack Economy** | `100 PF` → `5` cards (`1` featured guaranteed) | Duplicates automatically refund `+8 PF` |
| **Match Rewards** | `+30 PF` win (`+10/+20/+30 PF` streak bonus at `3+` wins) | Encourages win streaks and async PvP leaderboard duels |

---

## Quality, Testing & CI/CD

The monorepo runs **174 automated tests across 53 suites**, strict TypeScript compilation across all workspaces, ESLint, and automated CI checks on every push and pull request:

- **Shared Domain (`44` tests in 8 suites · `96.0%` branch coverage):** unit tests for card derivation, deck validation, auto-optimizer, species/origin synergies, battle engine (dimensions, traits, KO, draw, surrender, AI), progression, character search helpers, favorites, and leaderboard math.
- **Backend Integration (`28` tests in 5 suites):** full HTTP integration tests running via Supertest against a live **PostgreSQL 16** container covering auth (`/api/auth/*`), leaderboard (`/api/leaderboard`), characters & search, favorites, progression, and battles.
- **Frontend (`102` tests in 40 Vitest suites):** component, hook, Redux slice, adapter, i18n, drag-and-drop deck swap, and unsaved-changes navigation guard tests.
- **GitHub Actions Workflows (`.github/workflows/`):**
  - [ci.yml](.github/workflows/ci.yml): 3 parallel jobs on Node 22 — **Shared & Typecheck**, **Backend (PostgreSQL 16 service + `db:push` + integration tests + build)**, and **Frontend (Vitest + ESLint + production build)**.
  - [deploy-pages.yml](.github/workflows/deploy-pages.yml): builds the static bundle with Firebase configuration, injects `404.html` SPA fallback, and publishes automatically to GitHub Pages on pushes to `main`.

### Verification Commands

```bash
npm run typecheck                  # Build shared & typecheck shared, backend, and frontend
npm run test:shared                # Run shared domain unit tests
npm run test:coverage -w shared    # Shared domain coverage report
npm run test:backend               # Run backend integration tests (requires PostgreSQL)
npm run test:frontend              # Run frontend Vitest suite
npm run lint:frontend              # Run ESLint on frontend
npm run build:frontend             # Production Vite bundle in frontend/dist/
npm run db:studio -w backend       # Open Drizzle Studio for PostgreSQL
```

---

## Getting Started

### Prerequisites

- **Node.js >= 20** (Node 22 LTS recommended) with npm workspaces
- **Docker Desktop** *(only required for Option C — Fullstack PostgreSQL mode)*

### 1. Install Dependencies

```bash
npm install
npm run build:shared
```

### Option A — Static Mode (Frontend only, zero setup)

```bash
cp frontend/.env.example frontend/.env
# Ensure VITE_DATA_SOURCE=static in frontend/.env
npm run dev -w frontend
```

### Option B — Firebase Mode (Email/Google Auth + Firestore)

1. Create a Firebase project with **Authentication** (Email/Password and Google providers) and **Cloud Firestore**.
2. Copy `frontend/.env.example` to `frontend/.env`, set `VITE_DATA_SOURCE=firebase`, and fill in your `VITE_FIREBASE_*` keys. *(If any key is missing, the app safely falls back to `static` mode.)*
3. Start the frontend:
   ```bash
   npm run dev -w frontend
   ```

### Option C — Fullstack Mode (Docker + PostgreSQL 16 + Express + Frontend)

```bash
# 1. Start PostgreSQL 16
docker compose up -d --wait

# 2. Configure environment files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
# Set VITE_DATA_SOURCE=api and VITE_API_BASE_URL=http://localhost:3000 in frontend/.env

# 3. Push Drizzle schema & optionally seed sample leaderboard players
npm run db:push -w backend
npm run db:seed -w backend

# 4. Run backend and frontend in separate terminals
npm run dev -w backend
npm run dev -w frontend
```

### Environment Variables

#### Frontend ([frontend/.env.example](frontend/.env.example))

| Variable | Values | Purpose |
| --- | --- | --- |
| `VITE_DATA_SOURCE` | `static` *(default)* · `firebase` · `api` | Selects the active data & auth adapter at runtime |
| `VITE_API_BASE_URL` | e.g. `http://localhost:3000` | Express backend URL (used when `VITE_DATA_SOURCE=api`) |
| `VITE_RICK_AND_MORTY_API_URL` | `https://rickandmortyapi.com` | Public character API (used in `static` and `firebase` modes) |
| `VITE_FIREBASE_API_KEY` *(+ `AUTH_DOMAIN`, `PROJECT_ID`, `APP_ID`)* | Firebase Web App config | Enables Firebase Auth & Firestore in `firebase` mode |
| `VITE_BASE_PATH` | `/` *(default)* or `/rick-and-morty/` | Sets Vite `base` path for subpath hosting (GitHub Pages) |
| `VITE_APP_ENV` | `dev` / `prd` *(default)* | Shows a subtle version badge in `dev`; hidden in `prd` |

#### Backend ([backend/.env.example](backend/.env.example))

| Variable | Default / Example | Purpose |
| --- | --- | --- |
| `PORT` | `3000` | Express server listen port |
| `DATABASE_URL` | `postgresql://rick:morty@localhost:5432/rick_and_morty` | PostgreSQL 16 connection string (matches `docker-compose.yml`) |
| `AUTH_SECRET` | `dev-portal-secret-change-in-production` | Secret key for signing HS256 `HttpOnly` session cookies |
| `CORS_ORIGIN` | `http://localhost:5173` | Comma-separated allowlist of frontend origins |
| `RICK_AND_MORTY_API_URL` | `https://rickandmortyapi.com` | Upstream public API used by the character proxy & search cache |

---

## Additional Documentation & Project Structure

- **Game Rules & Balance:** [shared/GAME_RULES.md](shared/GAME_RULES.md) · [Español](shared/GAME_RULES.ES.md)
- **Shared Domain Kernel:** [shared/README.md](shared/README.md) · [Español](shared/README.ES.md)
- **Backend API & ER Diagrams:** [backend/README.md](backend/README.md) · [Español](backend/README.ES.md) · [openapi.yaml](backend/openapi.yaml)

```text
rick-and-morty/
├── .github/
│   └── workflows/
│       ├── ci.yml                  # Shared, PostgreSQL Backend, and Frontend CI jobs
│       └── deploy-pages.yml        # Automated GitHub Pages deployment (Firebase mode)
├── shared/                         # @rick-and-morty/shared — Isomorphic Domain Kernel
│   ├── src/
│   │   ├── battle/                 # Match state, dimensions, combat math, AI & rewards
│   │   ├── cards/                  # Deterministic rarity, cost, power & trait derivation
│   │   ├── characters/             # Character schemas, validation & search query parser
│   │   ├── decks/                  # 8-card validation, synergies, presets & auto-optimizer
│   │   ├── favorites/              # Normalization, filtering & ordering rules
│   │   ├── leaderboard/            # Win-rate math & sort/limit validators
│   │   ├── ports/                  # Typed adapter interfaces (Ports & Adapters)
│   │   └── progression/            # Profiles, Portal Fluid economy & pack opening rules
│   └── test/                       # 8 unit test suites (44 tests)
├── backend/                        # Layered Express 4 REST API
│   ├── src/
│   │   ├── config/                 # Environment validation & CORS allowlist
│   │   ├── controllers/            # HTTP request handlers
│   │   ├── db/                     # Drizzle schema, connection pool & seed script
│   │   ├── middleware/             # Auth (scrypt/HttpOnly), rate limit & error handler
│   │   ├── repositories/           # PostgreSQL relational repositories
│   │   ├── routes/                 # /api/auth, /api/characters, /api/favorites, /api/progression, /api/battle, /api/leaderboard
│   │   └── services/               # Business orchestration & upstream API search cache
│   └── openapi.yaml                # Machine-readable OpenAPI 3.1 contract
├── frontend/                       # React 18 + Vite 7 + Redux Toolkit + Motion SPA
│   └── src/
│       ├── adapters/               # Interchangeable static, firebase, and http adapters
│       ├── components/             # NavBar (responsive + drawer), GameCard, PortalCarousel, ErrorBoundary
│       ├── hooks/                  # useDeckBuilder, useCharacterSearch, useCharacterDetail, useFavoritesVault
│       ├── i18n/                   # Zero-dependency typed EN/ES localization context
│       ├── pages/                  # Home, Battle, Deck, Packs, Leaderboard, Favorites, Detail, About, SignIn, NotFound
│       ├── redux/                  # Typed store & async slices (auth, progression, battle, favorites)
│       ├── styles/                 # Modular responsive stylesheets & CSS Modules
│       └── test/                   # 40 Vitest suites (102 tests)
├── docs/                           # Banner artwork
├── screenshots/                    # Desktop & mobile UI previews
├── docker-compose.yml              # Local PostgreSQL 16 service
├── netlify.toml                    # Netlify build & SPA redirect config
├── vercel.json                     # Vercel build & SPA rewrite config
├── LICENSE                         # MIT License
└── package.json                    # npm workspaces root scripts
```

---

## License & Acknowledgments

Distributed under the **[MIT License](./LICENSE)**.

Character data and artwork are provided by [The Rick and Morty API](https://rickandmortyapi.com/). All *Rick and Morty* characters and trademarks belong to Adult Swim / Warner Bros. Discovery. This is a non-commercial educational and portfolio project built by **Nazareno Carlesso**.
