# Juego de Cartas del Multiverso de Rick & Morty — Reglas y Especificación de Balance

Este documento es la fuente de verdad legible para las reglas del juego, tablas de balance, economía y flujo de dominios implementados en `@rick-and-morty/shared`.

---

## 1. Rareza, Costo y Poder Base de las Cartas (`shared/src/cards/`)

Cada personaje de la API de Rick & Morty (`1..826`) se convierte de forma determinística en una `GameCard` usando su `episodeCount` (cantidad de episodios) y su `id`.

| Rareza | Cantidad de Episodios | Costo de Energía | Poder Base (`PWR`) |
| :--- | :---: | :---: | :---: |
| **Common** | `1 – 2` | `1` | `3 – 4` |
| **Rare** | `3 – 7` | `2` | `5 – 6` |
| **Epic** | `8 – 20` | `3` | `7 – 8` |
| **Legendary** | `21+` | `4` | `9 – 10` |

> Dentro de cada rango de rareza, `basePower` se calcula de forma determinística a partir de `character.id` (`minPower + (id % (maxPower - minPower + 1))`).

---

## 2. Rasgos de Carta (`Trait`) según `status` (`shared/src/cards/`)

| `status` del Personaje | ID del Rasgo | Efecto |
| :--- | :--- | :--- |
| `Alive` | `steady` | **`+1 PWR`** constante en cada choque. |
| `Dead` | `last_breath` | Si esta carta **pierde** su turno, tu siguiente carta jugada recibe **`+2 PWR`** de bonificación acumulada (`carryOverBonus`). |
| `unknown` | `chaos` | *"Roll those dice!"* — Suma entre **`+0` y `+3 PWR`** al azar al revelarse. |

---

## 3. Reglas de Mazo y Sinergias (`shared/src/decks/`)

### Restricciones del Mazo

| Regla | Valor |
| :--- | :---: |
| Tamaño del Mazo (`DECK_SIZE`) | **`8`** cartas |
| Costo Máximo de Energía (`MAX_DECK_COST`) | **`20`** |
| Cartas Duplicadas | No permitidas |
| Posesión (`Ownership`) | Las 8 cartas deben estar en `ownedCardIds` del jugador |

### Sinergias Activas del Mazo

| Tipo de Sinergia | Condición | Bonus por Carta Coincidente |
| :--- | :--- | :---: |
| **Species Squad (Nivel 1)** | `2` cartas que comparten la misma `species` (excluyendo `unknown`) | **`+1 PWR`** |
| **Species Squad (Nivel 2)** | `3+` cartas que comparten la misma `species` (excluyendo `unknown`) | **`+2 PWR`** |
| **Origin Bond** | `2+` cartas que comparten el mismo `originName` (excluyendo `unknown`) | **`+1 PWR`** |

---

## 4. Dimensiones (`shared/src/battle/`)

Cada partida sortea **`4` dimensiones distintas** del pool de `6`. La dimensión activa rota cada **`2` turnos** (Turnos `1–2`, `3–4`, `5–6`, `7–8`), y el jugador puede ver tanto la dimensión **actual** como la **siguiente** para planificar sus jugadas.

| ID de Dimensión | Nombre | Regla |
| :--- | :--- | :--- |
| `boost_humans` | **Earth (C-137)** | Los personajes `Human` ganan **`+2 PWR`**. |
| `boost_aliens` | **Gazorpazorp** | Los personajes `Alien` ganan **`+2 PWR`**. |
| `boost_high_rarity` | **Citadel of Ricks** | Las cartas `epic` y `legendary` ganan **`+2 PWR`**. |
| `boost_common` | **Anatomy Park** | Las cartas `common` ganan **`+3 PWR`**. |
| `boost_chaos` | **Planet Squanch** | Las cartas con el rasgo `chaos` ganan **`+2 PWR`**. |
| `invert_power` | **Dimension C-131 (Invertida)** | Gana el choque la carta con **menor** `PWR` total. |

