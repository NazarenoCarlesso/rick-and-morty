import type { FavoritesFilter } from './types.js'

export const DEFAULT_FAVORITES_FILTER: Readonly<FavoritesFilter> = Object.freeze({
    gender: 'All',
    species: 'All',
    status: 'All',
    order: 'Oldest'
})
