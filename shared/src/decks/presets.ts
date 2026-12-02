import type { OpponentPreset } from './types.js'

export const STARTER_DECK_IDS: readonly number[] = Object.freeze([
    1, 2, 47, 242, 331, 244, 7, 265
])

export const FEATURED_CARD_IDS: readonly number[] = Object.freeze([
    1, 2, 3, 4, 5, 15, 22, 38, 47, 48, 58, 72, 103, 107, 118, 119, 179, 180, 240, 242, 244, 265, 329, 331, 344, 372
])

export const OPPONENT_PRESETS: readonly OpponentPreset[] = Object.freeze([
    {
        id: 'smith-family',
        name: 'Smith Family',
        description: 'Human and Earth (C-137) synergy squad.',
        cardIds: Object.freeze([1, 3, 4, 38, 58, 7, 107, 265])
    },
    {
        id: 'citadel-of-ricks',
        name: 'Citadel of Ricks',
        description: 'Ricks & Mortys from across the Central Finite Curve.',
        cardIds: Object.freeze([1, 2, 118, 22, 15, 48, 72, 119])
    },
    {
        id: 'galactic-aliens',
        name: 'Galactic Aliens',
        description: 'Alien Swarm synergy built to dominate off-world dimensions.',
        cardIds: Object.freeze([47, 331, 244, 15, 196, 213, 372, 306])
    }
])
