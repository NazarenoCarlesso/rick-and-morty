import { Link } from 'react-router'
import { motion, useReducedMotion, type Transition } from 'motion/react'
import { calculateMatchReward, type MatchState } from '@rick-and-morty/shared'
import { BoltIcon, LocalFireDepartmentIcon, ReplayIcon } from '@/components'
import { cn } from '@/utils'

const MODAL_INITIAL = { opacity: 0, scale: 0.94 } as const
const MODAL_ANIMATE = { opacity: 1, scale: 1 } as const
const TITLE_INITIAL = { opacity: 0, scale: 0.62, y: 12 } as const
const TITLE_ANIMATE = { opacity: 1, scale: 1, y: 0 } as const
const TITLE_SPRING: Transition = { type: 'spring', stiffness: 320, damping: 18, delay: 0.08 }
const REWARD_INITIAL = { opacity: 0, y: 10 } as const
const REWARD_ANIMATE = { opacity: 1, y: 0 } as const

export interface BattleResultModalProps {
    match: MatchState
    currentStreak: number
    onReset: () => void
}

export default function BattleResultModal({
    match,
    currentStreak,
    onReset
}: BattleResultModalProps) {
    const shouldReduceMotion = Boolean(useReducedMotion())
    const outcome = match.winner ?? 'draw'
    const isHotStreak = currentStreak >= 5

    const rewardSummary = match.winner
        ? calculateMatchReward(match.winner, currentStreak, match.endReason ?? undefined)
        : null

    const endReasonLabel =
        match.endReason === 'ko'
            ? 'KO Finish'
            : match.endReason === 'surrender'
                ? 'Surrendered'
                : 'Deck Exhausted · Turn 8'

    const badgeClassName = cn(
        'home-card-badge',
        outcome === 'opponent' && 'home-card-badge-danger',
        outcome === 'player' && 'home-card-badge-gold'
    )

    const outcomeLabel =
        outcome === 'player' ? 'VICTORY' : outcome === 'opponent' ? 'DEFEAT' : 'DRAW'

    const outcomeAnimationClass =
        outcome === 'player'
            ? 'battle-victory-float'
            : outcome === 'opponent'
                ? 'battle-defeat-pulse'
                : 'battle-draw-pulse'

    const modalTransition: Transition = {
        duration: shouldReduceMotion ? 0 : 0.24,
        ease: 'easeOut'
    }
    const rewardTransition: Transition = {
        duration: shouldReduceMotion ? 0 : 0.25,
        delay: shouldReduceMotion ? 0 : 0.22
    }

    return (
        <div className="battle-modal-backdrop" role="dialog" aria-modal="true">
            <motion.div
                className={cn('glass battle-modal', `battle-modal-${outcome}`)}
                initial={shouldReduceMotion ? false : MODAL_INITIAL}
                animate={MODAL_ANIMATE}
                transition={modalTransition}
            >
                <span className={badgeClassName} style={{ alignSelf: 'center' }}>
                    {endReasonLabel}
                </span>

                <motion.h2
                    className={cn('wm battle-finish-title', `battle-finish-${outcome}`)}
                    initial={shouldReduceMotion ? false : TITLE_INITIAL}
                    animate={TITLE_ANIMATE}
                    transition={shouldReduceMotion ? { duration: 0 } : TITLE_SPRING}
                >
                    <span className={outcomeAnimationClass}>{outcomeLabel}</span>
                </motion.h2>

                <p className="home-card-meta" style={{ fontSize: 14 }}>
                    Final HP: You {match.playerHp} HP vs {match.opponentName} {match.opponentHp} HP
                </p>

                {rewardSummary && (
                    <motion.div
                        className="battle-reward-box"
                        initial={shouldReduceMotion ? false : REWARD_INITIAL}
                        animate={REWARD_ANIMATE}
                        transition={rewardTransition}
                    >
                        <span>Match Reward</span>
                        <div className="battle-reward-values">
                            <strong className="battle-reward-base">
                                +{rewardSummary.baseReward} PF
                            </strong>
                            {rewardSummary.streakBonus > 0 && (
                                <span
                                    className={cn(
                                        'battle-streak-bonus',
                                        isHotStreak
                                            ? 'battle-streak-bonus-hot'
                                            : 'battle-streak-bonus-warm'
                                    )}
                                >
                                    {isHotStreak ? (
                                        <LocalFireDepartmentIcon className="battle-streak-bonus-icon" />
                                    ) : (
                                        <BoltIcon className="battle-streak-bonus-icon" />
                                    )}
                                    <span>+{rewardSummary.streakBonus} PF Streak Bonus</span>
                                </span>
                            )}
                        </div>
                    </motion.div>
                )}

                <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
                    <button type="button" className="btn" onClick={onReset}>
                        <ReplayIcon size={20} />
                        <span>Play Again</span>
                    </button>
                    <Link className="btn g" to="/packs" onClick={onReset}>
                        Open Packs
                    </Link>
                </div>
            </motion.div>
        </div>
    )
}
