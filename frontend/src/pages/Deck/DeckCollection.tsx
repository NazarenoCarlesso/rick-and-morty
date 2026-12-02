import type { ChangeEvent } from 'react'
import { Link } from 'react-router'
import { DECK_SIZE, type GameCard as GameCardType } from '@rick-and-morty/shared'
import { AutoFixHighIcon, CloseIcon, GameCard } from '@/components'

export interface DeckCollectionProps {
    cards: GameCardType[]
    ownedCount: number
    filterText: string
    onFilterChange: (value: string) => void
    onAddCard: (cardId: number) => void
    onAutoOptimize: () => void
}

export default function DeckCollection({
    cards,
    ownedCount,
    filterText,
    onFilterChange,
    onAddCard,
    onAutoOptimize
}: DeckCollectionProps) {
    const handleFilterInput = (event: ChangeEvent<HTMLInputElement>): void => {
        onFilterChange(event.target.value)
    }

    const handleClearFilter = (): void => onFilterChange('')

    const emptyMessage =
        ownedCount <= DECK_SIZE
            ? 'All your unlocked cards are currently in your active squad. Open Portal Packs to expand your collection!'
            : 'No bench cards match that filter.'

    return (
        <section aria-label="Owned collection">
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
                    {cards.map((card) => {
                        const handleAdd = (): void => onAddCard(card.id)
                        return (
                            <GameCard
                                key={card.id}
                                card={card}
                                compact
                                onClick={handleAdd}
                                onAction={handleAdd}
                                actionLabel={`Add ${card.name} to squad`}
                            />
                        )
                    })}
                </div>
            ) : (
                <p className="home-card-meta" style={{ marginTop: 18 }}>
                    {emptyMessage}
                </p>
            )}
        </section>
    )
}
