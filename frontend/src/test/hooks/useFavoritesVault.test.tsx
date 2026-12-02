import { type ReactNode } from 'react'
import { configureStore } from '@reduxjs/toolkit'
import { act, renderHook, waitFor } from '@testing-library/react'
import { Provider } from 'react-redux'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Favorite, GameCard } from '@rick-and-morty/shared'
import * as adaptersModule from '@/adapters'
import { useFavoritesVault } from '@/hooks'
import battleReducer from '@/redux/slices/battleSlice'
import favoritesReducer from '@/redux/slices/favoritesSlice'
import progressionReducer from '@/redux/slices/progressionSlice'

const FAVORITES: Favorite[] = [
    { id: 1, name: 'Rick Sanchez', image: 'r.png', gender: 'Male', species: 'Human', status: 'Alive' },
    { id: 2, name: 'Birdperson', image: 'b.png', gender: 'Male', species: 'Alien', status: 'Dead' }
]

const RESOLVED_CARDS: GameCard[] = [
    {
        ...FAVORITES[0],
        originName: 'Earth (C-137)',
        episodeCount: 51,
        rarity: 'legendary',
        basePower: 9,
        cost: 4,
        trait: 'steady'
    },
    {
        ...FAVORITES[1],
        originName: 'Bird World',
        episodeCount: 8,
        rarity: 'rare',
        basePower: 6,
        cost: 2,
        trait: 'last_breath'
    }
]

describe('useFavoritesVault', () => {
    afterEach(() => {
        vi.restoreAllMocks()
    })

    it('resolves cards, filters by search/rarity/species, and resets filters', async () => {
        vi.spyOn(adaptersModule, 'resolveGameCards').mockResolvedValue(RESOLVED_CARDS)
        vi.spyOn(adaptersModule, 'resolveTopFeaturedEpisode').mockResolvedValue({
            code: 'S01E01',
            name: 'Pilot',
            appearances: 2
        })

        const store = configureStore({
            reducer: {
                favorites: favoritesReducer,
                progression: progressionReducer,
                battle: battleReducer
            },
            preloadedState: {
                favorites: {
                    items: FAVORITES,
                    status: 'succeeded' as const,
                    error: null
                }
            }
        })

        const wrapper = ({ children }: { children: ReactNode }) => (
            <Provider store={store}>{children}</Provider>
        )

        const { result } = renderHook(() => useFavoritesVault(), { wrapper })

        await waitFor(() => expect(result.current.topEpisode?.code).toBe('S01E01'))
        expect(result.current.filteredCards.map((c) => c.id)).toEqual([1, 2])
        expect(result.current.filters.hasActiveFilters).toBe(false)

        act(() => result.current.filterActions.setSearchText('bird'))
        expect(result.current.filteredCards.map((c) => c.id)).toEqual([2])
        expect(result.current.filters.hasActiveFilters).toBe(true)

        act(() => result.current.filterActions.resetFilters())
        expect(result.current.filteredCards).toHaveLength(2)
        expect(result.current.filters.hasActiveFilters).toBe(false)

        act(() => result.current.filterActions.setRarityFilter('legendary'))
        expect(result.current.filteredCards.map((c) => c.id)).toEqual([1])
    })
})
