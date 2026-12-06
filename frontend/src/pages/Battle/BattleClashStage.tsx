import { m, useReducedMotion, type Transition } from 'motion/react'
import { getActiveDimension, type MatchState, type TurnResult } from '@rick-and-morty/shared'
import { interpolate, useTranslation } from '@/i18n'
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
    const { t } = useTranslation()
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
            ? interpolate(t.battle.damageInflicted, { dmg: lastTurnResult.damage })
            : lastTurnResult.winner === 'opponent'
                ? interpolate(t.battle.damageTaken, { dmg: lastTurnResult.damage })
                : t.battle.clashTied

    return (
        <section className="battle-clash-stage" aria-label="Clash arena">
            <ClashCardSlot
                side="player"
                turnResult={lastTurnResult}
                placeholderText={t.battle.selectCardPlaceholder}
                shouldReduceMotion={shouldReduceMotion}
            />

            <div className="glass battle-resolution-box">
                {lastTurnResult ? (
                    <>
                        <span className="battle-turn-label">
                            {interpolate(t.battle.turnClash, {
                                turn: lastTurnResult.turn,
                                dim: lastTurnResult.dimension.name
                            })}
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
                            <span className="battle-breakdown-you">{t.battle.youLabel}</span>{' '}
                            {formatBreakdown(lastTurnResult.playerBreakdown)}
                        </p>
                        <p className="battle-breakdown-line">
                            <span className="battle-breakdown-rival">{t.battle.rivalLabel}</span>{' '}
                            {formatBreakdown(lastTurnResult.opponentBreakdown)}
                        </p>
                        <m.p
                            key={`dmg-${lastTurnResult.turn}`}
                            className={damageBannerClass}
                            initial={shouldReduceMotion ? false : DAMAGE_INITIAL}
                            animate={DAMAGE_ANIMATE}
                            transition={shouldReduceMotion ? { duration: 0 } : DAMAGE_SPRING}
                        >
                            {damageBannerText}
                        </m.p>
                    </>
                ) : (
                    <>
                        <span className="battle-turn-label">{t.battle.portalArenaReady}</span>
                        <p className="battle-breakdown-line">
                            {t.battle.activeRule} <strong>{activeDimension.description}</strong>
                        </p>
                        <p className="battle-breakdown-line">{t.battle.playStrongestCounter}</p>
                    </>
                )}
            </div>

            <ClashCardSlot
                side="opponent"
                turnResult={lastTurnResult}
                placeholderText={interpolate(t.battle.rivalChoosingPlaceholder, {
                    name: match.opponentName
                })}
                shouldReduceMotion={shouldReduceMotion}
            />
        </section>
    )
}
