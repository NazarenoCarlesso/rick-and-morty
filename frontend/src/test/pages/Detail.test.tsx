import { fireEvent, screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createInitialProfile, type CharacterDetail } from '@rick-and-morty/shared'
import { charactersAdapter, favoritesAdapter } from '@/adapters'
import Detail from '@/pages/Detail'
import { renderWithProviders } from '@/test/testUtils'

const SAMPLE_DETAIL: CharacterDetail = {
    id: 1,
    name: 'Rick Sanchez',
    image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
    species: 'Human',
    gender: 'Male',
    status: 'Alive',
    type: 'Genius',
    origin: { name: 'Earth (C-137)' },
    location: { name: 'Citadel of Ricks' },
    episodeCount: 51
}

describe('Detail page', () => {
    afterEach(() => {
        vi.restoreAllMocks()
    })

    it('renders character dossier, combat profile, and toggles favorite', async () => {
        vi.spyOn(charactersAdapter, 'getDetail').mockResolvedValue(SAMPLE_DETAIL)
        const addFavSpy = vi.spyOn(favoritesAdapter, 'add').mockResolvedValue({
            id: 1,
            name: 'Rick Sanchez',
            image: SAMPLE_DETAIL.image,
            species: 'Human',
            gender: 'Male',
            status: 'Alive'
        })

        renderWithProviders(
            <Routes>
                <Route path="/detail/:id" element={<Detail />} />
            </Routes>,
            {
                route: '/detail/1',
                preloadedState: {
                    progression: {
                        profile: createInitialProfile(),
                        lastPackResult: null,
                        status: 'succeeded',
                        error: null
                    }
                }
            }
        )

        expect(screen.getByRole('status').textContent).toContain('Loading character dossier')

        await waitFor(() =>
            expect(screen.getByRole('heading', { level: 1, name: 'Rick Sanchez' })).toBeTruthy()
        )
        expect(screen.getByText('Combat Profile')).toBeTruthy()
        expect(screen.getByRole('link', { name: 'Manage in Deck' }).getAttribute('href')).toBe(
            '/deck'
        )

        fireEvent.click(screen.getByRole('button', { name: 'Favorite' }))
        await waitFor(() => expect(addFavSpy).toHaveBeenCalledTimes(1))
        await waitFor(() => expect(screen.getByRole('button', { name: 'Favorited' })).toBeTruthy())
    })

    it('renders an alert when loading character detail fails', async () => {
        vi.spyOn(charactersAdapter, 'getDetail').mockRejectedValue(new Error('Portal failed'))

        renderWithProviders(
            <Routes>
                <Route path="/detail/:id" element={<Detail />} />
            </Routes>,
            { route: '/detail/9999' }
        )

        await waitFor(() => expect(screen.getByRole('alert').textContent).toBe('Portal failed'))
    })
})
