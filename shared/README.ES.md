# `@rick-and-morty/shared`

**Shared Kernel** isomórfico para el monorepo del Juego de Cartas del Multiverso de Rick & Morty.
Contiene lógica pura de dominio en TypeScript, tipos, constantes y Ports de adapters compartidos entre `backend/` (API Express) y `frontend/` (adapters estático y HTTP de React + Vite) sin dependencias externas de runtime.

## Dominios

| Dominio | Responsabilidad |
| :--- | :--- |
| `characters/` | Tipos de personajes de Rick & Morty, validación de IDs y mappers (`CharactersAdapter`) |
| `favorites/` | Normalización, deduplicación, filtrado y ordenamiento de favoritos (`FavoritesAdapter`) |
| `cards/` | Derivación determinística `Character → GameCard` de rareza, poder, costo y rasgos |
| `decks/` | Validación de mazos de 8 cartas, chequeo de posesión, sinergias y mazos preset |
| `battle/` | Motor de combate de 20 HP / 8 turnos, rotación de dimensiones e IA rival (`BattleAdapter`) |
| `progression/` | Perfil del jugador, economía de Portal Fluid, sobres de 5 cartas y recompensas (`ProgressionAdapter`) |

## Reglas del Juego y Balance

- Español: [GAME_RULES.ES.md](./GAME_RULES.ES.md)
- English: [GAME_RULES.md](./GAME_RULES.md)

## Scripts

```bash
npm run build -w shared      # Compila TypeScript en dist/ con declaraciones .d.ts
npm run typecheck -w shared  # Ejecuta tsc --noEmit
npm test -w shared           # Compila y ejecuta todos los tests unitarios
```
