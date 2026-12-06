import type { ChangeEvent } from 'react'
import { CloseIcon, PortalSelect, SearchIcon } from '@/components'
import type { FavoritesFilterActions, FavoritesFiltersView } from '@/hooks'
import { useTranslation } from '@/i18n'
import { capitalize, cn } from '@/utils'
import {
    GENDER_OPTIONS,
    ORDER_OPTIONS,
    RARITY_ORDER,
    STATUS_OPTIONS,
    type OrderChoice
} from './favoritesData'

export interface FavoritesFilterBarProps {
    filters: FavoritesFiltersView
    actions: FavoritesFilterActions
}

export default function FavoritesFilterBar({ filters, actions }: FavoritesFilterBarProps) {
    const { t } = useTranslation()
    const {
        totalCount,
        filter,
        orderChoice,
        rarityFilter,
        searchText,
        speciesChips,
        rarityCounts,
        hasActiveFilters
    } = filters

    const handleSearchInput = (event: ChangeEvent<HTMLInputElement>): void => {
        actions.setSearchText(event.target.value)
    }

    const handleClearSearch = (): void => actions.setSearchText('')
    const handleOrderSelect = (value: string): void => actions.setOrderChoice(value as OrderChoice)
    const handleAllSpecies = (): void => actions.setSpecies('All')
    const handleAllRarity = (): void => actions.setRarityFilter('All')

    return (
        <section className="glass favorites-filter-bar" aria-label="Filter favorites">
            <div className="favorites-filter-top">
                <div className="favorites-search-wrap">
                    <SearchIcon className="favorites-search-icon" />
                    <input
                        type="search"
                        className="favorites-search-input"
                        placeholder={t.favorites.searchPlaceholder}
                        value={searchText}
                        onChange={handleSearchInput}
                    />
                    {searchText && (
                        <button
                            type="button"
                            className="deck-filter-clear"
                            onClick={handleClearSearch}
                            aria-label="Clear search"
                        >
                            <CloseIcon size={14} />
                        </button>
                    )}
                </div>

                <div className="favorites-selects">
                    <PortalSelect
                        label={t.favorites.order}
                        value={orderChoice}
                        options={ORDER_OPTIONS}
                        width={186}
                        onChange={handleOrderSelect}
                    />
                    <PortalSelect
                        label={t.favorites.gender}
                        value={filter.gender}
                        options={GENDER_OPTIONS}
                        width={136}
                        onChange={actions.setGender}
                    />
                    <PortalSelect
                        label={t.favorites.status}
                        value={filter.status}
                        options={STATUS_OPTIONS}
                        width={126}
                        onChange={actions.setStatus}
                    />
                </div>
            </div>

            <div className="favorites-filter-bottom">
                <div
                    className="favorites-pill-group favorites-species-row"
                    role="group"
                    aria-label="Filter by species"
                >
                    <span className="favorites-group-label">{t.favorites.species}</span>
                    <button
                        type="button"
                        className={cn(
                            'favorites-pill',
                            filter.species === 'All' && 'favorites-pill-active'
                        )}
                        onClick={handleAllSpecies}
                    >
                        {t.favorites.all} ({totalCount})
                    </button>
                    {speciesChips.map(([species, count]) => (
                        <button
                            key={species}
                            type="button"
                            className={cn(
                                'favorites-pill',
                                filter.species === species && 'favorites-pill-active'
                            )}
                            onClick={() => actions.setSpecies(species)}
                        >
                            {species} ({count})
                        </button>
                    ))}
                </div>

                <div className="favorites-pill-group" role="group" aria-label="Filter by rarity">
                    <span className="favorites-group-label">{t.favorites.rarity}</span>
                    <button
                        type="button"
                        className={cn(
                            'favorites-pill',
                            rarityFilter === 'All' && 'favorites-pill-active'
                        )}
                        onClick={handleAllRarity}
                    >
                        {t.favorites.all}
                    </button>
                    {RARITY_ORDER.map((rarity) => (
                        <button
                            key={rarity}
                            type="button"
                            className={cn(
                                'favorites-pill',
                                `favorites-pill-${rarity}`,
                                rarityFilter === rarity && 'favorites-pill-active'
                            )}
                            onClick={() => actions.setRarityFilter(rarity)}
                        >
                            {capitalize(rarity)} ({rarityCounts[rarity]})
                        </button>
                    ))}
                </div>

                <button
                    type="button"
                    className="favorites-reset-link"
                    disabled={!hasActiveFilters}
                    onClick={actions.resetFilters}
                >
                    {t.favorites.resetFilters}
                </button>
            </div>
        </section>
    )
}
