import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import SearchIcon from '@mui/icons-material/Search'
import {
    DEFAULT_FAVORITES_FILTER,
    deriveGameCard,
    filterAndSortFavorites,
    type CardRarity,
    type FavoritesFilter,
    type GameCard as GameCardType
} from '@rick-and-morty/shared'
import { resolveGameCards, resolveTopFeaturedEpisode, type TopEpisodeSummary } from '../adapters'
import { GameCard, PortalCarousel, PortalSelect } from '../components'
import { deleteFav, useAppDispatch, useAppSelector } from '../redux'

type OrderChoice = FavoritesFilter['order'] | 'Power'
type RarityFilter = 'All' | CardRarity

const ORDER_OPTIONS = [
    { value: 'Power', label: 'Power (High to Low)' },
    { value: 'Newest', label: 'Newest' },
    { value: 'Oldest', label: 'Oldest' },
    { value: 'Ascending', label: 'ID Ascending' },
    { value: 'Descending', label: 'ID Descending' }
]

const GENDER_OPTIONS = [
    { value: 'All', label: 'All Genders' },
    { value: 'Male', label: 'Male' },
    { value: 'Female', label: 'Female' },
    { value: 'Genderless', label: 'Genderless' },
    { value: 'unknown', label: 'Unknown' }
]

const STATUS_OPTIONS = [
    { value: 'All', label: 'All Status' },
    { value: 'Alive', label: 'Alive' },
    { value: 'Dead', label: 'Dead' },
    { value: 'unknown', label: 'Unknown' }
]

const RARITY_ORDER: CardRarity[] = ['legendary', 'epic', 'rare', 'common']

function capitalize(value: string): string {
    return value.charAt(0).toUpperCase() + value.slice(1)
}

