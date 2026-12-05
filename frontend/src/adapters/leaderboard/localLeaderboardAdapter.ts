import {
    OPPONENT_PRESETS,
    STARTER_DECK_IDS,
    computeWinRate,
    normalizeLeaderboardLimit,
    type LeaderboardAdapter,
    type LeaderboardEntry,
    type LeaderboardSortBy,
    type ProgressionAdapter
} from '@rick-and-morty/shared'

const DEMO_PLAYERS: readonly Omit<LeaderboardEntry, 'rank' | 'winRate'>[] = [
    {
        userId: 'demo-evil-morty',
        displayName: 'Evil Morty',
        avatarUrl: 'https://rickandmortyapi.com/api/character/avatar/118.jpeg',
        wins: 18,
        losses: 3,
        draws: 1,
        bestStreak: 7,
        portalFluid: 940,
        activeDeckIds: [...(OPPONENT_PRESETS[0]?.cardIds ?? STARTER_DECK_IDS)]
    },
    {
        userId: 'demo-rick-c137',
        displayName: 'Rick C-137',
        avatarUrl: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
        wins: 14,
        losses: 5,
        draws: 0,
        bestStreak: 5,
        portalFluid: 720,
        activeDeckIds: [...STARTER_DECK_IDS]
    },
    {
        userId: 'demo-birdperson',
        displayName: 'Birdperson',
        avatarUrl: 'https://rickandmortyapi.com/api/character/avatar/47.jpeg',
        wins: 11,
        losses: 4,
        draws: 2,
        bestStreak: 4,
        portalFluid: 580,
        activeDeckIds: [...(OPPONENT_PRESETS[1]?.cardIds ?? STARTER_DECK_IDS)]
    },
    {
        userId: 'demo-squanchy',
        displayName: 'Squanchy',
        avatarUrl: 'https://rickandmortyapi.com/api/character/avatar/331.jpeg',
        wins: 7,
        losses: 6,
        draws: 1,
        bestStreak: 3,
        portalFluid: 360,
        activeDeckIds: [...(OPPONENT_PRESETS[2]?.cardIds ?? STARTER_DECK_IDS)]
    }
]

function compareByWins(
    a: Omit<LeaderboardEntry, 'rank'>,
    b: Omit<LeaderboardEntry, 'rank'>
): number {
    if (b.wins !== a.wins) return b.wins - a.wins
    if (b.bestStreak !== a.bestStreak) return b.bestStreak - a.bestStreak
    return b.portalFluid - a.portalFluid
}

export function createLocalLeaderboardAdapter({
    progression
}: {
    progression: ProgressionAdapter
}): LeaderboardAdapter {
    return {
        async getLeaderboard(
            _sortBy: LeaderboardSortBy = 'wins',
            limit?: number
        ): Promise<LeaderboardEntry[]> {
            const maxItems = normalizeLeaderboardLimit(limit)
            const profile = await progression.getProfile()

            const candidates: Omit<LeaderboardEntry, 'rank'>[] = DEMO_PLAYERS.map((player) => ({
                ...player,
                winRate: computeWinRate(player.wins, player.losses, player.draws)
            }))

            const totalMatches =
                profile.stats.wins + profile.stats.losses + profile.stats.draws
            if (totalMatches > 0) {
                candidates.push({
                    userId: 'local-player',
                    displayName: 'You (Local)',
                    avatarUrl: null,
                    wins: profile.stats.wins,
                    losses: profile.stats.losses,
                    draws: profile.stats.draws,
                    winRate: computeWinRate(
                        profile.stats.wins,
                        profile.stats.losses,
                        profile.stats.draws
                    ),
                    bestStreak: profile.stats.bestStreak,
                    portalFluid: profile.portalFluid,
                    activeDeckIds: [...profile.activeDeckIds]
                })
            }

            return candidates
                .sort(compareByWins)
                .slice(0, maxItems)
                .map((entry, index) => ({
                    rank: index + 1,
                    ...entry
                }))
        }
    }
}
