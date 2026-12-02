import { describe, expect, it } from 'vitest'
import type { Favorite, GameCard } from '@rick-and-morty/shared'
import {
    computeRarityCounts,
    computeSpeciesChips,
    computeVaultStats
} from '@/pages/Favorites/favoritesData'

function makeCard(overrides: Partial<GameCard> = {}): GameCard {
    return {
        id: 1,
        name: 'Rick Sanchez',
        image: 'rick.png',
        species: 'Human',
        gender: 'Male',
        status: 'Alive',
        originName: 'Earth (C-137)',
        episodeCount: 51,
        rarity: 'legendary',
        basePower: 9,
        cost: 4,
        trait: 'steady',
        ...overrides
    }
}

describe('favoritesData helpers', () => {
    it('returns empty vault stats when there are no cards', () => {
        expect(computeVaultStats([])).toEqual({
            originLabel: 'None yet',
            originSub: '0 bookmarks',
            speciesLabel: 'None yet',
            speciesSub: '0 bookmarks'
        })
    })

    it('computes top origin, ignores unknown origins, and handles species ties', () => {
        const cards = [
            makeCard({ id: 1, species: 'Human', originName: 'Earth (C-137)' }),
            makeCard({ id: 2, species: 'Alien', originName: 'unknown' }),
            makeCard({ id: 3, species: 'Alien', originName: 'Earth (C-137)' }),
            makeCard({ id: 4, species: 'Human', originName: 'Gazorpazorp' })
        ]

        expect(computeVaultStats(cards)).toEqual({
            originLabel: 'Earth (C-137)',
            originSub: '2 bookmarks',
            speciesLabel: 'Human & Alien',
            speciesSub: 'Tie (2 each)'
        })
    })

    it('returns at most 4 species chips ordered by frequency', () => {
        const items: Favorite[] = [
            { id: 1, name: 'A', image: '', gender: 'Male', species: 'Human', status: 'Alive' },
            { id: 2, name: 'B', image: '', gender: 'Male', species: 'Human', status: 'Alive' },
            { id: 3, name: 'C', image: '', gender: 'Male', species: 'Alien', status: 'Alive' },
            { id: 4, name: 'D', image: '', gender: 'Male', species: 'Robot', status: 'Alive' },
            { id: 5, name: 'E', image: '', gender: 'Male', species: 'Cronenberg', status: 'Alive' },
            { id: 6, name: 'F', image: '', gender: 'Male', species: 'Mythological', status: 'Alive' }
        ]

        const chips = computeSpeciesChips(items)
        expect(chips).toHaveLength(4)
        expect(chips[0]).toEqual(['Human', 2])
    })

    it('counts cards per rarity tier', () => {
        const cards = [
            makeCard({ id: 1, rarity: 'legendary' }),
            makeCard({ id: 2, rarity: 'epic' }),
            makeCard({ id: 3, rarity: 'epic' }),
            makeCard({ id: 4, rarity: 'common' })
        ]

        expect(computeRarityCounts(cards)).toEqual({
            legendary: 1,
            epic: 2,
            rare: 0,
            common: 1
        })
    })
})