export default function Favorites() {
    const dispatch = useAppDispatch()
    const shouldReduceMotion = useReducedMotion()
    const items = useAppSelector((state) => state.favorites.items)

    const [filter, setFilter] = useState<FavoritesFilter>({ ...DEFAULT_FAVORITES_FILTER })
    const [orderChoice, setOrderChoice] = useState<OrderChoice>('Power')
    const [rarityFilter, setRarityFilter] = useState<RarityFilter>('All')
    const [searchText, setSearchText] = useState('')
    const [resolvedCards, setResolvedCards] = useState<Map<number, GameCardType>>(new Map())
    const [topEpisode, setTopEpisode] = useState<TopEpisodeSummary | null>(null)

    const itemIdsKey = items.map((c) => c.id).join(',')

    useEffect(() => {
        if (items.length === 0) {
            setResolvedCards(new Map())
            setTopEpisode(null)
            return
        }
        let cancelled = false
        const ids = items.map((c) => c.id)

        resolveGameCards(ids)
            .then((cards) => {
                if (!cancelled) {
                    setResolvedCards(new Map(cards.map((card) => [card.id, card])))
                }
            })
            .catch(() => {
                // Fallback to basic derived cards if upstream detail fails
            })

        resolveTopFeaturedEpisode(ids)
            .then((summary) => {
                if (!cancelled) {
                    setTopEpisode(summary)
                }
            })
            .catch(() => {
                if (!cancelled) setTopEpisode(null)
            })

        return () => {
            cancelled = true
        }
    }, [itemIdsKey, items])

    const allCards = useMemo(
        () => items.map((fav) => resolvedCards.get(fav.id) ?? deriveGameCard(fav, 1)),
        [items, resolvedCards]
    )

    const vaultStats = useMemo(() => {
        if (allCards.length === 0) {
            return {
                originLabel: 'None yet',
                originSub: '0 bookmarks',
                speciesLabel: 'None yet',
                speciesSub: '0 bookmarks'
            }
        }

        const originCounts = new Map<string, number>()
        const speciesCounts = new Map<string, number>()

        for (const card of allCards) {
            if (card.originName && card.originName.toLowerCase() !== 'unknown') {
                originCounts.set(card.originName, (originCounts.get(card.originName) ?? 0) + 1)
            }
            if (card.species) {
                speciesCounts.set(card.species, (speciesCounts.get(card.species) ?? 0) + 1)
            }
        }

        const sortedOrigins = [...originCounts.entries()].sort((a, b) => b[1] - a[1])
        const topOrigin = sortedOrigins[0]

        const sortedSpecies = [...speciesCounts.entries()].sort((a, b) => b[1] - a[1])
        const topSpeciesCount = sortedSpecies[0]?.[1] ?? 0
        const tiedSpecies = sortedSpecies
            .filter(([, count]) => count === topSpeciesCount)
            .slice(0, 2)
            .map(([name]) => name)

        return {
            originLabel: topOrigin ? topOrigin[0] : 'Multiverse',
            originSub: topOrigin
                ? `${topOrigin[1]} ${topOrigin[1] === 1 ? 'bookmark' : 'bookmarks'}`
                : 'Mixed origins',
            speciesLabel: tiedSpecies.join(' & ') || 'Mixed',
            speciesSub:
                tiedSpecies.length > 1
                    ? `Tie (${topSpeciesCount} each)`
                    : `${topSpeciesCount} ${topSpeciesCount === 1 ? 'bookmark' : 'bookmarks'}`
        }
    }, [allCards])

    const speciesChips = useMemo(() => {
        const counts = new Map<string, number>()
        for (const fav of items) {
            counts.set(fav.species, (counts.get(fav.species) ?? 0) + 1)
        }
        return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4)
    }, [items])

    const rarityCounts = useMemo(() => {
        const counts: Record<CardRarity, number> = {
            legendary: 0,
            epic: 0,
            rare: 0,
            common: 0
        }
        for (const card of allCards) {
            counts[card.rarity] += 1
        }
        return counts
    }, [allCards])

    const filteredCards = useMemo(() => {
        const baseFilter: FavoritesFilter = {
            ...filter,
            order: orderChoice === 'Power' ? 'Oldest' : orderChoice
        }
        const baseMatches = filterAndSortFavorites(items, baseFilter)
        const query = searchText.trim().toLowerCase()

        const mapped = baseMatches
            .map((fav) => resolvedCards.get(fav.id) ?? deriveGameCard(fav, 1))
            .filter((card) => {
                if (rarityFilter !== 'All' && card.rarity !== rarityFilter) return false
                if (!query) return true
                return (
                    card.name.toLowerCase().includes(query) ||
                    card.originName.toLowerCase().includes(query) ||
                    card.species.toLowerCase().includes(query) ||
                    card.trait.toLowerCase().includes(query)
                )
            })

        if (orderChoice === 'Power') {
            return [...mapped].sort((a, b) => b.basePower - a.basePower || b.cost - a.cost)
        }
        return mapped
    }, [items, filter, orderChoice, rarityFilter, searchText, resolvedCards])

    const hasActiveFilters =
        filter.gender !== 'All' ||
        filter.species !== 'All' ||
        filter.status !== 'All' ||
        rarityFilter !== 'All' ||
        orderChoice !== 'Power' ||
        searchText.trim().length > 0

    const handleResetFilters = (): void => {
        setFilter({ ...DEFAULT_FAVORITES_FILTER })
        setOrderChoice('Power')
        setRarityFilter('All')
        setSearchText('')
    }

    return (
        <main className="r favorites-vault-page">
            <div className="favorites-inner favorites-inner-top">
                <section className="glass favorites-vault-header" aria-label="Favorites overview">
                    <div className="favorites-vault-copy">
                        <div className="favorites-vault-eyebrow-row">
                            <span className="favorites-vault-eyebrow">Multiverse Vault</span>
                            <span className="favorites-pinned-pill">
                                {items.length} {items.length === 1 ? 'Card' : 'Cards'} Pinned
                            </span>
                        </div>
                        <h1>Favorite Characters</h1>
                        <p>
                            Your curated showcase of personal favorite characters, iconic variants,
                            and memorable encounters across the multiverse.
                        </p>
                    </div>

                    <div className="favorites-vault-stats" aria-label="Vault highlights">
                        <div className="favorites-stat-tile">
                            <span className="favorites-stat-label">Favorite Origin</span>
                            <strong className="favorites-stat-value" title={vaultStats.originLabel}>
                                {vaultStats.originLabel}
                            </strong>
                            <span className="favorites-stat-sub">{vaultStats.originSub}</span>
                        </div>

                        <div className="favorites-stat-tile favorites-stat-species">
                            <span className="favorites-stat-label">Favorite Species</span>
                            <strong className="favorites-stat-value" title={vaultStats.speciesLabel}>
                                {vaultStats.speciesLabel}
                            </strong>
                            <span className="favorites-stat-sub">{vaultStats.speciesSub}</span>
                        </div>

                        <div className="favorites-stat-tile favorites-stat-power">
                            <span className="favorites-stat-label">Top Featured Episode</span>
                            <strong
                                className="favorites-stat-value"
                                title={topEpisode?.name ?? 'Loading episode...'}
                            >
                                {items.length === 0
                                    ? 'None yet'
                                    : topEpisode?.name ?? 'Loading...'}
                            </strong>
                            <span className="favorites-stat-sub">
                                {items.length === 0
                                    ? '0 episodes'
                                    : topEpisode
                                        ? `${topEpisode.code ? `${topEpisode.code} · ` : ''}${topEpisode.appearances} ${
                                              topEpisode.appearances === 1 ? 'bookmark' : 'bookmarks'
                                          }`
                                        : 'Scanning multiverse...'}
                            </span>
                        </div>
                    </div>
                </section>

                <section className="glass favorites-filter-bar" aria-label="Filter favorites">
                    <div className="favorites-filter-top">
                        <div className="favorites-search-wrap">
                            <SearchIcon className="favorites-search-icon" aria-hidden="true" />
                            <input
                                type="search"
                                className="favorites-search-input"
                                placeholder="Search favorites by name, origin or trait..."
                                value={searchText}
                                onChange={(event) => setSearchText(event.target.value)}
                            />
                            {searchText && (
                                <button
                                    type="button"
                                    className="deck-filter-clear"
                                    onClick={() => setSearchText('')}
                                    aria-label="Clear search"
                                >
                                    ×
                                </button>
                            )}
                        </div>

                        <div className="favorites-selects">
                            <PortalSelect
                                label="Order"
                                value={orderChoice}
                                options={ORDER_OPTIONS}
                                width={186}
                                onChange={(value) => setOrderChoice(value as OrderChoice)}
                            />
                            <PortalSelect
                                label="Gender"
                                value={filter.gender}
                                options={GENDER_OPTIONS}
                                width={136}
                                onChange={(value) =>
                                    setFilter((current) => ({ ...current, gender: value }))
                                }
                            />
                            <PortalSelect
                                label="Status"
                                value={filter.status}
                                options={STATUS_OPTIONS}
                                width={126}
                                onChange={(value) =>
                                    setFilter((current) => ({ ...current, status: value }))
                                }
                            />
                        </div>
                    </div>

                    <div className="favorites-filter-bottom">
                        <div className="favorites-pill-group favorites-species-row" role="group" aria-label="Filter by species">
                            <span className="favorites-group-label">Species:</span>
                            <button
                                type="button"
                                className={`favorites-pill${
                                    filter.species === 'All' ? ' favorites-pill-active' : ''
                                }`}
                                onClick={() =>
                                    setFilter((current) => ({ ...current, species: 'All' }))
                                }
                            >
                                All ({items.length})
                            </button>
                            {speciesChips.map(([species, count]) => (
                                <button
                                    key={species}
                                    type="button"
                                    className={`favorites-pill${
                                        filter.species === species ? ' favorites-pill-active' : ''
                                    }`}
                                    onClick={() =>
                                        setFilter((current) => ({ ...current, species }))
                                    }
                                >
                                    {species} ({count})
                                </button>
                            ))}
                        </div>

                        <div className="favorites-pill-group" role="group" aria-label="Filter by rarity">
                            <span className="favorites-group-label">Rarity:</span>
                            <button
                                type="button"
                                className={`favorites-pill${
                                    rarityFilter === 'All' ? ' favorites-pill-active' : ''
                                }`}
                                onClick={() => setRarityFilter('All')}
                            >
                                All
                            </button>
                            {RARITY_ORDER.map((rarity) => (
                                <button
                                    key={rarity}
                                    type="button"
                                    className={`favorites-pill favorites-pill-${rarity}${
                                        rarityFilter === rarity ? ' favorites-pill-active' : ''
                                    }`}
                                    onClick={() => setRarityFilter(rarity)}
                                >
                                    {capitalize(rarity)} ({rarityCounts[rarity]})
                                </button>
                            ))}
                        </div>

                        <button
                            type="button"
                            className="favorites-reset-link"
                            disabled={!hasActiveFilters}
                            onClick={handleResetFilters}
                        >
                            Reset Filters
                        </button>
                    </div>
                </section>
            </div>

            <PortalCarousel ariaLabel="Favorite characters">
                <AnimatePresence initial={false} mode="popLayout">
                    {filteredCards.length > 0 ? (
                        filteredCards.map((card, index) => (
                            <motion.div
                                key={card.id}
                                style={{ flex: '0 0 auto' }}
                                initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.92 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
                                transition={{ duration: shouldReduceMotion ? 0 : 0.2, ease: 'easeOut' }}
                            >
                                <GameCard
                                    card={card}
                                    positionLabel={`${index + 1}/${filteredCards.length}`}
                                    onAction={() => dispatch(deleteFav(card.id))}
                                    actionLabel={`Remove ${card.name} from favorites`}
                                    actionDanger
                                />
                            </motion.div>
                        ))
                    ) : (
                        <motion.div
                            key="favorites-empty"
                            className="favorites-empty-inline"
                            role="status"
                            initial={shouldReduceMotion ? false : { opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: shouldReduceMotion ? 0 : 0.18, ease: 'easeOut' }}
                        >
                            <p>
                                {items.length === 0
                                    ? 'Your Multiverse Vault is empty. Favorite characters from any dossier to pin them here.'
                                    : 'No favorites match the current filters.'}
                            </p>
                            {items.length === 0 ? (
                                <Link className="btn" to="/detail/1">
                                    Explore Characters
                                </Link>
                            ) : (
                                <button type="button" className="btn g" onClick={handleResetFilters}>
                                    Reset Filters
                                </button>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </PortalCarousel>
        </main>
    )
}
