import type { Character } from '../characters/types.js'

export type CardRarity = 'common' | 'rare' | 'epic' | 'legendary'
export type CardTrait = 'steady' | 'last_breath' | 'chaos'

export interface RarityConfig {
    cost: number
    minPower: number
    maxPower: number
}

export interface GameCard extends Character {
    originName: string
    episodeCount: number
    rarity: CardRarity
    basePower: number
    cost: number
    trait: CardTrait
}
