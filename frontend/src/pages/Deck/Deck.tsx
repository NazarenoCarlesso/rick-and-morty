import { AnimatePresence, m, useReducedMotion, type Transition } from 'motion/react'
import { DECK_SIZE } from '@rick-and-morty/shared'
import { GameCard, PortalCarousel } from '@/components'
import { useDeckBuilder } from '@/hooks'
import { cn } from '@/utils'
import '@/styles/pages/deck.css'
import DeckCollection from './DeckCollection'
import DeckHud from './DeckHud'

const CARD_INITIAL = { opacity: 0, scale: 0.92 } as const
const CARD_ANIMATE = { opacity: 1, scale: 1 } as const
const CARD_EXIT = { opacity: 0, scale: 0.9 } as const
const CARD_EXIT_REDUCED = { opacity: 0 } as const

export default function Deck() {
    const shouldReduceMotion = Boolean(useReducedMotion())
    const deck = useDeckBuilder()

    const cardTransition: Transition = {
        duration: shouldReduceMotion ? 0 : 0.2,
        ease: 'easeOut'
    }

    const statusBanner = deck.feedback
        ? {
              className: cn(
                  'deck-feedback',
                  deck.feedback.type === 'ok' ? 'deck-feedback-ok' : 'deck-feedback-err'
              ),
              role: 'status' as const,
              text: deck.feedback.text
          }
        : !deck.validation.valid && deck.validation.errors.length > 0
            ? {
                  className: 'deck-feedback deck-feedback-err',
                  role: 'alert' as const,
                  text: deck.validation.errors[0]
              }
            : deck.hasUnsavedChanges
                ? {
                      className: 'deck-feedback deck-feedback-neutral',
                      role: undefined,
                      text: 'Unsaved squad changes — click Save Squad to confirm your battle deck.'
                  }
                : {
                      className: 'deck-feedback deck-feedback-neutral',
                      role: undefined,
                      text: 'Squad ready for battle — drag cards through the portals or swap from your collection below.'
                  }

    return (
        <main className="r deck-architect-page">
            <div className="deck-architect-inner">
                <DeckHud
                    squadSize={deck.draftCards.length}
                    validation={deck.validation}
                    synergies={deck.synergies}
                    canSave={deck.validation.valid && deck.hasUnsavedChanges}
                    onSave={deck.saveDeck}
                />

                <div className="deck-status-slot" aria-live="polite">
                    <div className={statusBanner.className} role={statusBanner.role}>
                        {statusBanner.text}
                    </div>
                </div>

                {deck.loading && (
                    <p className="detail-message" role="status">
                        Loading your squad...
                    </p>
                )}
            </div>

            {!deck.loading && (
                <>
                    <PortalCarousel ariaLabel="Active 8-card squad">
                        <AnimatePresence initial={false}>
                            {deck.draftCards.map((card, index) => (
                                <m.div
                                    key={card.id}
                                    style={{ flex: '0 0 auto' }}
                                    initial={shouldReduceMotion ? false : CARD_INITIAL}
                                    animate={CARD_ANIMATE}
                                    exit={shouldReduceMotion ? CARD_EXIT_REDUCED : CARD_EXIT}
                                    transition={cardTransition}
                                >
                                    <GameCard
                                        card={card}
                                        positionLabel={`${index + 1}/${DECK_SIZE}`}
                                        onAction={() => deck.removeCard(card.id)}
                                        actionLabel={`Remove ${card.name} from squad`}
                                        actionDanger
                                    />
                                </m.div>
                            ))}
                        </AnimatePresence>
                    </PortalCarousel>

                    <div className="deck-architect-inner">
                        <DeckCollection
                            cards={deck.availableCollection}
                            ownedCount={deck.ownedCount}
                            filterText={deck.filterText}
                            onFilterChange={deck.setFilterText}
                            onAddCard={deck.addCard}
                            onAutoOptimize={deck.autoOptimize}
                        />
                    </div>
                </>
            )}
        </main>
    )
}
