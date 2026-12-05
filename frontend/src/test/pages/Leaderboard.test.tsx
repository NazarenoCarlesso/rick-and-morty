import { screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { leaderboardAdapter } from '@/adapters'
import Leaderboard from '@/pages/Leaderboard'
import { renderWithProviders } from '@/test/testUtils'

describe('Leaderboard page', () => {
    afterEach(() => {
        vi.restoreAllMocks()
    })

    it('renders top 3 podium, standings table, and highlights the logged-in user', async () => {
        vi.spyOn(leaderboardAdapter, 'getLeaderboard').mockResolvedValue([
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
                portalFluid: 800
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
                portalFluid: 540
            }
        ])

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
    })

    it('renders an error alert when loading fails', async () => {
        vi.spyOn(leaderboardAdapter, 'getLeaderboard').mockRejectedValue(
            new Error('Network error')
        )

        renderWithProviders(<Leaderboard />, { route: '/leaderboard' })

        const alert = await screen.findByRole('alert')
        expect(alert.textContent).toContain('Could not load leaderboard')
    })
})
