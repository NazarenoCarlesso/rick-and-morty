import type { Character, CharacterDetail } from '../characters/types.js'
import { RARITY_CONFIG } from './constants.js'
import type { CardRarity, CardTrait, GameCard } from './types.js'

export function deriveRarity(episodeCount: number): CardRarity {
    if (episodeCount >= 21) return 'legendary'
    if (episodeCount >= 8) return 'epic'
    if (episodeCount >= 3) return 'rare'
    return 'common'
}

export function deriveTrait(status: string): CardTrait {
    if (status === 'Alive') return 'steady'
    if (status === 'Dead') return 'last_breath'
    return 'chaos'
}

export function deriveGameCard(
    character: Character | CharacterDetail,
    episodeCount = 1,
    originNameOverride?: string
): GameCard {
    const safeEpisodes = Math.max(1, Math.floor(episodeCount))
    const rarity = deriveRarity(safeEpisodes)
    const config = RARITY_CONFIG[rarity]
    const span = config.maxPower - config.minPower + 1
    const basePower = config.minPower + (Math.abs(character.id) % span)
    const originName =
        originNameOverride ??
        ('origin' in character && character.origin?.name ? character.origin.name : 'unknown')

    return {
        id: character.id,
        name: character.name,
        image: character.image,
        gender: character.gender,
        species: character.species,
        status: character.status,
        originName,
        episodeCount: safeEpisodes,
        rarity,
        basePower,
        cost: config.cost,
        trait: deriveTrait(character.status)
    }
}
