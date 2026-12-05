import { fireEvent, screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { LeaderboardEntry, MatchState } from '@rick-and-morty/shared'
import { battleAdapter, leaderboardAdapter } from '@/adapters'
import Leaderboard from '@/pages/Leaderboard'
import { renderWithProviders } from '@/test/testUtils'

const SAMPLE_ENTRIES: LeaderboardEntry[] = [
    {
        rank: 1,
        userId: 'u-1',
        displayName: 'Evil Morty',
        avatarUrl: null,
        wins: 15,
        losses: 2,
        draws: 0,
        winRate: 88,
        bestStreak: 6,
        portalFluid: 800,
        activeDeckIds: [1, 2, 47, 242, 331, 244, 7, 265]
    },
    {
        rank: 2,
        userId: 'u-2',
        displayName: 'Rick C-137',
        avatarUrl: null,
        wins: 10,
        losses: 4,
        draws: 1,
        winRate: 67,
        bestStreak: 4,
        portalFluid: 540,
        activeDeckIds: [1, 2, 3, 4, 5, 47, 242, 331]
    },
    {
        rank: 3,
        userId: 'u-3',
        displayName: 'Birdperson',
        avatarUrl: null,
        wins: 8,
        losses: 3,
        draws: 0,
        winRate: 73,
        bestStreak: 3,
        portalFluid: 420,
        activeDeckIds: [47, 331, 244, 7, 265, 1, 2, 242]
    }
]

describe('Leaderboard page', () => {
    afterEach(() => {
        vi.restoreAllMocks()
    })

    it('renders top 3 podium, standings table, highlights logged-in user, and hides self-challenge', async () => {
        vi.spyOn(leaderboardAdapter, 'getLeaderboard').mockResolvedValue(SAMPLE_ENTRIES)

        renderWithProviders(<Leaderboard />, {
            route: '/leaderboard',
            preloadedState: {
                auth: {
                    user: {
                        id: 'u-2',
                        email: 'rick@citadel.io',
                        displayName: 'Rick C-137',
                        avatarUrl: null
                    },
                    status: 'succeeded',
                    error: null
                }
            }
        })

        expect(await screen.findByText('1ST · CHAMPION')).toBeTruthy()
        expect(screen.getAllByText('Evil Morty').length).toBeGreaterThanOrEqual(1)
        expect(screen.getAllByText('YOU').length).toBeGreaterThanOrEqual(1)
        expect(leaderboardAdapter.getLeaderboard).toHaveBeenCalledWith('wins', 20)

        // 3 players, 1 is current user -> only 2 Challenge buttons
        const challengeButtons = screen.getAllByRole('button', { name: /Challenge/i })
        expect(challengeButtons).toHaveLength(2)
    })

    it('challenges another player with their activeDeckIds and navigates to /battle', async () => {
        vi.spyOn(leaderboardAdapter, 'getLeaderboard').mockResolvedValue(SAMPLE_ENTRIES)
        const createMatchSpy = vi
            .spyOn(battleAdapter, 'createMatch')
            .mockResolvedValue({ id: 'match-1', opponentName: 'Evil Morty' } as MatchState)

        renderWithProviders(
            <Routes>
                <Route path="/leaderboard" element={<Leaderboard />} />
                <Route path="/battle" element={<p>Battle Arena Ready</p>} />
            </Routes>,
            { route: '/leaderboard' }
        )

        const challengeButtons = await screen.findAllByRole('button', { name: /Challenge/i })
        fireEvent.click(challengeButtons[0])

        await waitFor(() => expect(screen.getByText('Battle Arena Ready')).toBeTruthy())
        expect(createMatchSpy).toHaveBeenCalledWith({
            opponentName: 'Evil Morty',
            opponentDeckIds: SAMPLE_ENTRIES[0].activeDeckIds
        })
    })

    it('renders empty state with Enter Arena CTA when no players are ranked', async () => {
        vi.spyOn(leaderboardAdapter, 'getLeaderboard').mockResolvedValue([])

        renderWithProviders(<Leaderboard />, { route: '/leaderboard' })

        expect(await screen.findByText(/No ranked players yet/i)).toBeTruthy()
        expect(screen.getByRole('link', { name: 'Enter Arena' })).toBeTruthy()
    })

    it('renders an error alert when loading fails and retries on Try again', async () => {
        const getLeaderboardSpy = vi
            .spyOn(leaderboardAdapter, 'getLeaderboard')
            .mockRejectedValueOnce(new Error('Network error'))
            .mockResolvedValueOnce(SAMPLE_ENTRIES)

        renderWithProviders(<Leaderboard />, { route: '/leaderboard' })

        const alert = await screen.findByRole('alert')
        expect(alert.textContent).toContain('Could not load leaderboard')

        fireEvent.click(screen.getByRole('button', { name: 'Try again' }))

        expect(await screen.findByText('1ST · CHAMPION')).toBeTruthy()
        expect(getLeaderboardSpy).toHaveBeenCalledTimes(2)
    })

    it('reloads standings when clicking Refresh', async () => {
        const getLeaderboardSpy = vi
            .spyOn(leaderboardAdapter, 'getLeaderboard')
            .mockResolvedValue(SAMPLE_ENTRIES)

        renderWithProviders(<Leaderboard />, { route: '/leaderboard' })

        await screen.findByText('1ST · CHAMPION')
        fireEvent.click(screen.getByRole('button', { name: 'Refresh' }))

        await waitFor(() => expect(getLeaderboardSpy).toHaveBeenCalledTimes(2))
    })
})
