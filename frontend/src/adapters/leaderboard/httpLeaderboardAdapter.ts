import {
    normalizeLeaderboardLimit,
    type LeaderboardAdapter,
    type LeaderboardEntry,
    type LeaderboardSortBy
} from '@rick-and-morty/shared'
import type { HttpClient } from '../httpClient'

export function createHttpLeaderboardAdapter(httpClient: HttpClient): LeaderboardAdapter {
    return {
        async getLeaderboard(
            sortBy: LeaderboardSortBy = 'wins',
            limit?: number
        ): Promise<LeaderboardEntry[]> {
            const params = new URLSearchParams({
                sortBy,
                limit: String(normalizeLeaderboardLimit(limit))
            })
            return httpClient.get<LeaderboardEntry[]>(`/api/leaderboard?${params.toString()}`)
        }
    }
}
