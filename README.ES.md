![Rick and Morty Banner](docs/banner.png)

# Rick & Morty — Juego de Cartas del Multiverso

Monorepo full-stack en **TypeScript** que convierte a los **826 personajes** del universo de Rick & Morty en un juego de cartas táctico con estadísticas deterministas, sinergias de mazo de 8 cartas, batallas de 20 HP en dimensiones rotativas, duelos PvP asíncronos desde el Ranking y progresión con Sobres del Portal — ejecutándose sobre **3 backends intercambiables** (`static`, `firebase` y `api`).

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

> **Accesos rápidos**
> - **Demo Web (Vercel):** https://rick-and-morty-mauve-psi.vercel.app/
> - **Demo Web (Netlify):** https://nazarenocarlesso-rick-and-morty.netlify.app/
> - **Demo Web (GitHub Pages):** https://nazarenocarlesso.github.io/rick-and-morty/
> - **Contrato OpenAPI 3.1:** [Abrir en Swagger Editor](https://editor.swagger.io/?url=https://raw.githubusercontent.com/NazarenoCarlesso/rick-and-morty/main/backend/openapi.yaml)
> - **Idioma:** [English](README.md) · **Español**

## Vista previa

| Inicio y Búsqueda de Personajes | Arena de Batalla del Multiverso | Arquitecto de Mazo (Drag & Drop) |
| :---: | :---: | :---: |
| ![Inicio](screenshots/home.png) | ![Arena de Batalla](screenshots/battle.png) | ![Arquitecto de Mazo](screenshots/deck.png) |

| Sobres del Portal | Ranking del Multiverso | Interfaz Mobile Responsive |
| :---: | :---: | :---: |
| ![Sobres del Portal](screenshots/packs.png) | ![Ranking](screenshots/leaderboard.png) | ![Responsive](screenshots/responsive.png) |

<details>
<summary><strong>Ver más capturas</strong> (Inicio de Sesión, Rivales, Victoria, Bóveda de Favoritos, Ficha de Personaje, Acerca de)</summary>

| Inicio de Sesión (Email + Google + Invitado) | Selección de Rival | Victoria y Recompensas |
| :---: | :---: | :---: |
| ![Sign In](screenshots/signin.png) | ![Lobby de Rivales](screenshots/rival.png) | ![Modal de Victoria](screenshots/victory.png) |

| Bóveda de Favoritos | Ficha de Combate del Personaje | Acerca de e Inspector de Stack |
| :---: | :---: | :---: |
| ![Favoritos](screenshots/favorites.png) | ![Detalle](screenshots/detail.png) | ![Acerca de](screenshots/about.png) |

</details>

---

## Características principales

- **Catálogo determinista de 826 cartas:** calcula rareza, costo de energía, poder base y rasgo táctico (`Steady`, `Last Breath`, `Chaos`) directamente a partir de los atributos canónicos de la API de Rick & Morty, sin mantener tablas estáticas de cartas.
- **Arquitecto de Mazo con Drag & Drop y guardia de cambios:** armá un escuadrón de 8 cartas dentro de un presupuesto de 20 de Energía, intercambiá cartas en el lugar mediante HTML5 Drag & Drop con animaciones fluidas (`Motion`), usá **Auto-Optimizar** en un clic y contá con un modal de protección al salir con cambios sin guardar (`Quedarme` / `Descartar y salir` / `Guardar y salir`) más `beforeunload`.
- **Arena de Batalla y PvP asíncrono:** combates de 20 HP y 8 turnos a través de 4 dimensiones rotativas (cambian cada 2 turnos) con sinergias de especie y origen. Enfrentá escuadrones de IA o **desafiá el mazo guardado de cualquier jugador directamente desde el Ranking**.
- **Sobres del Portal y economía:** ganá *Portal Fluid* (`PF`) por victorias y rachas (`3+` triunfos consecutivos), abrí sobres de 5 cartas (`100 PF`) con 1 personaje destacado garantizado y recibí reembolso automático de `+8 PF` por cada carta duplicada.
- **Tres backends de persistencia intercambiables:** la misma interfaz y motor de reglas corren en **Modo Estático** (`localStorage`), **Modo Firebase** (Auth con Email/Google + Firestore con fallback automático) o **Modo API Fullstack** (Express + cookies `HttpOnly` con `scrypt`/HS256 + Drizzle ORM + PostgreSQL 16).
- **Localización EN / ES sin dependencias y diseño 100% responsive:** diccionario bilingüe tipado (`en.ts` / `es.ts`) persistido en `localStorage`, NavBar equilibrado con drawer en mobile y vistas optimizadas hasta `360px` y dispositivos iOS.

---

## Arquitectura y decisiones técnicas

El repositorio implementa una arquitectura estricta de **Shared Kernel + Ports & Adapters**. Todas las reglas de dominio, tipos, validaciones y cálculos de combate viven en `@rick-and-morty/shared` y son reutilizados de forma idéntica por el backend Express y el frontend React.

```mermaid
flowchart LR
  subgraph Shared["Shared Kernel (@rick-and-morty/shared)"]
    RULES["Reglas de Dominio en TS Puro\nCartas · Mazos · Batalla · Progresión · Búsqueda"]:::shared
    PORTS["Interfaces de Puertos (Ports)\nCharacters · Favorites · Progression · Battle · Auth · Leaderboard"]:::shared
  end

  subgraph Frontend["Frontend (React 18 · Redux Toolkit · Vite 7 · Motion)"]
    UI["Páginas · DnD Deck Builder\nArena · i18n (EN/ES)"]:::fe
    STORE["Redux Slices & Hooks"]:::fe
    FACTORY["Fábrica de Adaptadores\n(VITE_DATA_SOURCE)"]:::fe
    UI --> STORE --> FACTORY
  end

  subgraph Modes["Adaptadores Intercambiables"]
    STATIC["Adaptador Estático\nlocalStorage + API Pública"]:::static
    FB["Adaptador Firebase\nFirebase Auth + Firestore"]:::firebase
    HTTP["Adaptador HTTP API\nCredentials: include"]:::api
  end

  subgraph Backend["Backend (Express 4 · Drizzle ORM · PostgreSQL 16)"]
    API["API REST por Capas\nRutas → Controladores → Servicios → Repositorios"]:::be
    AUTH["Auth y Seguridad\nscrypt · HS256 HttpOnly · Rate Limit"]:::be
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

### Decisiones de diseño clave

- **¿Por qué un Shared Domain Kernel isomórfico (`@rick-and-morty/shared`)?**  
  Centralizar la derivación de cartas, validación de mazos de 8 cartas, resolución de turnos y economía de progresión en un paquete TypeScript sin dependencias garantiza **cero divergencia de reglas** entre los modos cliente (`static`/`firebase`) y el backend autoritativo (`api`).
- **¿Por qué Ports & Adapters con 3 backends?**  
  Desacoplar React y Redux de la capa de persistencia mediante interfaces tipadas permite desplegar demos interactivas sin costo de servidor en Vercel, Netlify y GitHub Pages (`firebase` con fallback automático a `static` si faltan variables), manteniendo al mismo tiempo un backend relacional listo para producción con PostgreSQL 16.
- **¿Por qué derivación determinista en lugar de persistir 826 cartas?**  
  La rareza, costo de energía, poder base y rasgo de cada personaje se derivan de forma determinista a partir de sus episodios y estado canónico. Cualquier personaje consultado en vivo a la API de Rick & Morty se convierte al instante en una carta jugable y balanceada.
- **Autenticación propia enfocada en seguridad:**  
  En modo `api`, la autenticación utiliza `crypto.scrypt` asíncrono nativo de Node con salts aleatorios y comparación en tiempo constante, cookies `HttpOnly` firmadas con HS256 (`SameSite=Lax`), listas explícitas de `CORS_ORIGIN`, `express-rate-limit` en rutas de auth y API, y validación lineal de email (`MAX_EMAIL_LENGTH = 254`) protegida contra ReDoS.

---

## Stack tecnológico

| Capa | Tecnologías |
| --- | --- |
| **Dominio Compartido** | TypeScript 5.8 (strict), runner nativo de Node (`tsx --test`) |
| **Frontend & UI** | React 18, React Router v7, Redux Toolkit, Vite 7, Motion (`LazyMotion strict`), CSS Modules, i18n tipado sin dependencias (`EN`/`ES`) |
| **Backend & Auth** | Node.js 22, Express 4, `crypto.scrypt`, cookies `HttpOnly` HS256, `express-rate-limit`, OpenAPI 3.1 |
| **Persistencia & Cloud** | Drizzle ORM, PostgreSQL 16 (Docker Compose), Firebase Auth (Email + Google) y Cloud Firestore, `localStorage` |
| **Testing & Calidad** | Vitest 5, Testing Library, `jsdom`, Supertest (PostgreSQL real), ESLint, GitHub CodeQL |
| **CI/CD & Deploys** | GitHub Actions (`CI`, `Deploy to GitHub Pages`), Vercel, Netlify |

---

## Especificaciones del juego y balance

Las fórmulas, sinergias y tabla completa de dimensiones están detalladas en [shared/GAME_RULES.ES.md](shared/GAME_RULES.ES.md) ([English](shared/GAME_RULES.md)).

| Parámetro | Valor | Propósito |
| --- | --- | --- |
| **Tamaño del Escuadrón** | `8` cartas únicas | Equilibra profundidad de sinergias con partidas de 8 turnos |
| **Presupuesto de Energía** | `20` de Energía máx. (`1–4` por carta) | Evita apilar solo Legendarias; premia counters de bajo costo |
| **Vida y Duración** | `20 HP` por lado · `8` turnos máx. | Duelos tácticos ágiles decididos por KO o ventaja de HP |
| **Rotación de Dimensiones** | Cada `2` turnos (`4` dimensiones/partida) | Cambia los counters óptimos a mitad del duelo |
| **Rasgos Tácticos** | `Steady (+1)` · `Last Breath (+2 sig.)` · `Chaos (+0..3)` | Asignados determinísticamente según el estado del personaje |
| **Economía de Sobres** | `100 PF` → `5` cartas (`1` destacada garantizada) | Los duplicados reembolsan automáticamente `+8 PF` |
| **Recompensas de Batalla** | `+30 PF` por victoria (`+10/+20/+30 PF` en rachas `3+`) | Incentiva mantener rachas y desafiar jugadores en el Ranking |

---

## Calidad, testing y CI/CD

El monorepo cuenta con **174 tests automatizados en 53 suites**, chequeo estricto de TypeScript en los 3 workspaces, ESLint y pipelines automáticos en cada push y Pull Request:

- **Dominio Compartido (`44` tests en 8 suites · `96,0 %` cobertura de ramas):** tests unitarios de derivación de cartas, validación de mazos, auto-optimizador, sinergias, motor de batalla (dimensiones, rasgos, KO, empate, rendición, IA), progresión, búsqueda, favoritos y ranking.
- **Integración Backend (`28` tests en 5 suites):** pruebas HTTP end-to-end con Supertest contra un contenedor real de **PostgreSQL 16**, cubriendo auth (`/api/auth/*`), leaderboard (`/api/leaderboard`), personajes y búsqueda, favoritos, progresión y batallas.
- **Frontend (`102` tests en 40 suites Vitest):** pruebas de páginas, componentes, hooks, slices Redux, adaptadores, localización EN/ES, intercambio por Drag & Drop y modal de cambios sin guardar.
- **Workflows en `.github/workflows/`:**
  - [ci.yml](.github/workflows/ci.yml): 3 jobs en paralelo en Node 22 — **Shared & Typecheck**, **Backend (PostgreSQL 16 + `db:push` + tests de integración + build)** y **Frontend (Vitest + ESLint + build de producción)**.
  - [deploy-pages.yml](.github/workflows/deploy-pages.yml): compila el bundle estático en modo Firebase, agrega el fallback SPA `404.html` y despliega automáticamente en GitHub Pages en cada push a `main`.

### Comandos de verificación

```bash
npm run typecheck                  # Compila shared y valida tipos en shared, backend y frontend
npm run test:shared                # Tests unitarios del dominio compartido
npm run test:coverage -w shared    # Reporte de cobertura de shared
npm run test:backend               # Tests de integración del backend (requiere PostgreSQL)
npm run test:frontend              # Suite completa Vitest del frontend
npm run lint:frontend              # ESLint en el frontend
npm run build:frontend             # Bundle de producción en frontend/dist/
npm run db:studio -w backend       # Abrir Drizzle Studio para PostgreSQL
```

---

## Instalación y ejecución local

### Requisitos previos

- **Node.js >= 20** (se recomienda Node 22 LTS) con npm workspaces
- **Docker Desktop** *(solo necesario para la Opción C — Modo Fullstack con PostgreSQL)*

### 1. Instalar dependencias

```bash
npm install
npm run build:shared
```

### Opción A — Modo Estático (solo Frontend, cero configuración)

```bash
cp frontend/.env.example frontend/.env
# Verificá que VITE_DATA_SOURCE=static en frontend/.env
npm run dev -w frontend
```

### Opción B — Modo Firebase (Auth Email/Google + Firestore)

1. Creá un proyecto en Firebase con **Authentication** (proveedores Email/Password y Google) y **Cloud Firestore**.
2. Copiá `frontend/.env.example` a `frontend/.env`, configurá `VITE_DATA_SOURCE=firebase` y completá tus claves `VITE_FIREBASE_*`. *(Si falta alguna clave, la app cae de forma segura a modo `static`.)*
3. Iniciá el frontend:
   ```bash
   npm run dev -w frontend
   ```

### Opción C — Modo Fullstack (Docker + PostgreSQL 16 + Express + Frontend)

```bash
# 1. Levantar PostgreSQL 16
docker compose up -d --wait

# 2. Configurar variables de entorno
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
# Configurar VITE_DATA_SOURCE=api y VITE_API_BASE_URL=http://localhost:3000 en frontend/.env

# 3. Aplicar esquema Drizzle y (opcional) cargar jugadores de ejemplo en el Ranking
npm run db:push -w backend
npm run db:seed -w backend

# 4. Iniciar backend y frontend en terminales separadas
npm run dev -w backend
npm run dev -w frontend
```

### Variables de entorno

#### Frontend ([frontend/.env.example](frontend/.env.example))

| Variable | Valores | Efecto |
| --- | --- | --- |
| `VITE_DATA_SOURCE` | `static` *(default)* · `firebase` · `api` | Selecciona el adaptador de datos y autenticación activo |
| `VITE_API_BASE_URL` | ej. `http://localhost:3000` | URL base del backend Express (usado cuando `VITE_DATA_SOURCE=api`) |
| `VITE_RICK_AND_MORTY_API_URL` | `https://rickandmortyapi.com` | API pública de personajes (usada en modos `static` y `firebase`) |
| `VITE_FIREBASE_API_KEY` *(+ `AUTH_DOMAIN`, `PROJECT_ID`, `APP_ID`)* | Config de Firebase Web App | Habilita Firebase Auth y Firestore en modo `firebase` |
| `VITE_BASE_PATH` | `/` *(default)* o `/rick-and-morty/` | Ajusta el `base` de Vite para despliegues en subruta (GitHub Pages) |
| `VITE_APP_ENV` | `dev` / `prd` *(default)* | Muestra un badge discreto de versión en `dev`; oculto en `prd` |

#### Backend ([backend/.env.example](backend/.env.example))

| Variable | Valor por defecto / Ejemplo | Efecto |
| --- | --- | --- |
| `PORT` | `3000` | Puerto donde escucha el servidor Express |
| `DATABASE_URL` | `postgresql://rick:morty@localhost:5432/rick_and_morty` | Cadena de conexión a PostgreSQL 16 (coincide con `docker-compose.yml`) |
| `AUTH_SECRET` | `dev-portal-secret-change-in-production` | Clave secreta para firmar cookies `HttpOnly` HS256 |
| `CORS_ORIGIN` | `http://localhost:5173` | Lista de orígenes permitidos separados por coma |
| `RICK_AND_MORTY_API_URL` | `https://rickandmortyapi.com` | API upstream usada por el proxy y caché de búsqueda |

---

## Documentación adicional y estructura del proyecto

- **Reglas del Juego y Balance:** [shared/GAME_RULES.ES.md](shared/GAME_RULES.ES.md) · [English](shared/GAME_RULES.md)
- **Núcleo de Dominio Compartido:** [shared/README.ES.md](shared/README.ES.md) · [English](shared/README.md)
- **Backend API y Diagramas ER:** [backend/README.ES.md](backend/README.ES.md) · [English](backend/README.md) · [openapi.yaml](backend/openapi.yaml)

```text
rick-and-morty/
├── .github/
│   └── workflows/
│       ├── ci.yml                  # Jobs CI de Shared, Backend (PostgreSQL) y Frontend
│       └── deploy-pages.yml        # Deploy automático a GitHub Pages (modo Firebase)
├── shared/                         # @rick-and-morty/shared — Núcleo de Dominio Isomórfico
│   ├── src/
│   │   ├── battle/                 # Estado de partida, dimensiones, combate, IA y recompensas
│   │   ├── cards/                  # Derivación determinista de rareza, costo, poder y rasgos
│   │   ├── characters/             # Esquemas, validaciones y parser de búsqueda
│   │   ├── decks/                  # Validación de 8 cartas, sinergias, presets y auto-optimizador
│   │   ├── favorites/              # Normalización, filtros y ordenamiento
│   │   ├── leaderboard/            # Cálculo de win rate y validadores de orden/límite
│   │   ├── ports/                  # Interfaces de puertos (Ports & Adapters)
│   │   └── progression/            # Perfiles, economía de Portal Fluid y apertura de sobres
│   └── test/                       # 8 suites unitarias (44 tests)
├── backend/                        # API REST Express 4 en capas
│   ├── src/
│   │   ├── config/                 # Validación de entorno y orígenes CORS
│   │   ├── controllers/            # Manejadores HTTP
│   │   ├── db/                     # Esquema Drizzle, pool de conexión y script seed
│   │   ├── middleware/             # Auth (scrypt/HttpOnly), rate limit y errores
│   │   ├── repositories/           # Repositorios relacionales PostgreSQL
│   │   ├── routes/                 # /api/auth, /api/characters, /api/favorites, /api/progression, /api/battle, /api/leaderboard
│   │   └── services/               # Lógica de negocio y caché de búsqueda upstream
│   └── openapi.yaml                # Contrato OpenAPI 3.1 legible por máquina
├── frontend/                       # SPA React 18 + Vite 7 + Redux Toolkit + Motion
│   └── src/
│       ├── adapters/               # Adaptadores intercambiables static, firebase y http
│       ├── components/             # NavBar (responsive + drawer), GameCard, PortalCarousel, ErrorBoundary
│       ├── hooks/                  # useDeckBuilder, useCharacterSearch, useCharacterDetail, useFavoritesVault
│       ├── i18n/                   # Localización tipada EN/ES sin dependencias
│       ├── pages/                  # Home, Battle, Deck, Packs, Leaderboard, Favorites, Detail, About, SignIn, NotFound
│       ├── redux/                  # Store tipado y slices asíncronos (auth, progression, battle, favorites)
│       ├── styles/                 # Hojas de estilo responsive y CSS Modules
│       └── test/                   # 40 suites Vitest (102 tests)
├── docs/                           # Banner del repositorio
├── screenshots/                    # Capturas de escritorio y mobile
├── docker-compose.yml              # Servicio local de PostgreSQL 16
├── netlify.toml                    # Configuración de build y SPA redirects en Netlify
├── vercel.json                     # Configuración de build y rewrites en Vercel
├── LICENSE                         # Licencia MIT
└── package.json                    # Scripts raíz de npm workspaces
```

---

## Licencia y reconocimientos

Distribuido bajo la **[Licencia MIT](./LICENSE)**.

Los datos e imágenes de los personajes provienen de [The Rick and Morty API](https://rickandmortyapi.com/). Todos los personajes y marcas de *Rick and Morty* pertenecen a Adult Swim / Warner Bros. Discovery. Proyecto educativo y de portfolio sin fines comerciales desarrollado por **Nazareno Carlesso**.
