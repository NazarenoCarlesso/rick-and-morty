# `@rick-and-morty/shared`

Isomorphic **Shared Kernel** for the Rick & Morty Multiverse Card Game monorepo.
Contains pure TypeScript domain logic, types, constants, and adapter Ports shared by both `backend/` (Express API) and `frontend/` (React + Vite static/API adapters) with zero external runtime dependencies.

## Domains

| Domain | Responsibility |
| :--- | :--- |
| `characters/` | Rick & Morty character types, ID validation, and mappers (`CharactersAdapter`) |
| `favorites/` | Favorite normalization, deduplication, filtering, and sorting (`FavoritesAdapter`) |
| `cards/` | Deterministic `Character → GameCard` stat, rarity, cost, and trait derivation |
| `decks/` | 8-card deck validation, ownership checks, synergies, and preset decks |
| `battle/` | 20 HP / 8-turn battle engine, dimension rotation, AI opponent (`BattleAdapter`) |
| `progression/` | Player profile, Portal Fluid economy, 5-card Portal Packs, rewards (`ProgressionAdapter`) |

## Game Rules & Balance

- English: [GAME_RULES.md](./GAME_RULES.md)
- Español: [GAME_RULES.ES.md](./GAME_RULES.ES.md)

## Scripts

```bash
npm run build -w shared      # Compile TypeScript to dist/ with .d.ts declarations
npm run typecheck -w shared  # Run tsc --noEmit
npm test -w shared           # Build and run all unit tests
```
