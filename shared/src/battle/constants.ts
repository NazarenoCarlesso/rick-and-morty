import type { Dimension } from './types.js'

export const STARTING_HP = 20
export const MAX_TURNS = 8
export const TURNS_PER_DIMENSION = 2
export const DIMENSIONS_PER_MATCH = MAX_TURNS / TURNS_PER_DIMENSION
export const LAST_BREATH_BONUS = 2
export const STEADY_BONUS = 1

export const DIMENSIONS: readonly Dimension[] = Object.freeze([
    {
        id: 'boost_humans',
        name: 'Earth (C-137)',
        description: 'Human characters gain +2 PWR.'
    },
    {
        id: 'boost_aliens',
        name: 'Gazorpazorp',
        description: 'Alien characters gain +2 PWR.'
    },
    {
        id: 'boost_high_rarity',
        name: 'Citadel of Ricks',
        description: 'Epic and Legendary cards gain +2 PWR.'
    },
    {
        id: 'boost_common',
        name: 'Anatomy Park',
        description: 'Common cards gain +3 PWR.'
    },
    {
        id: 'boost_chaos',
        name: 'Planet Squanch',
        description: 'Cards with the Chaos trait gain +2 PWR.'
    },
    {
        id: 'invert_power',
        name: 'Dimension C-131 (Inverted)',
        description: 'Lowest total PWR wins this turn.'
    }
])
