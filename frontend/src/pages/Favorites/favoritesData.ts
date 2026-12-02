import type {
    CardRarity,
    Favorite,
    FavoritesFilter,
    GameCard as GameCardType
} from '@rick-and-morty/shared'
import type { PortalSelectOption } from '@/components/PortalSelect'

export type OrderChoice = FavoritesFilter['order'] | 'Power'
export type RarityFilter = 'All' | CardRarity

export interface VaultStats {
    originLabel: string
    originSub: string
    speciesLabel: string
    speciesSub: string
}

export const ORDER_OPTIONS: PortalSelectOption[] = [
    { value: 'Power', label: 'Power (High to Low)' },
    { value: 'Newest', label: 'Newest' },
    { value: 'Oldest', label: 'Oldest' },
    { value: 'Ascending', label: 'ID Ascending' },
    { value: 'Descending', label: 'ID Descending' }
]

export const GENDER_OPTIONS: PortalSelectOption[] = [
    { value: 'All', label: 'All Genders' },
    { value: 'Male', label: 'Male' },
    { value: 'Female', label: 'Female' },
    { value: 'Genderless', label: 'Genderless' },
    { value: 'unknown', label: 'Unknown' }
]

export const STATUS_OPTIONS: PortalSelectOption[] = [
    { value: 'All', label: 'All Status' },
    { value: 'Alive', label: 'Alive' },
    { value: 'Dead', label: 'Dead' },
    { value: 'unknown', label: 'Unknown' }
]

export const RARITY_ORDER: CardRarity[] = ['legendary', 'epic', 'rare', 'common']

export function computeVaultStats(allCards: GameCardType[]): VaultStats {
    if (allCards.length === 0) {
        return {
            originLabel: 'None yet',
            originSub: '0 bookmarks',
            speciesLabel: 'None yet',
            speciesSub: '0 bookmarks'
        }
    }

    const originCounts = new Map<string, number>()
    const speciesCounts = new Map<string, number>()

    for (const card of allCards) {
        if (card.originName && card.originName.toLowerCase() !== 'unknown') {
            originCounts.set(card.originName, (originCounts.get(card.originName) ?? 0) + 1)
        }
        if (card.species) {
            speciesCounts.set(card.species, (speciesCounts.get(card.species) ?? 0) + 1)
        }
    }

    const sortedOrigins = [...originCounts.entries()].sort((a, b) => b[1] - a[1])
    const topOrigin = sortedOrigins[0]

    const sortedSpecies = [...speciesCounts.entries()].sort((a, b) => b[1] - a[1])
    const topSpeciesCount = sortedSpecies[0]?.[1] ?? 0
    const tiedSpecies = sortedSpecies
        .filter(([, count]) => count === topSpeciesCount)
        .slice(0, 2)
        .map(([name]) => name)

    return {
        originLabel: topOrigin ? topOrigin[0] : 'Multiverse',
        originSub: topOrigin
            ? `${topOrigin[1]} ${topOrigin[1] === 1 ? 'bookmark' : 'bookmarks'}`
            : 'Mixed origins',
        speciesLabel: tiedSpecies.join(' & ') || 'Mixed',
        speciesSub:
            tiedSpecies.length > 1
                ? `Tie (${topSpeciesCount} each)`
                : `${topSpeciesCount} ${topSpeciesCount === 1 ? 'bookmark' : 'bookmarks'}`
    }
}

export function computeSpeciesChips(items: Favorite[]): Array<[string, number]> {
    const counts = new Map<string, number>()
    for (const fav of items) {
        counts.set(fav.species, (counts.get(fav.species) ?? 0) + 1)
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4)
}

export function computeRarityCounts(allCards: GameCardType[]): Record<CardRarity, number> {
    const counts: Record<CardRarity, number> = {
        legendary: 0,
        epic: 0,
        rare: 0,
        common: 0
    }
    for (const card of allCards) {
        counts[card.rarity] += 1
    }
    return counts
}
