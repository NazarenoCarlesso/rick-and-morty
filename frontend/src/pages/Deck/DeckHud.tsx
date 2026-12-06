import { AnimatePresence, m, useReducedMotion, type Transition } from 'motion/react'
import {
    DECK_SIZE,
    MAX_DECK_COST,
    type DeckValidationResult,
    type MatchState
} from '@rick-and-morty/shared'
import { SaveIcon } from '@/components'
import { useTranslation } from '@/i18n'
import { cn } from '@/utils'

const SYNERGY_INITIAL = { opacity: 0, scale: 0.9 } as const
const SYNERGY_ANIMATE = { opacity: 1, scale: 1 } as const
const SYNERGY_EXIT = { opacity: 0, scale: 0.9 } as const
const SYNERGY_EXIT_REDUCED = { opacity: 0 } as const

export interface DeckHudProps {
    squadSize: number
    validation: DeckValidationResult
    synergies: MatchState['playerSynergies']
    canSave: boolean
    onSave: () => void
}

export default function DeckHud({
    squadSize,
    validation,
    synergies,
    canSave,
    onSave
}: DeckHudProps) {
    const { t } = useTranslation()
    const shouldReduceMotion = Boolean(useReducedMotion())
    const isOverBudget = validation.totalCost > MAX_DECK_COST
    const energyPct = Math.min(100, Math.round((validation.totalCost / MAX_DECK_COST) * 100))

    const squadValueClass = cn('deck-metric-value', squadSize !== DECK_SIZE && 'deck-metric-over')
    const energyValueClass = cn('deck-metric-value', isOverBudget && 'deck-metric-over')
    const energyFillClass = cn('deck-energy-fill', isOverBudget && 'deck-energy-fill-over')

    const synergyTransition: Transition = {
        duration: shouldReduceMotion ? 0 : 0.18,
        ease: 'easeOut'
    }

    return (
        <section className="glass deck-hud" aria-label="Squad status">
            <div className="deck-hud-metrics">
                <div className="deck-metric deck-metric-squad">
                    <span className="deck-metric-label">{t.deck.squadSize}</span>
                    <span className={squadValueClass}>
                        {squadSize} / {DECK_SIZE}
                    </span>
                </div>

                <span className="deck-hud-divider" aria-hidden="true" />

                <div className="deck-metric deck-metric-energy">
                    <span className="deck-metric-label">{t.deck.energyBudget}</span>
                    <span className={energyValueClass}>
                        {validation.totalCost} / {MAX_DECK_COST}
                    </span>
                    <div className="deck-energy-bar">
                        <div className={energyFillClass} style={{ width: `${energyPct}%` }} />
                    </div>
                </div>

                <span className="deck-hud-divider" aria-hidden="true" />

                <div className="deck-metric deck-synergies-block">
                    <span className="deck-metric-label">{t.deck.activeSynergies}</span>
                    <div className="deck-synergies" aria-label="Active synergies">
                        <AnimatePresence initial={false} mode="popLayout">
                            {synergies.length > 0 ? (
                                synergies.map((synergy) => (
                                    <m.span
                                        key={synergy.id}
                                        className={cn(
                                            'synergy-pill',
                                            synergy.type === 'origin' && 'synergy-pill-origin'
                                        )}
                                        initial={shouldReduceMotion ? false : SYNERGY_INITIAL}
                                        animate={SYNERGY_ANIMATE}
                                        exit={
                                            shouldReduceMotion
                                                ? SYNERGY_EXIT_REDUCED
                                                : SYNERGY_EXIT
                                        }
                                        transition={synergyTransition}
                                    >
                                        {synergy.label}
                                    </m.span>
                                ))
                            ) : (
                                <span key="empty-synergies" className="home-card-meta">
                                    {t.deck.emptySynergies}
                                </span>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>

            <button
                type="button"
                className="btn deck-save-btn"
                disabled={!canSave}
                onClick={onSave}
            >
                <SaveIcon size={20} />
                <span>{t.deck.saveSquad}</span>
            </button>
        </section>
    )
}
