import { useMemo, useState, type ChangeEvent } from 'react'
import { useSelector } from 'react-redux'
import {
    DEFAULT_FAVORITES_FILTER,
    filterAndSortFavorites,
    type FavoritesFilter
} from '@rick-and-morty/shared'
import type { RootState } from '../redux/store'
import Cards from './Cards'
import Portal from './Portal'

export default function Favorites() {
    const items = useSelector((state: RootState) => state.items)
    const [filter, setFilter] = useState<FavoritesFilter>({ ...DEFAULT_FAVORITES_FILTER })

    const filteredFavorites = useMemo(
        () => filterAndSortFavorites(items, filter),
        [items, filter]
    )

    const handleFilterChange = (event: ChangeEvent<HTMLSelectElement>): void => {
        const { name, value } = event.target
        setFilter((current) => ({ ...current, [name]: value }))
    }

    return (
        <main className="r favorites-page">
            <Portal position="left" />
            <Portal position="right" />

            <div className="favorites-content">
                <Cards characters={filteredFavorites} />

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
