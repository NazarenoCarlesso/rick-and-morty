import { useCallback, useEffect, useState } from 'react'
import { DEFAULT_LEADERBOARD_LIMIT, type LeaderboardEntry } from '@rick-and-morty/shared'
import { leaderboardAdapter } from '@/adapters'

export interface LeaderboardState {
    entries: LeaderboardEntry[]
    loading: boolean
    error: string | null
    refresh: () => void
}

export function useLeaderboard(limit: number = DEFAULT_LEADERBOARD_LIMIT): LeaderboardState {
    const [entries, setEntries] = useState<LeaderboardEntry[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [reloadToken, setReloadToken] = useState(0)

    const refresh = useCallback(() => {
        setReloadToken((prev) => prev + 1)
    }, [])

    useEffect(() => {
        let cancelled = false
        setLoading(true)
        setError(null)

        leaderboardAdapter
            .getLeaderboard('wins', limit)
            .then((data) => {
                if (cancelled) return
                setEntries(data)
            })
            .catch(() => {
                if (cancelled) return
                setError('Could not load leaderboard')
            })
            .finally(() => {
                if (!cancelled) {
                    setLoading(false)
                }
            })

        return () => {
            cancelled = true
        }
    }, [limit, reloadToken])

    return { entries, loading, error, refresh }
}
