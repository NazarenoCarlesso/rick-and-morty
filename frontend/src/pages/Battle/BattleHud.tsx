import { useReducedMotion } from 'motion/react'
import {
    MAX_TURNS,
    TURNS_PER_DIMENSION,
    getActiveDimension,
    getNextDimension,
    type MatchState
} from '@rick-and-morty/shared'
import { PublicIcon } from '@/components'
import { interpolate, useTranslation } from '@/i18n'
import HpCard from './HpCard'

export interface BattleHudProps {
    match: MatchState
}

export default function BattleHud({ match }: BattleHudProps) {
    const { t } = useTranslation()
    const shouldReduceMotion = Boolean(useReducedMotion())
    const activeDimension = getActiveDimension(match)
    const nextDimension = getNextDimension(match)
    const turnsUntilRotation =
        TURNS_PER_DIMENSION - ((match.currentTurn - 1) % TURNS_PER_DIMENSION)

    return (
        <section className="battle-hud" aria-label="Battle status">
            <HpCard
                side="player"
                label={t.battle.youActiveSquad}
                hp={match.playerHp}
                synergies={match.playerSynergies}
                carryOverBonus={match.playerCarryOverBonus}
                shouldReduceMotion={shouldReduceMotion}
            />

            <div className="glass battle-dimension-card">
                <span className="battle-turn-label">
                    {interpolate(t.battle.turnOf, { turn: match.currentTurn, max: MAX_TURNS })}
                </span>
                <h2 className="battle-dimension-name">
                    <PublicIcon size={20} />
                    <span>{activeDimension.name}</span>
                </h2>
                <p className="battle-dimension-rule">
                    <span className="battle-rule-prefix">{t.battle.activeRule}</span>{' '}
                    <strong>{activeDimension.description}</strong>
                </p>
                {nextDimension && (
                    <span className="battle-next-dim">
                        {interpolate(
                            turnsUntilRotation > 1 ? t.battle.nextDimPlural : t.battle.nextDim,
                            { name: nextDimension.name, turns: turnsUntilRotation }
                        )}
                    </span>
                )}
            </div>

            <HpCard
                side="opponent"
                label={interpolate(t.battle.rivalPrefix, { name: match.opponentName })}
                hp={match.opponentHp}
                synergies={match.opponentSynergies}
                shouldReduceMotion={shouldReduceMotion}
            />
        </section>
    )
}
