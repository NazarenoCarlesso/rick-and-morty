export type LeaderboardSortBy = 'wins' | 'bestStreak' | 'portalFluid' | 'winRate'

export interface LeaderboardEntry {
    rank: number
    userId: string
    displayName: string
    avatarUrl: string | null
    wins: number
    losses: number
    draws: number
    winRate: number
    bestStreak: number
    portalFluid: number
    activeDeckIds: number[]
}

export interface LeaderboardAdapter {
    getLeaderboard(sortBy?: LeaderboardSortBy, limit?: number): Promise<LeaderboardEntry[]>
}
