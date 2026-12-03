import type { LeaderboardSortBy } from './types.js'

export const DEFAULT_LEADERBOARD_LIMIT = 20
export const MAX_LEADERBOARD_LIMIT = 50

const VALID_SORT_FIELDS = new Set<LeaderboardSortBy>([
    'wins',
    'bestStreak',
    'portalFluid',
    'winRate'
])

export function isValidLeaderboardSortBy(value: unknown): value is LeaderboardSortBy {
    return typeof value === 'string' && VALID_SORT_FIELDS.has(value as LeaderboardSortBy)
}

export function normalizeLeaderboardLimit(limit?: number): number {
    if (typeof limit !== 'number' || !Number.isFinite(limit)) {
        return DEFAULT_LEADERBOARD_LIMIT
    }
    return Math.min(MAX_LEADERBOARD_LIMIT, Math.max(1, Math.floor(limit)))
}

export function computeWinRate(wins: number, losses: number, draws: number): number {
    const total = wins + losses + draws
    if (total <= 0) return 0
    return Math.round((wins / total) * 100)
}
