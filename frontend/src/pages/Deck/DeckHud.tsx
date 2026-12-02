import { AnimatePresence, motion, useReducedMotion, type Transition } from 'motion/react'
import {
    DECK_SIZE,
    MAX_DECK_COST,
    type DeckValidationResult,
    type MatchState
} from '@rick-and-morty/shared'
import { SaveIcon } from '@/components'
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
                    <span className="deck-metric-label">Squad Size</span>
                    <span className={squadValueClass}>
                        {squadSize} / {DECK_SIZE}
                    </span>
                </div>

                <span className="deck-hud-divider" aria-hidden="true" />

                <div className="deck-metric deck-metric-energy">
                    <span className="deck-metric-label">Energy Budget</span>
                    <span className={energyValueClass}>
                        {validation.totalCost} / {MAX_DECK_COST}
                    </span>
                    <div className="deck-energy-bar">
                        <div className={energyFillClass} style={{ width: `${energyPct}%` }} />
                    </div>
                </div>

                <span className="deck-hud-divider" aria-hidden="true" />

                <div className="deck-metric deck-synergies-block">
                    <span className="deck-metric-label">Active Synergies</span>
                    <div className="deck-synergies" aria-label="Active synergies">
                        <AnimatePresence initial={false} mode="popLayout">
                            {synergies.length > 0 ? (
                                synergies.map((synergy) => (
                                    <motion.span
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
                                    </motion.span>
                                ))
                            ) : (
                                <span key="empty-synergies" className="home-card-meta">
                                    Match 2+ same species or origin to activate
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
                <span>Save Squad</span>
            </button>
        </section>
    )
}
