import { collection, getDocs } from 'firebase/firestore'
import {
    STARTER_DECK_IDS,
    computeWinRate,
    normalizeLeaderboardLimit,
    type LeaderboardAdapter,
    type LeaderboardEntry,
    type LeaderboardSortBy
} from '@rick-and-morty/shared'
import { getFirebaseServices } from './firebaseClient'

interface FirestoreProfileDoc {
    displayName?: string
    avatarUrl?: string | null
    wins?: number
    losses?: number
    draws?: number
    bestStreak?: number
    portalFluid?: number
    activeDeckIds?: number[]
}

function compareByWins(
    a: Omit<LeaderboardEntry, 'rank'>,
    b: Omit<LeaderboardEntry, 'rank'>
): number {
    if (b.wins !== a.wins) return b.wins - a.wins
    if (b.bestStreak !== a.bestStreak) return b.bestStreak - a.bestStreak
    return b.portalFluid - a.portalFluid
}

export function createFirebaseLeaderboardAdapter(): LeaderboardAdapter {
    return {
        async getLeaderboard(
            _sortBy: LeaderboardSortBy = 'wins',
            limit?: number
        ): Promise<LeaderboardEntry[]> {
            const maxItems = normalizeLeaderboardLimit(limit)
            const { db } = getFirebaseServices()
            const snap = await getDocs(collection(db, 'profiles'))

            const entries: Omit<LeaderboardEntry, 'rank'>[] = snap.docs.map((docSnap) => {
                const data = docSnap.data() as FirestoreProfileDoc
                const wins = typeof data.wins === 'number' ? data.wins : 0
                const losses = typeof data.losses === 'number' ? data.losses : 0
                const draws = typeof data.draws === 'number' ? data.draws : 0
                return {
                    userId: docSnap.id,
                    displayName:
                        typeof data.displayName === 'string' && data.displayName.trim()
                            ? data.displayName.trim()
                            : 'Multiverse Traveler',
                    avatarUrl: typeof data.avatarUrl === 'string' ? data.avatarUrl : null,
                    wins,
                    losses,
                    draws,
                    winRate: computeWinRate(wins, losses, draws),
                    bestStreak: typeof data.bestStreak === 'number' ? data.bestStreak : 0,
                    portalFluid: typeof data.portalFluid === 'number' ? data.portalFluid : 0,
                    activeDeckIds:
                        Array.isArray(data.activeDeckIds) && data.activeDeckIds.length === 8
                            ? [...data.activeDeckIds]
                            : [...STARTER_DECK_IDS]
                }
            })

            return entries
                .sort(compareByWins)
                .slice(0, maxItems)
                .map((entry, index) => ({
                    rank: index + 1,
                    ...entry
                }))
        }
    }
}
