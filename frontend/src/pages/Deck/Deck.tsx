import { useEffect, useState, type DragEvent } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { AnimatePresence, m, useReducedMotion, type Transition } from 'motion/react'
import { DECK_SIZE } from '@rick-and-morty/shared'
import { GameCard, PortalCarousel } from '@/components'
import { useDeckBuilder } from '@/hooks'
import { cn } from '@/utils'
import '@/styles/pages/deck.css'
import DeckCollection from './DeckCollection'
import DeckHud from './DeckHud'
import DeckUnsavedModal from './DeckUnsavedModal'

const CARD_INITIAL = { opacity: 0, scale: 0.92 } as const
const CARD_ANIMATE = { opacity: 1, scale: 1 } as const
const CARD_EXIT = { opacity: 0, scale: 0.9 } as const
const CARD_EXIT_REDUCED = { opacity: 0 } as const

export interface DraggedDeckCard {
    id: number
    source: 'squad' | 'bench'
}

export default function Deck() {
    const navigate = useNavigate()
    const location = useLocation()
    const shouldReduceMotion = Boolean(useReducedMotion())
    const deck = useDeckBuilder()

    const [draggedCard, setDraggedCard] = useState<DraggedDeckCard | null>(null)
    const [isSquadDropActive, setIsSquadDropActive] = useState(false)
    const [isBenchDropActive, setIsBenchDropActive] = useState(false)
    const [swapTargetId, setSwapTargetId] = useState<number | null>(null)
    const [pendingPath, setPendingPath] = useState<string | null>(null)
    const [savingAndLeaving, setSavingAndLeaving] = useState(false)

    // Warn on browser tab close / reload when unsaved changes exist
    useEffect(() => {
        if (!deck.hasUnsavedChanges) return
        const handleBeforeUnload = (event: BeforeUnloadEvent): void => {
            event.preventDefault()
            event.returnValue = ''
        }
        window.addEventListener('beforeunload', handleBeforeUnload)
        return () => window.removeEventListener('beforeunload', handleBeforeUnload)
    }, [deck.hasUnsavedChanges])

    // Intercept internal link clicks when unsaved changes exist
    useEffect(() => {
        if (!deck.hasUnsavedChanges) return
        const handleLinkClick = (event: MouseEvent): void => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
            const target = event.target as HTMLElement | null
            const anchor = target?.closest('a[href]') as HTMLAnchorElement | null
            if (!anchor) return
            const href = anchor.getAttribute('href')
            if (!href || href.startsWith('http') || href.startsWith('#')) return
            if (href === location.pathname) return

            event.preventDefault()
            event.stopPropagation()
            setPendingPath(href)
        }
        document.addEventListener('click', handleLinkClick, true)
        return () => document.removeEventListener('click', handleLinkClick, true)
    }, [deck.hasUnsavedChanges, location.pathname])

    const clearDragState = (): void => {
        setDraggedCard(null)
        setIsSquadDropActive(false)
        setIsBenchDropActive(false)
        setSwapTargetId(null)
    }

    const handleSquadCardDragStart = (event: DragEvent<HTMLDivElement>, cardId: number): void => {
        event.dataTransfer.effectAllowed = 'move'
        event.dataTransfer.setData('text/plain', `squad:${cardId}`)
        setDraggedCard({ id: cardId, source: 'squad' })
    }

    const handleBenchCardDragStart = (event: DragEvent<HTMLDivElement>, cardId: number): void => {
        event.dataTransfer.effectAllowed = 'move'
        event.dataTransfer.setData('text/plain', `bench:${cardId}`)
        setDraggedCard({ id: cardId, source: 'bench' })
    }

    const handleSquadZoneDragOver = (event: DragEvent<HTMLDivElement>): void => {
        if (draggedCard?.source !== 'bench') return
        event.preventDefault()
        event.dataTransfer.dropEffect = 'move'
        if (!isSquadDropActive) setIsSquadDropActive(true)
    }

    const handleSquadZoneDrop = (event: DragEvent<HTMLDivElement>): void => {
        event.preventDefault()
        if (draggedCard?.source === 'bench') {
            if (swapTargetId !== null) {
                deck.swapCard(swapTargetId, draggedCard.id)
            } else {
                deck.addCard(draggedCard.id)
            }
        }
        clearDragState()
    }

    const handleBenchZoneDragOver = (event: DragEvent<HTMLElement>): void => {
        if (draggedCard?.source !== 'squad') return
        event.preventDefault()
        event.dataTransfer.dropEffect = 'move'
        if (!isBenchDropActive) setIsBenchDropActive(true)
    }

    const handleBenchZoneDrop = (event: DragEvent<HTMLElement>): void => {
        event.preventDefault()
        if (draggedCard?.source === 'squad') {
            deck.removeCard(draggedCard.id)
        }
        clearDragState()
    }

    const handleStay = (): void => setPendingPath(null)

    const handleDiscardAndLeave = (): void => {
        const target = pendingPath
        setPendingPath(null)
        deck.discardChanges()
        if (target) navigate(target)
    }

    const handleSaveAndLeave = async (): Promise<void> => {
        if (!pendingPath) return
        const target = pendingPath
        setSavingAndLeaving(true)
        try {
            const ok = await deck.saveDeck()
            if (ok) {
                setPendingPath(null)
                navigate(target)
            }
        } finally {
            setSavingAndLeaving(false)
        }
    }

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
                      text: 'Squad ready — drag cards between your squad and bench, or drop onto a card to swap.'
                  }

    return (
        <main className="r deck-architect-page">
            <div className="deck-architect-inner">
                <DeckHud
                    squadSize={deck.draftCards.length}
                    validation={deck.validation}
                    synergies={deck.synergies}
                    canSave={deck.validation.valid && deck.hasUnsavedChanges}
                    onSave={() => void deck.saveDeck()}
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
                    <div
                        className={cn(
                            'deck-squad-dropzone',
                            draggedCard?.source === 'bench' && 'is-drop-ready',
                            isSquadDropActive && 'is-drop-active'
                        )}
                        onDragOver={handleSquadZoneDragOver}
                        onDragLeave={() => setIsSquadDropActive(false)}
                        onDrop={handleSquadZoneDrop}
                    >
                        <PortalCarousel ariaLabel="Active 8-card squad">
                            <AnimatePresence mode="popLayout" initial={false}>
                                {deck.draftCards.map((card, index) => {
                                    const isSwapTarget =
                                        draggedCard?.source === 'bench' && swapTargetId === card.id
                                    const isDraggingThis =
                                        draggedCard?.source === 'squad' &&
                                        draggedCard.id === card.id
                                    return (
                                        <m.div
                                            key={card.id}
                                            className={cn(
                                                'deck-draggable-card',
                                                isDraggingThis && 'is-dragging',
                                                isSwapTarget && 'is-swap-target'
                                            )}
                                            style={{ flex: '0 0 auto' }}
                                            draggable
                                            onDragStart={(e) =>
                                                handleSquadCardDragStart(
                                                    e as unknown as DragEvent<HTMLDivElement>,
                                                    card.id
                                                )
                                            }
                                            onDragEnd={clearDragState}
                                            onDragOver={(e) => {
                                                if (draggedCard?.source !== 'bench') return
                                                e.preventDefault()
                                                e.dataTransfer.dropEffect = 'move'
                                                if (swapTargetId !== card.id) {
                                                    setSwapTargetId(card.id)
                                                }
                                            }}
                                            onDragLeave={(e) => {
                                                if (
                                                    swapTargetId === card.id &&
                                                    !e.currentTarget.contains(
                                                        e.relatedTarget as Node | null
                                                    )
                                                ) {
                                                    setSwapTargetId(null)
                                                }
                                            }}
                                            onDrop={(e) => {
                                                if (draggedCard?.source !== 'bench') return
                                                e.preventDefault()
                                                e.stopPropagation()
                                                deck.swapCard(card.id, draggedCard.id)
                                                clearDragState()
                                            }}
                                            initial={shouldReduceMotion ? false : CARD_INITIAL}
                                            animate={CARD_ANIMATE}
                                            exit={
                                                shouldReduceMotion ? CARD_EXIT_REDUCED : CARD_EXIT
                                            }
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
                                    )
                                })}
                            </AnimatePresence>
                        </PortalCarousel>
                    </div>

                    <div className="deck-architect-inner">
                        <DeckCollection
                            cards={deck.availableCollection}
                            ownedCount={deck.ownedCount}
                            filterText={deck.filterText}
                            isRemoveDropReady={draggedCard?.source === 'squad'}
                            isRemoveDropActive={isBenchDropActive}
                            draggingBenchCardId={
                                draggedCard?.source === 'bench' ? draggedCard.id : null
                            }
                            onFilterChange={deck.setFilterText}
                            onAddCard={deck.addCard}
                            onAutoOptimize={deck.autoOptimize}
                            onCardDragStart={handleBenchCardDragStart}
                            onCardDragEnd={clearDragState}
                            onBenchDragOver={handleBenchZoneDragOver}
                            onBenchDragLeave={() => setIsBenchDropActive(false)}
                            onBenchDrop={handleBenchZoneDrop}
                        />
                    </div>
                </>
            )}

            <DeckUnsavedModal
                open={pendingPath !== null}
                canSave={deck.validation.valid}
                saving={savingAndLeaving}
                onStay={handleStay}
                onDiscard={handleDiscardAndLeave}
                onSaveAndLeave={() => void handleSaveAndLeave()}
            />
        </main>
    )
}
