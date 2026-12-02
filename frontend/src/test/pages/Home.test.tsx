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

        const input = screen.getByLabelText('Inspect character by ID')
        fireEvent.change(input, { target: { value: '42' } })
        fireEvent.submit(input.closest('form')!)

        await waitFor(() => expect(screen.getByText('Detail Page 42')).toBeTruthy())
        expect(getByIdSpy).toHaveBeenCalledWith('42')
    })

    it('stays on Home when the character ID lookup fails', async () => {
        vi.spyOn(charactersAdapter, 'getById').mockRejectedValue(new Error('Not found'))

        renderWithProviders(
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/detail/:id" element={<p>Detail Page</p>} />
            </Routes>
        )

        const input = screen.getByLabelText('Inspect character by ID')
        fireEvent.change(input, { target: { value: '9999' } })
        fireEvent.submit(input.closest('form')!)

        await waitFor(() => expect(charactersAdapter.getById).toHaveBeenCalledWith('9999'))
        expect(screen.queryByText('Detail Page')).toBeNull()
        expect(screen.getByRole('heading', { name: 'Multiverse Arena' })).toBeTruthy()
    })
})
