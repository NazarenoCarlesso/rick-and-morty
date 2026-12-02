import { fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
    OPPONENT_PRESETS,
    createInitialProfile,
    createMatch,
    deriveGameCard,
    playTurn,
    surrenderMatch,
    type GameCard
} from '@rick-and-morty/shared'
import { battleAdapter, progressionAdapter } from '@/adapters'
import Battle from '@/pages/Battle'
import { renderWithProviders } from '@/test/testUtils'

function makeDeck(startId: number): GameCard[] {
    return Array.from({ length: 8 }, (_, idx) =>
        deriveGameCard(
            {
                id: startId + idx,
                name: `Fighter ${startId + idx}`,
                image: `${startId + idx}.png`,
                species: 'Human',
                gender: 'Male',
                status: 'Alive'
            },
            idx + 1
        )
    )
}

describe('Battle page', () => {
    afterEach(() => {
        vi.restoreAllMocks()
    })

    it('renders the rival lobby and starts a duel on preset selection', async () => {
        const match = createMatch({
            id: 'match-1',
            playerDeck: makeDeck(1),
            opponentName: OPPONENT_PRESETS[0].name,
            opponentDeck: makeDeck(101)
        })
        const createSpy = vi.spyOn(battleAdapter, 'createMatch').mockResolvedValue(match)

        renderWithProviders(<Battle />, { route: '/battle' })

        expect(screen.getByRole('heading', { level: 1, name: 'Choose Your Rival' })).toBeTruthy()
        expect(screen.getByText(OPPONENT_PRESETS[0].name)).toBeTruthy()

        const startButtons = screen.getAllByRole('button', { name: 'Start Duel' })
        fireEvent.click(startButtons[0])

        await waitFor(() => expect(createSpy).toHaveBeenCalledWith(OPPONENT_PRESETS[0].id))
        await waitFor(() => expect(screen.getByText('Portal Arena Ready')).toBeTruthy())
    })

    it('plays a turn, surrenders to show result modal, and resets on Play Again', async () => {
        const initialMatch = createMatch({
            id: 'match-2',
            playerDeck: makeDeck(1),
            opponentName: 'Citadel of Ricks',
            opponentDeck: makeDeck(101)
        })
        const turnOutput = playTurn(initialMatch, initialMatch.playerDeck[0].id, () => 0.5)
        const surrendered = surrenderMatch(turnOutput.match)

        vi.spyOn(battleAdapter, 'playTurn').mockResolvedValue(turnOutput)
        vi.spyOn(battleAdapter, 'surrenderMatch').mockResolvedValue(surrendered)
        vi.spyOn(progressionAdapter, 'getProfile').mockResolvedValue(createInitialProfile())

        renderWithProviders(<Battle />, {
            route: '/battle',
            preloadedState: {
                battle: {
                    match: initialMatch,
                    lastTurnResult: null,
                    status: 'succeeded',
                    error: null
                }
            }
        })

        expect(screen.getByText('YOU (Active Squad)')).toBeTruthy()
        expect(screen.getByText('RIVAL: Citadel of Ricks')).toBeTruthy()

        fireEvent.click(screen.getByText('Fighter 1'))
        await waitFor(() => expect(screen.getByText(/Turn 1 Clash/i)).toBeTruthy())

        fireEvent.click(screen.getByRole('button', { name: 'Surrender' }))
        await waitFor(() => expect(screen.getByRole('dialog')).toBeTruthy())
        expect(screen.getByText('DEFEAT')).toBeTruthy()
        expect(screen.getByText('Surrendered')).toBeTruthy()

        fireEvent.click(screen.getByRole('button', { name: 'Play Again' }))
        await waitFor(() =>
            expect(screen.getByRole('heading', { level: 1, name: 'Choose Your Rival' })).toBeTruthy()
        )
    })
})
