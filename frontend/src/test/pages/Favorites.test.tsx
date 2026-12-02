import { fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Favorite, GameCard } from '@rick-and-morty/shared'
import * as adaptersModule from '@/adapters'
import Favorites from '@/pages/Favorites'
import { renderWithProviders } from '@/test/testUtils'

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

describe('Favorites page', () => {
    afterEach(() => {
        vi.restoreAllMocks()
    })

    it('renders the empty vault state with Explore Characters link', () => {
        renderWithProviders(<Favorites />, { route: '/favorites' })

        expect(screen.getByText('0 Cards Pinned')).toBeTruthy()
        expect(screen.getByText(/Your Multiverse Vault is empty/i)).toBeTruthy()
        expect(screen.getByRole('link', { name: 'Explore Characters' }).getAttribute('href')).toBe(
            '/detail/1'
        )
    })

    it('renders vault stats, filters favorites, resets filters, and removes a favorite', async () => {
        vi.spyOn(adaptersModule, 'resolveGameCards').mockResolvedValue(RESOLVED_CARDS)
        vi.spyOn(adaptersModule, 'resolveTopFeaturedEpisode').mockResolvedValue({
            code: 'S01E01',
            name: 'Pilot',
            appearances: 2
        })
        const removeSpy = vi
            .spyOn(adaptersModule.favoritesAdapter, 'remove')
            .mockResolvedValue(2)

        renderWithProviders(<Favorites />, {
            route: '/favorites',
            preloadedState: {
                favorites: {
                    items: FAVORITES,
                    status: 'succeeded',
                    error: null
                }
            }
        })

        await waitFor(() => expect(screen.getByText('Pilot')).toBeTruthy())
        expect(screen.getByText('2 Cards Pinned')).toBeTruthy()
        expect(screen.getByText('Rick Sanchez')).toBeTruthy()
        expect(screen.getByText('Birdperson')).toBeTruthy()

        const searchInput = screen.getByPlaceholderText(/Search favorites/i)
        fireEvent.change(searchInput, { target: { value: 'Bird' } })
        await waitFor(() => expect(screen.queryByText('Rick Sanchez')).toBeNull())
        expect(screen.getByText('Birdperson')).toBeTruthy()

        fireEvent.click(screen.getByRole('button', { name: 'Reset Filters' }))
        expect(screen.getByText('Rick Sanchez')).toBeTruthy()

        fireEvent.click(screen.getByRole('button', { name: 'Remove Birdperson from favorites' }))
        await waitFor(() => expect(removeSpy).toHaveBeenCalledWith(2))
        await waitFor(() => expect(screen.queryByText('Birdperson')).toBeNull())
    })
})
