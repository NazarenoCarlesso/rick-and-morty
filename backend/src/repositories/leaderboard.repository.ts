import { eq, ne } from 'drizzle-orm'
import {
    computeWinRate,
    normalizeLeaderboardLimit,
    type LeaderboardEntry,
    type LeaderboardSortBy
} from '@rick-and-morty/shared'
import { db } from '../db/client.js'
import { profilesTable, usersTable } from '../db/schema.js'
import { DEFAULT_USER_ID } from './users.repository.js'

function compareEntries(
    a: Omit<LeaderboardEntry, 'rank'>,
    b: Omit<LeaderboardEntry, 'rank'>,
    sortBy: LeaderboardSortBy
): number {
    const primary = b[sortBy] - a[sortBy]
    if (primary !== 0) return primary
    if (b.wins !== a.wins) return b.wins - a.wins
    if (b.bestStreak !== a.bestStreak) return b.bestStreak - a.bestStreak
    return b.portalFluid - a.portalFluid
}

export const leaderboardRepository = {
    async getTop(
        sortBy: LeaderboardSortBy = 'wins',
        limit?: number
    ): Promise<LeaderboardEntry[]> {
        const maxItems = normalizeLeaderboardLimit(limit)

        const rows = await db
            .select({
                userId: usersTable.id,
                displayName: usersTable.displayName,
                avatarUrl: usersTable.avatarUrl,
                wins: profilesTable.wins,
                losses: profilesTable.losses,
                draws: profilesTable.draws,
                bestStreak: profilesTable.bestStreak,
                portalFluid: profilesTable.portalFluid,
                activeDeckIds: profilesTable.activeDeckIds
            })
            .from(profilesTable)
            .innerJoin(usersTable, eq(profilesTable.id, usersTable.id))
            .where(ne(usersTable.id, DEFAULT_USER_ID))

        const computed = rows
            .map((row) => ({
                userId: row.userId,
                displayName: row.displayName,
                avatarUrl: row.avatarUrl,
                wins: row.wins,
                losses: row.losses,
                draws: row.draws,
                winRate: computeWinRate(row.wins, row.losses, row.draws),
                bestStreak: row.bestStreak,
                portalFluid: row.portalFluid,
                activeDeckIds: [...row.activeDeckIds]
            }))
            .sort((a, b) => compareEntries(a, b, sortBy))
            .slice(0, maxItems)

        return computed.map((entry, index) => ({
            rank: index + 1,
            ...entry
        }))
    }
}
