import { motion, type Transition } from 'motion/react'
import { STARTING_HP, type MatchState } from '@rick-and-morty/shared'
import { PersonIcon, SmartToyIcon } from '@/components'
import { cn } from '@/utils'

const HP_PULSE_ANIMATE = { scale: [1, 1.24, 1] }
const HP_STATIC_ANIMATE = { scale: 1 }
const HP_TRANSITION: Transition = { duration: 0.32, ease: 'easeOut' }

export interface HpCardProps {
    side: 'player' | 'opponent'
    label: string
    hp: number
    synergies: MatchState['playerSynergies']
    carryOverBonus?: number
    shouldReduceMotion: boolean
}

export default function HpCard({
    side,
    label,
    hp,
    synergies,
    carryOverBonus = 0,
    shouldReduceMotion
}: HpCardProps) {
    const isPlayer = side === 'player'
    const hpPct = Math.round((hp / STARTING_HP) * 100)
    const hpAnimate =
        shouldReduceMotion || hp === STARTING_HP ? HP_STATIC_ANIMATE : HP_PULSE_ANIMATE

    const cardClass = cn(
        'glass battle-hp-card',
        isPlayer ? 'battle-hp-card-player' : 'battle-hp-card-opponent'
    )
    const sideClass = cn('battle-side-name', isPlayer ? 'battle-side-player' : 'battle-side-opponent')
    const synergiesRowClass = cn('battle-synergies-row', !isPlayer && 'battle-synergies-row-right')

    const sideBadge = (
        <span className={sideClass}>
            {isPlayer ? (
                <PersonIcon className="battle-side-icon" />
            ) : (
                <SmartToyIcon className="battle-side-icon" />
            )}
            <span>{label}</span>
        </span>
    )

    const hpBadge = (
        <motion.span
            key={`${side}-${hp}`}
            className={isPlayer ? 'battle-score-player' : 'battle-score-opponent'}
            initial={false}
            animate={hpAnimate}
            transition={HP_TRANSITION}
        >
            {hp} / {STARTING_HP} HP
        </motion.span>
    )

    return (
        <div className={cardClass}>
            <div className="battle-hp-top">
                {isPlayer ? (
                    <>
                        {sideBadge}
                        {hpBadge}
                    </>
                ) : (
                    <>
                        {hpBadge}
                        {sideBadge}
                    </>
                )}
            </div>

            <div className="battle-hp-bar">
                <div
                    className={isPlayer ? 'battle-hp-fill-player' : 'battle-hp-fill-opponent'}
                    style={{ width: `${hpPct}%` }}
                />
            </div>

            <div className={synergiesRowClass}>
                {synergies.map((syn) => (
                    <span
                        key={syn.id}
                        className={cn(
                            'battle-syn-tag',
                            syn.type === 'origin'
                                ? 'battle-syn-origin'
                                : !isPlayer && 'battle-syn-opponent'
                        )}
                    >
                        {syn.label}
                    </span>
                ))}
                {isPlayer && carryOverBonus > 0 && (
                    <span className="battle-syn-tag battle-syn-origin">
                        Last Breath +{carryOverBonus} PWR Next
                    </span>
                )}
            </div>
        </div>
    )
}
