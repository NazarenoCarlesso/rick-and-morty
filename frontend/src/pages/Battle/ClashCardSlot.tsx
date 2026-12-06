import { m, type Transition } from 'motion/react'
import type { TurnResult } from '@rick-and-morty/shared'
import { GameCard } from '@/components'
import { useTranslation } from '@/i18n'
import { cn } from '@/utils'

const CLASH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

export interface ClashCardSlotProps {
    side: 'player' | 'opponent'
    turnResult: TurnResult | null
    placeholderText: string
    shouldReduceMotion: boolean
}

export default function ClashCardSlot({
    side,
    turnResult,
    placeholderText,
    shouldReduceMotion
}: ClashCardSlotProps) {
    const { t } = useTranslation()
    const isPlayer = side === 'player'

    if (!turnResult) {
        const placeholderClass = cn(
            'battle-clash-placeholder',
            isPlayer ? 'battle-clash-placeholder-player' : 'battle-clash-placeholder-opponent'
        )
        const tagClass = cn(
            'battle-slot-tag',
            isPlayer ? 'battle-slot-tag-player' : 'battle-slot-tag-opponent'
        )

        return (
            <div className={placeholderClass}>
                <span className={tagClass}>
                    {isPlayer ? t.battle.yourPlay : t.battle.rivalPlay}
                </span>
                <p>{placeholderText}</p>
            </div>
        )
    }

    const isWinner = turnResult.winner === side
    const isLoser = turnResult.winner !== 'draw' && !isWinner
    const card = isPlayer ? turnResult.playerCard : turnResult.opponentCard
    const initialX = isPlayer ? -24 : 24

    const wrapClass = cn(
        'battle-clash-card-wrap',
        isPlayer ? 'battle-clash-card-player' : 'battle-clash-card-opponent',
        isWinner && 'battle-card-winner',
        isLoser && 'battle-card-loser'
    )
    const outcomePillClass = cn(
        'battle-outcome-pill',
        isWinner ? 'battle-outcome-win' : 'battle-outcome-loss'
    )
    const cardTransition: Transition = {
        duration: shouldReduceMotion ? 0 : 0.28,
        ease: CLASH_EASE
    }

    return (
        <m.div
            key={`${side}-${turnResult.turn}`}
            className={wrapClass}
            initial={shouldReduceMotion ? false : { opacity: 0, x: initialX, scale: 0.96 }}
            animate={{
                opacity: isLoser ? 0.62 : 1,
                x: 0,
                scale: isWinner ? 1.04 : isLoser ? 0.94 : 1
            }}
            transition={cardTransition}
        >
            {turnResult.winner !== 'draw' && (
                <span className={outcomePillClass}>
                    {isWinner ? t.battle.winner : t.battle.defeated}
                </span>
            )}
            <GameCard card={card} glowVariant={side} linkToDetail={false} />
        </m.div>
    )
}
