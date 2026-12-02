# Rick & Morty Multiverse Card Game — Rules & Balance Specification

This document is the single human-readable source of truth for the game rules, balance tables, economy, and domain flow implemented in `@rick-and-morty/shared`.

---

## 1. Card Rarity, Cost & Base Power (`shared/src/cards/`)

Every character from the Rick & Morty API (`1..826`) is deterministically converted into a `GameCard` using its `episodeCount` and `id`.

| Rarity | Episode Count | Energy Cost | Base Power (`PWR`) |
| :--- | :---: | :---: | :---: |
| **Common** | `1 – 2` | `1` | `3 – 4` |
| **Rare** | `3 – 7` | `2` | `5 – 6` |
| **Epic** | `8 – 20` | `3` | `7 – 8` |
| **Legendary** | `21+` | `4` | `9 – 10` |

> Within each rarity range, `basePower` is deterministically derived from `character.id` (`minPower + (id % (maxPower - minPower + 1))`).

---

## 2. Card Traits by Status (`shared/src/cards/`)

| Character `status` | Trait ID | Effect |
| :--- | :--- | :--- |
| `Alive` | `steady` | Constant **`+1 PWR`** in every clash. |
| `Dead` | `last_breath` | If this card **loses** its turn, your next played card gains **`+2 PWR`** carry-over bonus. |
| `unknown` | `chaos` | *"Roll those dice!"* — Adds **`+0` to `+3 PWR`** randomly on reveal. |

---

## 3. Deck Rules & Synergies (`shared/src/decks/`)

### Deck Constraints

| Rule | Value |
| :--- | :---: |
| Deck Size (`DECK_SIZE`) | **`8`** cards |
| Max Total Energy Cost (`MAX_DECK_COST`) | **`20`** |
| Duplicate Cards | Not allowed |
| Ownership | All 8 cards must exist in the player's `ownedCardIds` |

### Active Deck Synergies

| Synergy Type | Condition | Bonus per Matching Card |
| :--- | :--- | :---: |
| **Species Squad (Tier 1)** | `2` cards sharing the same `species` (excluding `unknown`) | **`+1 PWR`** |
| **Species Squad (Tier 2)** | `3+` cards sharing the same `species` (excluding `unknown`) | **`+2 PWR`** |
| **Origin Bond** | `2+` cards sharing the same `originName` (excluding `unknown`) | **`+1 PWR`** |

---

## 4. Dimensions (`shared/src/battle/`)

Each match draws **`4` distinct dimensions** from the pool of `6`. The active dimension rotates every **`2` turns** (Turns `1–2`, `3–4`, `5–6`, `7–8`), and players can preview both the **active** and **next** dimension to plan their plays.

| Dimension ID | Name | Rule |
| :--- | :--- | :--- |
| `boost_humans` | **Earth (C-137)** | Human characters gain **`+2 PWR`**. |
| `boost_aliens` | **Gazorpazorp** | Alien characters gain **`+2 PWR`**. |
| `boost_high_rarity` | **Citadel of Ricks** | `epic` and `legendary` cards gain **`+2 PWR`**. |
| `boost_common` | **Anatomy Park** | `common` cards gain **`+3 PWR`**. |
| `boost_chaos` | **Planet Squanch** | Cards with the `chaos` trait gain **`+2 PWR`**. |
| `invert_power` | **Dimension C-131 (Inverted)** | **Lowest** total `PWR` wins the clash. |

---

## 5. Battle Rules — Life Points (`shared/src/battle/`)

| Parameter | Value |
| :--- | :---: |
| Starting Life (`STARTING_HP`) | **`20 HP`** per player |
| Maximum Turns (`MAX_TURNS`) | **`8`** turns (1 card per turn, no reuse) |
| Dimension Rotation (`TURNS_PER_DIMENSION`) | Every **`2`** turns (`4` dimensions/match) |

### Turn Resolution & Damage Formula

1. For both players:
   `totalPower = basePower + dimensionBonus + synergyBonus + traitBonus + carryOverBonus`
2. **Winner & Direct Damage**:
   - Normal dimension: higher `totalPower` wins.
   - Inverted dimension (`invert_power`): lower `totalPower` wins.
   - Tie (`playerTotal === opponentTotal`): `draw`, **`0` damage**.
   - Damage dealt to the losing player's HP: **`|playerTotal - opponentTotal|`** (clamped at `0` minimum HP).
3. **Carry-Over (`last_breath`)**:
   - If the losing card has `trait === 'last_breath'`, that player receives `+2` `carryOverBonus` on the next turn.
4. **Match End Conditions**:
   - **Immediate KO**: Match ends as soon as either player reaches **`0 HP`**.
   - **Deck Exhausted (Turn 8)**: If both players still have `HP > 0` after Turn 8, the player with **higher remaining HP** wins (equal HP results in `draw`).

---

## 6. Economy, Portal Packs & Progression (`shared/src/progression/`)

### Portal Packs

| Parameter | Value |
| :--- | :---: |
| Initial Balance (`INITIAL_PORTAL_FLUID`) | **`100`** Portal Fluid (1 free welcome pack) |
| Pack Cost (`PORTAL_PACK_COST`) | **`100`** Portal Fluid |
| Cards per Pack (`PORTAL_PACK_SIZE`) | **`5`** unique cards (`4` multiverse `1..826` + `1` guaranteed featured) |
| Duplicate Refund (`DUPLICATE_CARD_REFUND`) | **`+8`** Portal Fluid per duplicate (max `40` per pack — exploit-proof) |

### Match Rewards

| Outcome | Base Reward | Streak Bonus (`currentStreak >= 3`) | Total |
| :--- | :---: | :---: | :---: |
| **Win** | `+30` Portal Fluid | `+10` Portal Fluid | `+30` (or `+40`) |
| **Draw** | `+15` Portal Fluid | `0` | `+15` |
| **Loss** | `+10` Portal Fluid | `0` | `+10` |

---

## 7. Preset Decks (`shared/src/decks/presets.ts`)

| Preset | IDs (Rick & Morty API) | Theme |
| :--- | :--- | :--- |
| **Starter Deck** | `[1, 2, 47, 242, 331, 244, 7, 265]` | Balanced Earth & allies starter deck (`18/20` Energy) |
| **Smith Family** | `[1, 3, 4, 38, 58, 7, 107, 265]` | Human + Earth synergy (`20/20` Energy) |
| **Citadel of Ricks** | `[1, 2, 118, 22, 15, 48, 72, 119]` | Ricks & Mortys across the Curve (`16/20` Energy) |
| **Galactic Aliens** | `[47, 331, 244, 15, 196, 213, 372, 306]` | Alien Swarm synergy (`11/20` Energy) |

---

## 8. Domain Dependency Graph

```text
characters ──▶ cards ──▶ decks ──▶ battle
                            └───▶ progression
favorites (independent)
```
