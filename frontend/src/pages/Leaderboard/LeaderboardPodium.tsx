import { m, useReducedMotion } from 'motion/react'
import type { LeaderboardEntry } from '@rick-and-morty/shared'
import { PersonIcon } from '@/components'
import { cn } from '@/utils'

export interface LeaderboardPodiumProps {
    entries: LeaderboardEntry[]
    currentUserId: string | null
}

const CARD_INITIAL = { opacity: 0, y: 14 } as const
const CARD_ANIMATE = { opacity: 1, y: 0 } as const
const CARD_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

const MEDAL_LABELS: Record<number, string> = {
    1: '1ST · CHAMPION',
    2: '2ND · RUNNER-UP',
    3: '3RD · CONTENDER'
}

export default function LeaderboardPodium({ entries, currentUserId }: LeaderboardPodiumProps) {
    const shouldReduceMotion = Boolean(useReducedMotion())
    const topThree = entries.slice(0, 3)

    if (topThree.length === 0) return null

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
                                {MEDAL_LABELS[entry.rank] ?? `#${entry.rank}`}
                            </span>
                            {isMe && <span className="lb-you-badge">YOU</span>}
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
                                {entry.wins === 1 ? 'WIN' : 'WINS'}
                            </span>
                        </div>

                        <div className="lb-podium-meta">
                            <span>{entry.winRate}% WR</span>
                            <span>·</span>
                            <span>{entry.bestStreak} Best Streak</span>
                            <span>·</span>
                            <span>{entry.portalFluid} PF</span>
                        </div>
                    </m.article>
                )
            })}
        </section>
    )
}
