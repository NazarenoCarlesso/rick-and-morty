import type { ChangeEvent, DragEvent } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, m, useReducedMotion } from 'motion/react'
import { DECK_SIZE, type GameCard as GameCardType } from '@rick-and-morty/shared'
import { AutoFixHighIcon, CloseIcon, GameCard } from '@/components'
import { cn } from '@/utils'

export interface DeckCollectionProps {
    cards: GameCardType[]
    ownedCount: number
    filterText: string
    isRemoveDropReady?: boolean
    isRemoveDropActive?: boolean
    draggingBenchCardId?: number | null
    onFilterChange: (value: string) => void
    onAddCard: (cardId: number) => void
    onAutoOptimize: () => void
    onCardDragStart?: (event: DragEvent<HTMLDivElement>, cardId: number) => void
    onCardDragEnd?: () => void
    onBenchDragOver?: (event: DragEvent<HTMLElement>) => void
    onBenchDragLeave?: () => void
    onBenchDrop?: (event: DragEvent<HTMLElement>) => void
}

const BENCH_CARD_INITIAL = { opacity: 0, scale: 0.94 } as const
const BENCH_CARD_ANIMATE = { opacity: 1, scale: 1 } as const
const BENCH_CARD_EXIT = { opacity: 0, scale: 0.9 } as const

export default function DeckCollection({
    cards,
    ownedCount,
    filterText,
    isRemoveDropReady = false,
    isRemoveDropActive = false,
    draggingBenchCardId = null,
    onFilterChange,
    onAddCard,
    onAutoOptimize,
    onCardDragStart,
    onCardDragEnd,
    onBenchDragOver,
    onBenchDragLeave,
    onBenchDrop
}: DeckCollectionProps) {
    const shouldReduceMotion = Boolean(useReducedMotion())

    const handleFilterInput = (event: ChangeEvent<HTMLInputElement>): void => {
        onFilterChange(event.target.value)
    }

    const handleClearFilter = (): void => onFilterChange('')

    const emptyMessage =
        ownedCount <= DECK_SIZE
            ? 'All your unlocked cards are currently in your active squad. Open Portal Packs to expand your collection!'
            : 'No bench cards match that filter.'

    return (
        <section
            aria-label="Owned collection"
            className={cn(
                'deck-bench-dropzone',
                isRemoveDropReady && 'is-remove-ready',
                isRemoveDropActive && 'is-remove-active'
            )}
            onDragOver={onBenchDragOver}
            onDragLeave={onBenchDragLeave}
            onDrop={onBenchDrop}
        >
            <div className="deck-toolbar">
                <div className="deck-filter-wrap">
                    <input
                        type="search"
                        className="deck-filter-input"
                        placeholder="Filter collection by name, species, rarity, trait..."
                        value={filterText}
                        onChange={handleFilterInput}
                    />
                    {filterText && (
                        <button
                            type="button"
                            className="deck-filter-clear"
                            onClick={handleClearFilter}
                            aria-label="Clear filter"
                        >
                            <CloseIcon size={14} />
                        </button>
                    )}
                </div>

                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <button type="button" className="btn g" onClick={onAutoOptimize}>
                        <AutoFixHighIcon size={20} />
                        <span>Auto-Optimize</span>
                    </button>
                    <Link className="btn" to="/packs">
                        Open Portal Packs
                    </Link>
                </div>
            </div>

            {cards.length > 0 ? (
                <div className="deck-collection-grid" style={{ marginTop: 18 }}>
                    <AnimatePresence mode="popLayout" initial={false}>
                        {cards.map((card) => {
                            const handleAdd = (): void => onAddCard(card.id)
                            const isDragging = draggingBenchCardId === card.id
                            return (
                                <m.div
                                    key={card.id}
                                    className={cn(
                                        'deck-draggable-card',
                                        isDragging && 'is-dragging'
                                    )}
                                    draggable={Boolean(onCardDragStart)}
                                    onDragStart={(e) =>
                                        onCardDragStart?.(
                                            e as unknown as DragEvent<HTMLDivElement>,
                                            card.id
                                        )
                                    }
                                    onDragEnd={onCardDragEnd}
                                    initial={shouldReduceMotion ? false : BENCH_CARD_INITIAL}
                                    animate={BENCH_CARD_ANIMATE}
                                    exit={shouldReduceMotion ? undefined : BENCH_CARD_EXIT}
                                    transition={{ duration: shouldReduceMotion ? 0 : 0.18 }}
                                >
                                    <GameCard
                                        card={card}
                                        compact
                                        onClick={handleAdd}
                                        onAction={handleAdd}
                                        actionLabel={`Add ${card.name} to squad`}
                                    />
                                </m.div>
                            )
                        })}
                    </AnimatePresence>
                </div>
            ) : (
                <p className="home-card-meta" style={{ marginTop: 18 }}>
                    {emptyMessage}
                </p>
            )}
        </section>
    )
}
