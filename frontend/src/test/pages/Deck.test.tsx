import { fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createInitialProfile, deriveGameCard, type GameCard } from '@rick-and-morty/shared'
import * as adaptersModule from '@/adapters'
import Deck from '@/pages/Deck'
import { renderWithProviders } from '@/test/testUtils'

function makeCards(ids: number[]): GameCard[] {
    return ids.map((id) =>
        deriveGameCard(
            {
                id,
                name: id === 50 ? 'Evil Morty' : `Character ${id}`,
                image: `${id}.png`,
                species: 'Human',
                gender: 'Male',
                status: 'Alive'
            },
            2
        )
    )
}

describe('Deck page', () => {
    afterEach(() => {
        vi.restoreAllMocks()
    })

    it('renders active squad, filters bench collection, swaps a card, and saves', async () => {
        const base = createInitialProfile()
        const ownedIds = [...base.ownedCardIds, 50, 51]
        const profile = { ...base, ownedCardIds: ownedIds }

        vi.spyOn(adaptersModule, 'resolveGameCards').mockResolvedValue(makeCards(ownedIds))
        const saveSpy = vi
            .spyOn(adaptersModule.progressionAdapter, 'saveDeck')
            .mockImplementation(async (cardIds) => ({ ...profile, activeDeckIds: cardIds }))

        renderWithProviders(<Deck />, {
            route: '/deck',
            preloadedState: {
                progression: {
                    profile,
                    lastPackResult: null,
                    status: 'succeeded',
                    error: null
                }
            }
        })

        await waitFor(() => expect(screen.getByText('Evil Morty')).toBeTruthy())

        const saveButton = screen.getByRole('button', { name: 'Save Squad' }) as HTMLButtonElement
        expect(saveButton.disabled).toBe(true)

        // Filter bench collection
        const filterInput = screen.getByPlaceholderText(/Filter collection/i)
        fireEvent.change(filterInput, { target: { value: 'Evil' } })
        expect(screen.getByText('Evil Morty')).toBeTruthy()
        expect(screen.queryByText('Character 51')).toBeNull()

        fireEvent.click(screen.getByRole('button', { name: 'Clear filter' }))
        expect(screen.getByText('Character 51')).toBeTruthy()

        // Swap first squad card with Evil Morty
        const firstId = profile.activeDeckIds[0]
        fireEvent.click(screen.getByRole('button', { name: `Remove Character ${firstId} from squad` }))
        fireEvent.click(screen.getByRole('button', { name: 'Add Evil Morty to squad' }))

        expect(saveButton.disabled).toBe(false)
        fireEvent.click(saveButton)

        await waitFor(() => expect(saveSpy).toHaveBeenCalledTimes(1))
        await waitFor(() =>
            expect(screen.getByText('Battle squad saved and ready for the Arena!')).toBeTruthy()
        )
    })
})
