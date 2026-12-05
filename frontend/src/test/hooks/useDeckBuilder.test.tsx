import { type ReactNode } from 'react'
import { configureStore } from '@reduxjs/toolkit'
import { act, renderHook, waitFor } from '@testing-library/react'
import { Provider } from 'react-redux'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createInitialProfile, deriveGameCard, type GameCard } from '@rick-and-morty/shared'
import * as adaptersModule from '@/adapters'
import { useDeckBuilder } from '@/hooks'
import battleReducer from '@/redux/slices/battleSlice'
import favoritesReducer from '@/redux/slices/favoritesSlice'
import progressionReducer from '@/redux/slices/progressionSlice'

function makeCards(ids: number[]): GameCard[] {
    return ids.map((id) =>
        deriveGameCard(
            {
                id,
                name: `Character ${id}`,
                image: `c-${id}.png`,
                species: id % 2 === 0 ? 'Human' : 'Alien',
                gender: 'Male',
                status: 'Alive'
            },
            (id % 5) + 1
        )
    )
}

describe('useDeckBuilder', () => {
    afterEach(() => {
        vi.restoreAllMocks()
    })

    it('loads owned cards, supports remove/add with 8-card cap, and saves deck', async () => {
        const base = createInitialProfile()
        const ownedIds = [...base.ownedCardIds, 50, 51]
        const profile = { ...base, ownedCardIds: ownedIds }
        const resolved = makeCards(ownedIds)

        vi.spyOn(adaptersModule, 'resolveGameCards').mockResolvedValue(resolved)
        const saveSpy = vi
            .spyOn(adaptersModule.progressionAdapter, 'saveDeck')
            .mockImplementation(async (cardIds) => ({ ...profile, activeDeckIds: cardIds }))

        const store = configureStore({
            reducer: {
                favorites: favoritesReducer,
                progression: progressionReducer,
                battle: battleReducer
            },
            preloadedState: {
                progression: {
                    profile,
                    lastPackResult: null,
                    status: 'succeeded' as const,
                    error: null
                }
            }
        })

        const wrapper = ({ children }: { children: ReactNode }) => (
            <Provider store={store}>{children}</Provider>
        )

        const { result } = renderHook(() => useDeckBuilder(), { wrapper })

        await waitFor(() => expect(result.current.loading).toBe(false))
        expect(result.current.draftCards).toHaveLength(8)
        expect(result.current.availableCollection).toHaveLength(2)
        expect(result.current.hasUnsavedChanges).toBe(false)

        // Adding when full shows error feedback
        act(() => result.current.addCard(50))
        expect(result.current.feedback?.type).toBe('err')

        // Remove one and add bench card 50
        const firstId = profile.activeDeckIds[0]
        act(() => result.current.removeCard(firstId))
        act(() => result.current.addCard(50))
        expect(result.current.hasUnsavedChanges).toBe(true)
        expect(result.current.draftCards.some((c) => c.id === 50)).toBe(true)

        // Save squad
        await act(async () => {
            await result.current.saveDeck()
        })
        await waitFor(() => expect(saveSpy).toHaveBeenCalledTimes(1))
        await waitFor(() => expect(result.current.feedback?.type).toBe('ok'))
    })
})
