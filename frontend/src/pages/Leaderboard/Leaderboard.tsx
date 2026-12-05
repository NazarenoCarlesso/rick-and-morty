import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { AnimatePresence, m, useReducedMotion } from 'motion/react'
import type { LeaderboardEntry } from '@rick-and-morty/shared'
import {
    CrossedSwordsIcon,
    PageHeader,
    PersonIcon,
    ReplayIcon,
    type PageHeaderRule
} from '@/components'
import { useLeaderboard } from '@/hooks'
import { startBattleMatch, useAppDispatch, useAppSelector } from '@/redux'
import { cn } from '@/utils'
import '@/styles/pages/leaderboard.css'
import LeaderboardPodium from './LeaderboardPodium'
import LeaderboardSkeleton from './LeaderboardSkeleton'

const LEADERBOARD_RULES: PageHeaderRule[] = [
    { label: 'Ranked By', value: 'Total Wins', color: '#39ff88' },
    { label: 'Tiebreaker', value: 'Best Streak · Portal Fluid', color: '#7dd3fc' }
]

const TABLE_INITIAL = { opacity: 0, y: 14 } as const
const TABLE_ANIMATE = { opacity: 1, y: 0 } as const
const TABLE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

export default function Leaderboard() {
    const navigate = useNavigate()
    const dispatch = useAppDispatch()
    const shouldReduceMotion = Boolean(useReducedMotion())
    const currentUser = useAppSelector((state) => state.auth.user)
    const { entries, loading, error, refresh } = useLeaderboard()
    const [challengingId, setChallengingId] = useState<string | null>(null)

    const currentUserId = currentUser?.id ?? null

    const handleChallenge = async (entry: LeaderboardEntry): Promise<void> => {
        if (challengingId || entry.activeDeckIds.length === 0) return
        setChallengingId(entry.userId)
        try {
            const action = await dispatch(
                startBattleMatch({
                    opponentName: entry.displayName,
                    opponentDeckIds: entry.activeDeckIds
                })
            )
            if (startBattleMatch.fulfilled.match(action)) {
                navigate('/battle')
            }
        } finally {
            setChallengingId(null)
        }
    }

    return (
        <main className="r lb-page">
            <div className="lb-inner">
                <PageHeader
                    eyebrow="Citadel Hall of Fame"
                    title="Multiverse Ranking"
                    rules={LEADERBOARD_RULES}
                />

                <div className="lb-toolbar">
                    <span className="lb-count">
                        {loading && entries.length === 0
                            ? 'Loading standings...'
                            : `${entries.length} ${entries.length === 1 ? 'Ranked Player' : 'Ranked Players'}`}
                    </span>
                    <button
                        type="button"
                        className="btn g lb-refresh-btn"
                        disabled={loading}
                        onClick={refresh}
                    >
                        <ReplayIcon size={15} />
                        <span>{loading ? 'Refreshing...' : 'Refresh'}</span>
                    </button>
                </div>

                <AnimatePresence mode="wait" initial={false}>
                    {loading && entries.length === 0 ? (
                        <LeaderboardSkeleton key="lb-skeleton" />
                    ) : error ? (
                        <m.section
                            key="lb-error"
                            className="glass lb-state-box"
                            role="alert"
                            initial={shouldReduceMotion ? false : TABLE_INITIAL}
                            animate={TABLE_ANIMATE}
                            exit={{ opacity: 0 }}
                            transition={{ duration: shouldReduceMotion ? 0 : 0.18 }}
                        >
                            <p className="lb-state-text lb-state-error">{error}</p>
                            <button type="button" className="btn" onClick={refresh}>
                                Try again
                            </button>
                        </m.section>
                    ) : entries.length === 0 ? (
                        <m.section
                            key="lb-empty"
                            className="glass lb-state-box"
                            initial={shouldReduceMotion ? false : TABLE_INITIAL}
                            animate={TABLE_ANIMATE}
                            exit={{ opacity: 0 }}
                            transition={{ duration: shouldReduceMotion ? 0 : 0.18 }}
                        >
                            <p className="lb-state-text">
                                No ranked players yet. Play a battle to claim #1!
                            </p>
                            <Link className="btn" to="/battle">
                                Enter Arena
                            </Link>
                        </m.section>
                    ) : (
                        <m.div
                            key="lb-content"
                            className="lb-content-stack"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: shouldReduceMotion ? 0 : 0.18 }}
                        >
                            <LeaderboardPodium entries={entries} currentUserId={currentUserId} />

                            <m.section
                                className="glass lb-table-card"
                                aria-label="Full standings"
                                initial={shouldReduceMotion ? false : TABLE_INITIAL}
                                animate={TABLE_ANIMATE}
                                transition={{
                                    duration: shouldReduceMotion ? 0 : 0.28,
                                    delay: shouldReduceMotion ? 0 : 0.14,
                                    ease: TABLE_EASE
                                }}
                            >
                            <div className="lb-table-scroll">
                                <table className="lb-table">
                                    <thead>
                                        <tr>
                                            <th scope="col">#</th>
                                            <th scope="col">Player</th>
                                            <th scope="col">Wins</th>
                                            <th scope="col">W / L / D</th>
                                            <th scope="col">Win Rate</th>
                                            <th scope="col">Best Streak</th>
                                            <th scope="col">Portal Fluid</th>
                                            <th scope="col" className="lb-col-action-head">
                                                Duel
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {entries.map((entry) => {
                                            const isMe =
                                                currentUserId !== null &&
                                                entry.userId === currentUserId
                                            return (
                                                <tr
                                                    key={entry.userId}
                                                    className={cn(isMe && 'is-me')}
                                                >
                                                    <td className="lb-col-rank">#{entry.rank}</td>
                                                    <td className="lb-col-player">
                                                        {entry.avatarUrl ? (
                                                            <img
                                                                src={entry.avatarUrl}
                                                                alt=""
                                                                className="lb-row-avatar"
                                                                referrerPolicy="no-referrer"
                                                            />
                                                        ) : (
                                                            <span
                                                                className="lb-row-avatar-fallback"
                                                                aria-hidden="true"
                                                            >
                                                                <PersonIcon size={14} />
                                                            </span>
                                                        )}
                                                        <span
                                                            className="lb-row-name"
                                                            title={entry.displayName}
                                                        >
                                                            {entry.displayName}
                                                        </span>
                                                        {isMe && (
                                                            <span className="lb-you-badge">YOU</span>
                                                        )}
                                                    </td>
                                                    <td className="lb-col-wins">{entry.wins}</td>
                                                    <td className="lb-col-record">
                                                        {entry.wins} / {entry.losses} / {entry.draws}
                                                    </td>
                                                    <td className="lb-col-num">{entry.winRate}%</td>
                                                    <td className="lb-col-num">{entry.bestStreak}</td>
                                                    <td className="lb-col-pf">
                                                        {entry.portalFluid} PF
                                                    </td>
                                                    <td className="lb-col-action">
                                                        {!isMe && entry.activeDeckIds.length > 0 ? (
                                                            <button
                                                                type="button"
                                                                className={cn(
                                                                    'btn g lb-challenge-btn',
                                                                    challengingId === entry.userId &&
                                                                        'is-loading'
                                                                )}
                                                                disabled={
                                                                    challengingId === entry.userId
                                                                }
                                                                onClick={() => handleChallenge(entry)}
                                                            >
                                                                <CrossedSwordsIcon size={13} />
                                                                <span>
                                                                    {challengingId === entry.userId
                                                                        ? 'Starting...'
                                                                        : 'Challenge'}
                                                                </span>
                                                            </button>
                                                        ) : (
                                                            <span className="lb-action-muted">
                                                                —
                                                            </span>
                                                        )}
                                                    </td>
                                                </tr>
                                            )
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </m.section>
                    </m.div>
                )}
                </AnimatePresence>
            </div>
        </main>
    )
}
