import type { CardRarity, RarityConfig } from './types.js'

export const RARITY_CONFIG: Readonly<Record<CardRarity, RarityConfig>> = Object.freeze({
    common: { cost: 1, minPower: 3, maxPower: 4 },
    rare: { cost: 2, minPower: 5, maxPower: 6 },
    epic: { cost: 3, minPower: 7, maxPower: 8 },
    legendary: { cost: 4, minPower: 9, maxPower: 10 }
})
