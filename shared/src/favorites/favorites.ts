import { DomainError } from '../errors.js'
import { DEFAULT_FAVORITES_FILTER } from './constants.js'
import type { Favorite, FavoritesFilter } from './types.js'

export function normalizeFavorite(character: unknown): Favorite {
    if (!character || typeof character !== 'object') {
        throw new DomainError('INVALID_FAVORITE', 'Favorite character must be an object')
    }

    const input = character as Record<string, unknown>
    const id = Number(input.id)
    if (!Number.isInteger(id) || id < 1) {
        throw new DomainError('INVALID_FAVORITE', 'Favorite character requires a valid positive integer id')
    }

    const name = typeof input.name === 'string' ? input.name.trim() : ''
    if (!name) {
        throw new DomainError('INVALID_FAVORITE', 'Favorite character requires a non-empty name')
    }

    return {
        id,
        name,
        image: typeof input.image === 'string' ? input.image : '',
        species: typeof input.species === 'string' && input.species ? input.species : 'unknown',
        gender: typeof input.gender === 'string' && input.gender ? input.gender : 'unknown',
        status: typeof input.status === 'string' && input.status ? input.status : 'unknown'
    }
}

export function hasFavorite(favorites: readonly Favorite[], id: number | string): boolean {
    const targetId = Number(id)
    if (!Number.isInteger(targetId)) return false
    return Array.isArray(favorites) && favorites.some((item) => Number(item.id) === targetId)
}

export function filterAndSortFavorites(
    favorites: readonly Favorite[],
    filters: Partial<FavoritesFilter> = {}
): Favorite[] {
    if (!Array.isArray(favorites)) return []

    const {
        gender = DEFAULT_FAVORITES_FILTER.gender,
        species = DEFAULT_FAVORITES_FILTER.species,
        status = DEFAULT_FAVORITES_FILTER.status,
        order = DEFAULT_FAVORITES_FILTER.order
    } = filters

    const filtered = favorites.filter((character) => {
        if (gender !== 'All' && character.gender !== gender) return false
        if (species !== 'All' && character.species !== species) return false
        if (status !== 'All' && character.status !== status) return false
        return true
    })

    if (order === 'Newest') {
        return [...filtered].reverse()
    }
    if (order === 'Ascending') {
        return [...filtered].sort((a, b) => Number(a.id) - Number(b.id))
    }
    if (order === 'Descending') {
        return [...filtered].sort((a, b) => Number(b.id) - Number(a.id))
    }

    return filtered
}
