import { motion, useReducedMotion, type Transition } from 'motion/react'
import {
    DUPLICATE_CARD_REFUND,
    type GameCard as GameCardType,
    type OpenPackResult
} from '@rick-and-morty/shared'
import { GameCard } from '@/components'

const CARD_INITIAL = { opacity: 0, y: 16, scale: 0.92 } as const
const CARD_ANIMATE = { opacity: 1, y: 0, scale: 1 } as const
const CARD_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

const NEW_RIBBON = { label: 'NEW!', variant: 'new' as const }
const DUP_RIBBON = { label: `+${DUPLICATE_CARD_REFUND} PF DUP`, variant: 'dup' as const }

export interface PackRevealGridProps {
    cards: GameCardType[]
    packResult: OpenPackResult
}

export default function PackRevealGrid({ cards, packResult }: PackRevealGridProps) {
    const shouldReduceMotion = useReducedMotion()
    const newCardSet = new Set(packResult.newCardIds)
    const pulledKey = packResult.pulledCardIds.join(',')
    const cardInitial = shouldReduceMotion ? false : CARD_INITIAL

    const refundText =
        packResult.duplicateRefund > 0 ? ` (+${packResult.duplicateRefund} PF Refunded)` : ''
    const dropSummary = `${packResult.newCardIds.length} New · ${packResult.duplicateCardIds.length} Duplicate${refundText}`

    const getCardTransition = (index: number): Transition => ({
        duration: shouldReduceMotion ? 0 : 0.28,
        delay: shouldReduceMotion ? 0 : index * 0.06,
        ease: CARD_EASE
    })

    return (
        <section className="packs-reveal-section" aria-label="Revealed pack cards">
            <div className="packs-reveal-header">
                <span>Recent Pack Drop ({cards.length} Revealed Cards)</span>
                <span>{dropSummary}</span>
            </div>

            <div className="packs-reveal-grid">
                {cards.map((card, index) => (
                    <motion.div
                        key={`${pulledKey}-${card.id}`}
                        initial={cardInitial}
                        animate={CARD_ANIMATE}
                        transition={getCardTransition(index)}
                    >
                        <GameCard
                            card={card}
                            compact
                            ribbon={newCardSet.has(card.id) ? NEW_RIBBON : DUP_RIBBON}
                        />
                    </motion.div>
                ))}
            </div>
        </section>
    )
}