---

## 5. Reglas de Combate — Puntos de Vida (`shared/src/battle/`)

| Parámetro | Valor |
| :--- | :---: |
| Vida Inicial (`STARTING_HP`) | **`20 HP`** por jugador |
| Turnos Máximos (`MAX_TURNS`) | **`8`** turnos (1 carta por turno, sin reutilizar) |
| Rotación de Dimensión (`TURNS_PER_DIMENSION`) | Cada **`2`** turnos (`4` dimensiones por partida) |

### Resolución de Turno y Fórmula de Daño

1. Para ambos jugadores:
   `totalPower = basePower + dimensionBonus + synergyBonus + traitBonus + carryOverBonus`
2. **Ganador y Daño Directo**:
   - Dimensión normal: gana el mayor `totalPower`.
   - Dimensión invertida (`invert_power`): gana el menor `totalPower`.
   - Empate (`playerTotal === opponentTotal`): `draw`, **`0` de daño**.
   - Daño aplicado al HP del jugador perdedor: **`|playerTotal - opponentTotal|`** (con piso en `0 HP`).
3. **Bonificación Acumulada (`last_breath`)**:
   - Si la carta perdedora tiene `trait === 'last_breath'`, ese jugador recibe `+2` de `carryOverBonus` en el turno siguiente.
4. **Condiciones de Fin de Partida**:
   - **KO Inmediato**: la partida termina apenas cualquiera de los dos jugadores llega a **`0 HP`**.
   - **Fin de Mazo (Turno 8)**: si ambos conservan `HP > 0` tras el turno 8, gana quien tenga **más HP restante** (si tienen igual HP, resulta en `draw`).

---

## 6. Economía, Sobres (`Portal Packs`) y Progresión (`shared/src/progression/`)

### Portal Packs (Sobres)

| Parámetro | Valor |
| :--- | :---: |
| Saldo Inicial (`INITIAL_PORTAL_FLUID`) | **`100`** Portal Fluid (1 sobre gratis de bienvenida) |
| Costo del Sobre (`PORTAL_PACK_COST`) | **`100`** Portal Fluid |
| Cartas por Sobre (`PORTAL_PACK_SIZE`) | **`5`** cartas únicas (`4` del multiverso `1..826` + `1` destacada garantizada) |
| Reembolso por Repetida (`DUPLICATE_CARD_REFUND`) | **`+8`** Portal Fluid por duplicada (máx. `40` por sobre — sin exploit) |

### Recompensas por Partida

| Resultado | Recompensa Base | Bonus de Racha (`currentStreak >= 3`) | Total |
| :--- | :---: | :---: | :---: |
| **Victoria** | `+30` Portal Fluid | `+10` Portal Fluid | `+30` (o `+40`) |
| **Empate** | `+15` Portal Fluid | `0` | `+15` |
| **Derrota** | `+10` Portal Fluid | `0` | `+10` |

---

## 7. Mazos Preset (`shared/src/decks/presets.ts`)

| Preset | IDs (API de Rick & Morty) | Temática |
| :--- | :--- | :--- |
| **Starter Deck** | `[1, 2, 47, 242, 331, 244, 7, 265]` | Mazo inicial balanceado de la Tierra y aliados (`18/20` Energía) |
| **Smith Family** | `[1, 3, 4, 38, 58, 7, 107, 265]` | Sinergia de Humanos y Earth (`20/20` Energía) |
| **Citadel of Ricks** | `[1, 2, 118, 22, 15, 48, 72, 119]` | Ricks y Mortys de la Ciudadela (`16/20` Energía) |
| **Galactic Aliens** | `[47, 331, 244, 15, 196, 213, 372, 306]` | Sinergia de Alien Swarm (`11/20` Energía) |

---

## 8. Grafo de Dependencias entre Dominios

```text
characters ──▶ cards ──▶ decks ──▶ battle
                            └───▶ progression
favorites (independiente)
```
