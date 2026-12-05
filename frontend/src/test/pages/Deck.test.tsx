import { fireEvent, screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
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
        await waitFor(() => expect(screen.queryByText('Character 51')).toBeNull())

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

    it('blocks navigation with unsaved changes modal and supports Stay and Discard & Leave', async () => {
        const base = createInitialProfile()
        const ownedIds = [...base.ownedCardIds, 50]
        const profile = { ...base, ownedCardIds: ownedIds }

        vi.spyOn(adaptersModule, 'resolveGameCards').mockResolvedValue(makeCards(ownedIds))

        renderWithProviders(
            <Routes>
                <Route path="/deck" element={<Deck />} />
                <Route path="/packs" element={<p>Packs Destination</p>} />
            </Routes>,
            {
                route: '/deck',
                preloadedState: {
                    progression: {
                        profile,
                        lastPackResult: null,
                        status: 'succeeded',
                        error: null
                    }
                }
            }
        )

        await waitFor(() => expect(screen.getByText('Evil Morty')).toBeTruthy())

        const firstId = profile.activeDeckIds[0]
        fireEvent.click(
            screen.getByRole('button', { name: `Remove Character ${firstId} from squad` })
        )

        // Attempt to leave via Open Portal Packs link
        fireEvent.click(screen.getByRole('link', { name: 'Open Portal Packs' }))

        const dialog = await screen.findByRole('dialog')
        expect(dialog.textContent).toContain('Unsaved Squad Changes')
        // Squad has 7/8 cards (invalid) -> Save & Leave should not be shown
        expect(screen.queryByRole('button', { name: 'Save & Leave' })).toBeNull()

        // Click Stay -> remains on Deck
        fireEvent.click(screen.getByRole('button', { name: 'Stay' }))
        await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
        expect(screen.queryByText('Packs Destination')).toBeNull()

        // Attempt again and click Discard & Leave -> navigates to /packs
        fireEvent.click(screen.getByRole('link', { name: 'Open Portal Packs' }))
        await screen.findByRole('dialog')
        fireEvent.click(screen.getByRole('button', { name: 'Discard & Leave' }))

        await waitFor(() => expect(screen.getByText('Packs Destination')).toBeTruthy())
    })

    it('swaps a bench card directly onto a squad card via drag and drop', async () => {
        const base = createInitialProfile()
        const ownedIds = [...base.ownedCardIds, 50]
        const profile = { ...base, ownedCardIds: ownedIds }

        vi.spyOn(adaptersModule, 'resolveGameCards').mockResolvedValue(makeCards(ownedIds))

        renderWithProviders(<Deck />, {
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

        const dataTransfer = {
            effectAllowed: 'move',
            dropEffect: 'move',
            setData: vi.fn(),
            getData: vi.fn()
        }

        const benchCard = screen
            .getByRole('button', { name: 'Add Evil Morty to squad' })
            .closest('[draggable="true"]')!
        const firstId = profile.activeDeckIds[0]
        const squadCard = screen
            .getByRole('button', { name: `Remove Character ${firstId} from squad` })
            .closest('[draggable="true"]')!

        fireEvent.dragStart(benchCard, { dataTransfer })
        fireEvent.dragOver(squadCard, { dataTransfer })
        fireEvent.drop(squadCard, { dataTransfer })

        await waitFor(() =>
            expect(
                screen.getByRole('button', { name: 'Remove Evil Morty from squad' })
            ).toBeTruthy()
        )
        const saveButton = screen.getByRole('button', { name: 'Save Squad' }) as HTMLButtonElement
        expect(saveButton.disabled).toBe(false)
    })
})
