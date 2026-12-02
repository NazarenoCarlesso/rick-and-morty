import { useEffect, useMemo, useState } from 'react'
import {
    DEFAULT_FAVORITES_FILTER,
    deriveGameCard,
    filterAndSortFavorites,
    type CardRarity,
    type FavoritesFilter,
    type GameCard as GameCardType
} from '@rick-and-morty/shared'
import { resolveGameCards, resolveTopFeaturedEpisode, type TopEpisodeSummary } from '@/adapters'
import {
    computeRarityCounts,
    computeSpeciesChips,
    computeVaultStats,
    type OrderChoice,
    type RarityFilter
} from '@/pages/Favorites/favoritesData'
import { deleteFav, useAppDispatch, useAppSelector } from '@/redux'

export interface FavoritesFiltersView {
    totalCount: number
    filter: FavoritesFilter
    orderChoice: OrderChoice
    rarityFilter: RarityFilter
    searchText: string
    speciesChips: Array<[string, number]>
    rarityCounts: Record<CardRarity, number>
    hasActiveFilters: boolean
}

export interface FavoritesFilterActions {
    setSearchText: (value: string) => void
    setOrderChoice: (value: OrderChoice) => void
    setGender: (value: string) => void
    setStatus: (value: string) => void
    setSpecies: (value: string) => void
    setRarityFilter: (value: RarityFilter) => void
    resetFilters: () => void
}

export function useFavoritesVault() {
    const dispatch = useAppDispatch()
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
                if (!cancelled) setTopEpisode(summary)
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

    const vaultStats = useMemo(() => computeVaultStats(allCards), [allCards])
    const speciesChips = useMemo(() => computeSpeciesChips(items), [items])
    const rarityCounts = useMemo(() => computeRarityCounts(allCards), [allCards])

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

    const filters: FavoritesFiltersView = {
        totalCount: items.length,
        filter,
        orderChoice,
        rarityFilter,
        searchText,
        speciesChips,
        rarityCounts,
        hasActiveFilters
    }

    const filterActions: FavoritesFilterActions = {
        setSearchText,
        setOrderChoice,
        setGender: (gender) => setFilter((current) => ({ ...current, gender })),
        setStatus: (status) => setFilter((current) => ({ ...current, status })),
        setSpecies: (species) => setFilter((current) => ({ ...current, species })),
        setRarityFilter,
        resetFilters: () => {
            setFilter({ ...DEFAULT_FAVORITES_FILTER })
            setOrderChoice('Power')
            setRarityFilter('All')
            setSearchText('')
        }
    }

    const removeFavorite = (cardId: number): void => {
        dispatch(deleteFav(cardId))
    }

    return {
        totalCount: items.length,
        topEpisode,
        vaultStats,
        filteredCards,
        filters,
        filterActions,
        removeFavorite
    }
}
