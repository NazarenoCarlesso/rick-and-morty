import { type ReactNode } from 'react'
import { fireEvent, renderHook, waitFor } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MAX_CHARACTER_ID, type CharacterDetail } from '@rick-and-morty/shared'
import { charactersAdapter } from '@/adapters'
import { useCharacterDetail } from '@/hooks'

const SAMPLE_DETAIL: CharacterDetail = {
    id: 1,
    name: 'Rick Sanchez',
    image: 'rick.png',
    species: 'Human',
    gender: 'Male',
    status: 'Alive',
    type: '',
    origin: { name: 'Earth (C-137)' },
    location: { name: 'Citadel of Ricks' },
    episodeCount: 51
}

describe('useCharacterDetail', () => {
    afterEach(() => {
        vi.restoreAllMocks()
    })

    it('fetches character detail, wraps previousId at 1, and navigates on arrow keys', async () => {
        vi.spyOn(charactersAdapter, 'getDetail').mockResolvedValue(SAMPLE_DETAIL)

        const wrapper = ({ children }: { children: ReactNode }) => (
            <MemoryRouter initialEntries={['/detail/1']}>{children}</MemoryRouter>
        )

        const { result } = renderHook(
            () => ({
                detail: useCharacterDetail('1'),
                location: useLocation()
            }),
            { wrapper }
        )

        await waitFor(() => expect(result.current.detail.character?.name).toBe('Rick Sanchez'))
        expect(result.current.detail.previousId).toBe(MAX_CHARACTER_ID)
        expect(result.current.detail.nextId).toBe(2)

        fireEvent.keyDown(window, { key: 'ArrowRight' })
        expect(result.current.location.pathname).toBe('/detail/2')

        fireEvent.keyDown(window, { key: 'ArrowLeft' })
        expect(result.current.location.pathname).toBe(`/detail/${MAX_CHARACTER_ID}`)
    })

    it('exposes error message when fetching detail fails', async () => {
        vi.spyOn(charactersAdapter, 'getDetail').mockRejectedValue(new Error('Character not found'))

        const wrapper = ({ children }: { children: ReactNode }) => (
            <MemoryRouter initialEntries={['/detail/9999']}>{children}</MemoryRouter>
        )

        const { result } = renderHook(() => useCharacterDetail('9999'), { wrapper })

        await waitFor(() => expect(result.current.error).toBe('Character not found'))
        expect(result.current.character).toBeNull()
    })
})
