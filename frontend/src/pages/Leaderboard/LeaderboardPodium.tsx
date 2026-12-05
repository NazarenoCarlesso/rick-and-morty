import { m, useReducedMotion, type Variants } from 'motion/react'
import type { LeaderboardEntry } from '@rick-and-morty/shared'
import { PersonIcon } from '@/components'
import { cn } from '@/utils'

export interface LeaderboardPodiumProps {
    entries: LeaderboardEntry[]
    currentUserId: string | null
}

const PODIUM_VARIANTS: Variants = {
    hidden: { opacity: 0, y: 16 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
    }
}

const MEDAL_LABELS: Record<number, string> = {
    1: '1ST · CHAMPION',
    2: '2ND · RUNNER-UP',
    3: '3RD · CONTENDER'
}

export default function LeaderboardPodium({ entries, currentUserId }: LeaderboardPodiumProps) {
    const shouldReduceMotion = useReducedMotion()
    const topThree = entries.slice(0, 3)

    if (topThree.length === 0) return null

    return (
        <m.section
            className="lb-podium"
            aria-label="Top 3 players"
            variants={PODIUM_VARIANTS}
            initial={shouldReduceMotion ? false : 'hidden'}
            animate="visible"
        >
            {topThree.map((entry) => {
                const isMe = currentUserId !== null && entry.userId === currentUserId
                return (
                    <article
                        key={entry.userId}
                        className={cn(
                            'glass lb-podium-card',
                            `lb-rank-${entry.rank}`,
                            isMe && 'is-me'
                        )}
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
                    </article>
                )
            })}
        </m.section>
    )
}
