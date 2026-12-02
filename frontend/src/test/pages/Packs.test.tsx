import { fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
    DUPLICATE_CARD_REFUND,
    PORTAL_PACK_COST,
    createInitialProfile,
    deriveGameCard,
    type GameCard,
    type OpenPackResult
} from '@rick-and-morty/shared'
import * as adaptersModule from '@/adapters'
import Packs from '@/pages/Packs'
import { renderWithProviders } from '@/test/testUtils'

function makeCard(id: number, name: string): GameCard {
    return deriveGameCard(
        { id, name, image: `${id}.png`, species: 'Human', gender: 'Male', status: 'Alive' },
        5
    )
}

describe('Packs page', () => {
    afterEach(() => {
        vi.restoreAllMocks()
    })

    it('shows the Earn Portal Fluid link when player cannot afford a pack', () => {
        const profile = { ...createInitialProfile(), portalFluid: 25 }

        renderWithProviders(<Packs />, {
            route: '/packs',
            preloadedState: {
                progression: {
                    profile,
                    lastPackResult: null,
                    status: 'succeeded',
                    error: null
                }
            }
        })

        expect(screen.getByRole('heading', { level: 1, name: 'Portal Booster Packs' })).toBeTruthy()
        expect(
            screen
                .getByRole('link', { name: `Earn Portal Fluid in Battle (25/${PORTAL_PACK_COST} PF)` })
                .getAttribute('href')
        ).toBe('/battle')
    })

    it('opens a pack and reveals pulled cards with NEW and DUP ribbons', async () => {
        const base = createInitialProfile()
        const updatedProfile = { ...base, portalFluid: DUPLICATE_CARD_REFUND }
        const pulledCards = [makeCard(1, 'Rick Sanchez'), makeCard(99, 'Evil Morty')]
        const packResult: OpenPackResult = {
            pulledCardIds: [1, 99],
            newCardIds: [99],
            duplicateCardIds: [1],
            duplicateRefund: DUPLICATE_CARD_REFUND,
            profile: updatedProfile
        }

        const openPackSpy = vi
            .spyOn(adaptersModule.progressionAdapter, 'openPack')
            .mockResolvedValue(packResult)
        vi.spyOn(adaptersModule, 'resolveGameCards').mockResolvedValue(pulledCards)

        renderWithProviders(<Packs />, {
            route: '/packs',
            preloadedState: {
                progression: {
                    profile: base,
                    lastPackResult: null,
                    status: 'succeeded',
                    error: null
                }
            }
        })

        fireEvent.click(
            screen.getByRole('button', { name: `Open Portal Pack (${PORTAL_PACK_COST} PF)` })
        )

        await waitFor(() => expect(openPackSpy).toHaveBeenCalledTimes(1))
        await waitFor(() => expect(screen.getByText('Evil Morty')).toBeTruthy())

        expect(screen.getByText('NEW!')).toBeTruthy()
        expect(screen.getByText(`+${DUPLICATE_CARD_REFUND} PF DUP`)).toBeTruthy()
        expect(screen.getByText(/1 New · 1 Duplicate/i)).toBeTruthy()
    })
})
