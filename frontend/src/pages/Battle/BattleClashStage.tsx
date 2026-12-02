import { motion, useReducedMotion, type Transition } from 'motion/react'
import { getActiveDimension, type MatchState, type TurnResult } from '@rick-and-morty/shared'
import { cn } from '@/utils'
import ClashCardSlot from './ClashCardSlot'
import { formatBreakdown } from './battleFormatters'

const DAMAGE_INITIAL = { opacity: 0, scale: 0.78, y: 6 } as const
const DAMAGE_ANIMATE = { opacity: 1, scale: 1, y: 0 } as const
const DAMAGE_SPRING: Transition = { type: 'spring', stiffness: 380, damping: 20 }

export interface BattleClashStageProps {
    match: MatchState
    lastTurnResult: TurnResult | null
}

export default function BattleClashStage({ match, lastTurnResult }: BattleClashStageProps) {
    const shouldReduceMotion = Boolean(useReducedMotion())
    const activeDimension = getActiveDimension(match)

    const damageBannerClass = lastTurnResult
        ? cn(
              'battle-damage-banner',
              lastTurnResult.winner === 'player' && 'battle-damage-win',
              lastTurnResult.winner === 'opponent' && 'battle-damage-loss',
              lastTurnResult.winner === 'draw' && 'battle-damage-draw'
          )
        : ''

    const damageBannerText = !lastTurnResult
        ? ''
        : lastTurnResult.winner === 'player'
            ? `-${lastTurnResult.damage} HP INFLICTED!`
            : lastTurnResult.winner === 'opponent'
                ? `-${lastTurnResult.damage} HP TAKEN!`
                : 'CLASH TIED · 0 DAMAGE'

    return (
        <section className="battle-clash-stage" aria-label="Clash arena">
            <ClashCardSlot
                side="player"
                turnResult={lastTurnResult}
                placeholderText="Select a card from your squad below to launch Turn 1."
                shouldReduceMotion={shouldReduceMotion}
            />

            <div className="glass battle-resolution-box">
                {lastTurnResult ? (
                    <>
                        <span className="battle-turn-label">
                            Turn {lastTurnResult.turn} Clash · {lastTurnResult.dimension.name}
                        </span>
                        <div className="battle-vs-row">
                            <span className="battle-score-player">
                                {lastTurnResult.playerBreakdown.totalPower} PWR
                            </span>
                            <span style={{ fontSize: 14, color: '#82b898' }}>VS</span>
                            <span className="battle-score-opponent">
                                {lastTurnResult.opponentBreakdown.totalPower} PWR
                            </span>
                        </div>
                        <p className="battle-breakdown-line">
                            <span className="battle-breakdown-you">You:</span>{' '}
                            {formatBreakdown(lastTurnResult.playerBreakdown)}
                        </p>
                        <p className="battle-breakdown-line">
                            <span className="battle-breakdown-rival">Rival:</span>{' '}
                            {formatBreakdown(lastTurnResult.opponentBreakdown)}
                        </p>
                        <motion.p
                            key={`dmg-${lastTurnResult.turn}`}
                            className={damageBannerClass}
                            initial={shouldReduceMotion ? false : DAMAGE_INITIAL}
                            animate={DAMAGE_ANIMATE}
                            transition={shouldReduceMotion ? { duration: 0 } : DAMAGE_SPRING}
                        >
                            {damageBannerText}
                        </motion.p>
                    </>
                ) : (
                    <>
                        <span className="battle-turn-label">Portal Arena Ready</span>
                        <p className="battle-breakdown-line">
                            Active Rule: <strong>{activeDimension.description}</strong>
                        </p>
                        <p className="battle-breakdown-line">
                            Play your strongest counter to deal direct HP damage.
                        </p>
                    </>
                )}
            </div>

            <ClashCardSlot
                side="opponent"
                turnResult={lastTurnResult}
                placeholderText={`${match.opponentName} is choosing a counter card...`}
                shouldReduceMotion={shouldReduceMotion}
            />
        </section>
    )
}
