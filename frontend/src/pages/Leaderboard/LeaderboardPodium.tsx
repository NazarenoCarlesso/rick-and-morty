import { m, useReducedMotion } from 'motion/react'
import type { LeaderboardEntry } from '@rick-and-morty/shared'
import { PersonIcon } from '@/components'
import { useTranslation } from '@/i18n'
import { cn } from '@/utils'

export interface LeaderboardPodiumProps {
    entries: LeaderboardEntry[]
    currentUserId: string | null
}

const CARD_INITIAL = { opacity: 0, y: 14 } as const
const CARD_ANIMATE = { opacity: 1, y: 0 } as const
const CARD_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

export default function LeaderboardPodium({ entries, currentUserId }: LeaderboardPodiumProps) {
    const { t } = useTranslation()
    const shouldReduceMotion = Boolean(useReducedMotion())
    const topThree = entries.slice(0, 3)

    if (topThree.length === 0) return null

    const medalLabels: Record<number, string> = {
        1: t.leaderboard.medal1,
        2: t.leaderboard.medal2,
        3: t.leaderboard.medal3
    }

    return (
        <section className="lb-podium" aria-label="Top 3 players">
            {topThree.map((entry, index) => {
                const isMe = currentUserId !== null && entry.userId === currentUserId
                return (
                    <m.article
                        key={entry.userId}
                        className={cn(
                            'glass lb-podium-card',
                            `lb-rank-${entry.rank}`,
                            isMe && 'is-me'
                        )}
                        initial={shouldReduceMotion ? false : CARD_INITIAL}
                        animate={CARD_ANIMATE}
                        transition={{
                            duration: shouldReduceMotion ? 0 : 0.26,
                            delay: shouldReduceMotion ? 0 : index * 0.06,
                            ease: CARD_EASE
                        }}
                    >
                        <div className="lb-podium-top">
                            <span className="lb-medal-badge">
                                {medalLabels[entry.rank] ?? `#${entry.rank}`}
                            </span>
                            {isMe && <span className="lb-you-badge">{t.leaderboard.you}</span>}
                        </div>

                        <div className="lb-podium-identity">
                            {entry.avatarUrl ? (
                                <img
                                    src={entry.avatarUrl}
                                    alt=""
                                    className="lb-podium-avatar"
                                    referrerPolicy="no-referrer"
                                />
                            ) : (
                                <span className="lb-podium-avatar-fallback" aria-hidden="true">
                                    <PersonIcon size={22} />
                                </span>
                            )}
                            <h2 className="lb-podium-name">{entry.displayName}</h2>
                        </div>

                        <div className="lb-podium-wins">
                            <span className="lb-podium-wins-value">{entry.wins}</span>
                            <span className="lb-podium-wins-label">
                                {entry.wins === 1 ? t.nav.win : t.nav.wins}
                            </span>
                        </div>

                        <div className="lb-podium-meta">
                            <span>{entry.winRate}% WR</span>
                            <span>·</span>
                            <span>
                                {entry.bestStreak} {t.leaderboard.colBestStreak}
                            </span>
                            <span>·</span>
                            <span>{entry.portalFluid} PF</span>
                        </div>
                    </m.article>
                )
            })}
        </section>
    )
}
