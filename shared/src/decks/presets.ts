import type { OpponentPreset } from './types.js'

export const STARTER_DECK_IDS: readonly number[] = Object.freeze([
    1, 2, 3, 4, 5, 47, 242, 331
])

export const FEATURED_CARD_IDS: readonly number[] = Object.freeze([
    1, 2, 3, 4, 5, 15, 22, 47, 48, 72, 107, 118, 119, 179, 240, 242, 244, 265, 306, 329, 331, 372
])

export const OPPONENT_PRESETS: readonly OpponentPreset[] = Object.freeze([
    {
        id: 'smith-family',
        name: 'Smith Family',
        description: 'Human and Earth (C-137) synergy deck.',
        cardIds: Object.freeze([1, 2, 3, 4, 5, 118, 242, 329])
    },
    {
        id: 'citadel-of-ricks',
        name: 'Citadel of Ricks',
        description: 'High-rarity Ricks and Mortys from across the Central Finite Curve.',
        cardIds: Object.freeze([1, 2, 15, 22, 48, 72, 119, 265])
    },
    {
        id: 'galactic-aliens',
        name: 'Galactic Aliens',
        description: 'Alien Squad synergy built to dominate off-world dimensions.',
        cardIds: Object.freeze([47, 244, 331, 107, 179, 240, 306, 372])
    }
])
