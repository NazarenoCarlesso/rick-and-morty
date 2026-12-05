import { describe, expect, it, vi } from 'vitest'
import { createInitialProfile, type ProgressionAdapter } from '@rick-and-morty/shared'
import type { HttpClient } from '@/adapters/httpClient'
import { createHttpLeaderboardAdapter } from '@/adapters/leaderboard/httpLeaderboardAdapter'
import { createLocalLeaderboardAdapter } from '@/adapters/leaderboard/localLeaderboardAdapter'

describe('Leaderboard adapters', () => {
    it('httpLeaderboardAdapter requests /api/leaderboard with normalized query params', async () => {
        const get = vi.fn().mockResolvedValue([])
        const httpClient = { get } as unknown as HttpClient
        const adapter = createHttpLeaderboardAdapter(httpClient)

        await adapter.getLeaderboard('wins', 10)
        expect(get).toHaveBeenCalledWith('/api/leaderboard?sortBy=wins&limit=10')
    })

    it('localLeaderboardAdapter ranks deterministically by wins and includes local player when active', async () => {
        const base = createInitialProfile()
        const progression = {
            getProfile: vi.fn().mockResolvedValue({
                ...base,
                portalFluid: 999,
                stats: { wins: 25, losses: 1, draws: 0, currentStreak: 10, bestStreak: 10 }
            })
        } as unknown as ProgressionAdapter

        const adapter = createLocalLeaderboardAdapter({ progression })
        const entries = await adapter.getLeaderboard('wins', 10)

        expect(entries[0].userId).toBe('local-player')
        expect(entries[0].rank).toBe(1)
        expect(entries[0].wins).toBe(25)
        expect(entries[0].activeDeckIds).toHaveLength(8)
        expect(entries[1].rank).toBe(2)
        expect(entries[1].wins).toBeGreaterThanOrEqual(entries[2].wins)
    })

    it('localLeaderboardAdapter omits local player when no matches have been played', async () => {
        const progression = {
            getProfile: vi.fn().mockResolvedValue(createInitialProfile())
        } as unknown as ProgressionAdapter

        const adapter = createLocalLeaderboardAdapter({ progression })
        const entries = await adapter.getLeaderboard('wins', 10)

        expect(entries.some((e) => e.userId === 'local-player')).toBe(false)
        expect(entries.length).toBe(4)
    })
})
