import { useEffect, useMemo, useState, type ChangeEvent } from 'react'
import {
    DEFAULT_FAVORITES_FILTER,
    deriveGameCard,
    filterAndSortFavorites,
    type FavoritesFilter,
    type GameCard as GameCardType
} from '@rick-and-morty/shared'
import { resolveGameCards } from '../adapters'
import { GameCard, PortalCarousel } from '../components'
import { deleteFav, useAppDispatch, useAppSelector } from '../redux'

export default function Favorites() {
    const dispatch = useAppDispatch()
    const items = useAppSelector((state) => state.favorites.items)
    const [filter, setFilter] = useState<FavoritesFilter>({ ...DEFAULT_FAVORITES_FILTER })
    const [resolvedCards, setResolvedCards] = useState<Map<number, GameCardType>>(new Map())

    const filteredFavorites = useMemo(
        () => filterAndSortFavorites(items, filter),
        [items, filter]
    )

    const itemIdsKey = items.map((c) => c.id).join(',')

    useEffect(() => {
        if (items.length === 0) {
            setResolvedCards(new Map())
            return
        }
        let cancelled = false

        resolveGameCards(items.map((c) => c.id))
            .then((cards) => {
                if (!cancelled) {
                    setResolvedCards(new Map(cards.map((card) => [card.id, card])))
                }
            })
            .catch(() => {
                // Fallback to basic derived cards if upstream detail fails
            })

        return () => {
            cancelled = true
        }
    }, [itemIdsKey, items])

    const handleFilterChange = (event: ChangeEvent<HTMLSelectElement>): void => {
        const { name, value } = event.target
        setFilter((current) => ({ ...current, [name]: value }))
    }

    return (
        <main className="r favorites-page">
            <div className="favorites-content">
                {filteredFavorites.length > 0 ? (
                    <PortalCarousel ariaLabel="Favorite characters">
                        {filteredFavorites.map((fav, index) => {
                            const gameCard =
                                resolvedCards.get(fav.id) ?? deriveGameCard(fav, 1)
                            return (
                                <GameCard
                                    key={fav.id}
                                    card={gameCard}
                                    positionLabel={`${index + 1}/${filteredFavorites.length}`}
                                    onAction={() => dispatch(deleteFav(fav.id))}
                                    actionLabel={`Remove ${fav.name} from favorites`}
                                    actionDanger
                                />
                            )
                        })}
                    </PortalCarousel>
                ) : (
                    <p className="detail-message" role="status">
                        No favorites match the current filters yet.
                    </p>
                )}

                <section className="favorites-filters" aria-label="Filter favorites">
                    <label className="favorites-filter">
                        <span>Order</span>
                        <select name="order" value={filter.order} onChange={handleFilterChange}>
                            <option value="Oldest">Oldest</option>
                            <option value="Newest">Newest</option>
                            <option value="Ascending">Ascending</option>
                            <option value="Descending">Descending</option>
                        </select>
                    </label>

                    <label className="favorites-filter">
                        <span>Gender</span>
                        <select name="gender" value={filter.gender} onChange={handleFilterChange}>
                            <option value="All">All</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Genderless">Genderless</option>
                            <option value="unknown">Unknown</option>
                        </select>
                    </label>

                    <label className="favorites-filter">
                        <span>Species</span>
                        <select name="species" value={filter.species} onChange={handleFilterChange}>
                            <option value="All">All</option>
                            <option value="Human">Human</option>
                            <option value="Alien">Alien</option>
                            <option value="Robot">Robot</option>
                            <option value="Animal">Animal</option>
                            <option value="Humanoid">Humanoid</option>
                            <option value="Poopybutthole">Poopybutthole</option>
                            <option value="Mythological Creature">Mythological Creature</option>
                            <option value="unknown">Unknown</option>
                        </select>
                    </label>

                    <label className="favorites-filter">
                        <span>Status</span>
                        <select name="status" value={filter.status} onChange={handleFilterChange}>
                            <option value="All">All</option>
                            <option value="Alive">Alive</option>
                            <option value="Dead">Dead</option>
                            <option value="unknown">Unknown</option>
                        </select>
                    </label>

                    <button
                        className="btn g favorites-reset"
                        type="button"
                        onClick={() => setFilter({ ...DEFAULT_FAVORITES_FILTER })}
                    >
                        Reset
                    </button>
                </section>
            </div>
        </main>
    )
}
