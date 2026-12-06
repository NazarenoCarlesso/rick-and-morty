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
import { useTranslation } from '@/i18n'
import { startBattleMatch, useAppDispatch, useAppSelector } from '@/redux'
import { cn } from '@/utils'
import '@/styles/pages/leaderboard.css'
import LeaderboardPodium from './LeaderboardPodium'
import LeaderboardSkeleton from './LeaderboardSkeleton'

const TABLE_INITIAL = { opacity: 0, y: 14 } as const
const TABLE_ANIMATE = { opacity: 1, y: 0 } as const
const TABLE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

export default function Leaderboard() {
    const navigate = useNavigate()
    const dispatch = useAppDispatch()
    const { t } = useTranslation()
    const shouldReduceMotion = Boolean(useReducedMotion())
    const currentUser = useAppSelector((state) => state.auth.user)
    const { entries, loading, error, refresh } = useLeaderboard()
    const [challengingId, setChallengingId] = useState<string | null>(null)

    const currentUserId = currentUser?.id ?? null

    const leaderboardRules: PageHeaderRule[] = [
        { label: t.leaderboard.ruleRankedBy, value: t.leaderboard.ruleRankedByVal, color: '#39ff88' },
        {
            label: t.leaderboard.ruleTiebreaker,
            value: t.leaderboard.ruleTiebreakerVal,
            color: '#7dd3fc'
        }
    ]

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
                    eyebrow={t.leaderboard.eyebrow}
                    title={t.leaderboard.title}
                    rules={leaderboardRules}
                />

                <div className="lb-toolbar">
                    <span className="lb-count">
                        {loading && entries.length === 0
                            ? t.leaderboard.loadingStandings
                            : `${entries.length} ${entries.length === 1 ? t.leaderboard.rankedPlayer : t.leaderboard.rankedPlayers}`}
                    </span>
                    <button
                        type="button"
                        className="btn g lb-refresh-btn"
                        disabled={loading}
                        onClick={refresh}
                    >
                        <ReplayIcon size={15} />
                        <span>{loading ? t.leaderboard.refreshing : t.leaderboard.refresh}</span>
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
                                            <th scope="col">{t.leaderboard.colPlayer}</th>
                                            <th scope="col">{t.leaderboard.colWins}</th>
                                            <th scope="col">{t.leaderboard.colRecord}</th>
                                            <th scope="col">{t.leaderboard.colWinRate}</th>
                                            <th scope="col">{t.leaderboard.colBestStreak}</th>
                                            <th scope="col">{t.leaderboard.colPortalFluid}</th>
                                            <th scope="col" className="lb-col-action-head">
                                                {t.leaderboard.colDuel}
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
                                                            <span className="lb-you-badge">
                                                                {t.leaderboard.you}
                                                            </span>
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
                                                                        ? t.leaderboard.starting
                                                                        : t.leaderboard.challenge}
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
