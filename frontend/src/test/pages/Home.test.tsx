import { fireEvent, screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createInitialProfile } from '@rick-and-morty/shared'
import { charactersAdapter } from '@/adapters'
import Home from '@/pages/Home'
import { renderWithProviders } from '@/test/testUtils'

describe('Home page', () => {
    afterEach(() => {
        vi.restoreAllMocks()
    })

    it('renders the hero and 3 mode cards reflecting player progression', () => {
        const base = createInitialProfile()
        const profile = { ...base, portalFluid: 200, ownedCardIds: [...base.ownedCardIds, 42, 43] }

        renderWithProviders(<Home />, {
            preloadedState: {
                progression: {
                    profile,
                    lastPackResult: null,
                    status: 'succeeded',
                    error: null
                }
            }
        })

        expect(screen.getByRole('heading', { name: /Find every Rick/i })).toBeTruthy()
        expect(screen.getByRole('heading', { name: 'Multiverse Arena' })).toBeTruthy()
        expect(screen.getByRole('heading', { name: 'Deck Architect' })).toBeTruthy()
        expect(screen.getByRole('heading', { name: 'Portal Packs' })).toBeTruthy()
        expect(screen.getByText('10 Owned Cards')).toBeTruthy()
        expect(screen.getByText('2 Packs Ready')).toBeTruthy()
    })

    it('navigates to character detail when searching a valid ID', async () => {
        const getByIdSpy = vi.spyOn(charactersAdapter, 'getById').mockResolvedValue({
            id: 42,
            name: 'Big Head Morty',
            image: '42.png',
            species: 'Human',
            gender: 'Male',
            status: 'Alive'
        })

        renderWithProviders(
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/detail/:id" element={<p>Detail Page 42</p>} />
            </Routes>
        )

        const input = screen.getByLabelText('Search character by name or ID')
        fireEvent.change(input, { target: { value: '42' } })
        fireEvent.submit(input.closest('form')!)

        await waitFor(() => expect(screen.getByText('Detail Page 42')).toBeTruthy())
        expect(getByIdSpy).toHaveBeenCalledWith(42)
    })

    it('shows autocomplete results when searching by name and navigates on selection', async () => {
        const searchSpy = vi.spyOn(charactersAdapter, 'search').mockResolvedValue([
            {
                id: 1,
                name: 'Rick Sanchez',
                image: '1.png',
                species: 'Human',
                gender: 'Male',
                status: 'Alive'
            },
            {
                id: 8,
                name: 'Adjudicator Rick',
                image: '8.png',
                species: 'Human',
                gender: 'Male',
                status: 'Dead'
            }
        ])

        renderWithProviders(
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/detail/:id" element={<p>Detail Page Selected</p>} />
            </Routes>
        )

        const input = screen.getByLabelText('Search character by name or ID')
        fireEvent.change(input, { target: { value: 'rick' } })

        const option = await screen.findByRole('option', { name: /Adjudicator Rick/i })
        expect(searchSpy).toHaveBeenCalledWith('rick', 8)

        fireEvent.click(option)
        await waitFor(() => expect(screen.getByText('Detail Page Selected')).toBeTruthy())
    })

    it('stays on Home when the character ID lookup fails', async () => {
        const getByIdSpy = vi
            .spyOn(charactersAdapter, 'getById')
            .mockRejectedValue(new Error('Not found'))

        renderWithProviders(
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/detail/:id" element={<p>Detail Page</p>} />
            </Routes>
        )

        const input = screen.getByLabelText('Search character by name or ID')
        fireEvent.change(input, { target: { value: '826' } })
        fireEvent.submit(input.closest('form')!)

        await waitFor(() => expect(getByIdSpy).toHaveBeenCalledWith(826))
        expect(screen.queryByText('Detail Page')).toBeNull()
        expect(screen.getByRole('heading', { name: 'Multiverse Arena' })).toBeTruthy()
    })
})
