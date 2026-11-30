import { describe, expect, it } from 'vitest'
import { filterAndSortFavorites, type Favorite } from '@rick-and-morty/shared'
import reducer, { addFav, deleteFav, fetchFavorites } from '../../redux/slices/favoritesSlice'

const characters: Favorite[] = [
    { id: 2, name: 'Morty Smith', image: 'morty.png', gender: 'Female', species: 'Human', status: 'Alive' },
    { id: 1, name: 'Rick Sanchez', image: 'rick.png', gender: 'Male', species: 'Alien', status: 'Dead' }
]

describe('favoritesSlice (async thunks)', () => {
    it('loads favorites via fetchFavorites', () => {
        let state = reducer(undefined, fetchFavorites.pending('req-1'))
        expect(state.status).toBe('loading')

        state = reducer(state, fetchFavorites.fulfilled(characters, 'req-1'))
        expect(state.status).toBe('succeeded')
        expect(state.items).toEqual(characters)
    })

    it('adds favorites without duplicates and deletes by id', () => {
        let state = reducer(undefined, addFav.fulfilled(characters[0], 'req-1', characters[0]))
        state = reducer(state, addFav.fulfilled(characters[1], 'req-2', characters[1]))
        state = reducer(state, addFav.fulfilled(characters[0], 'req-3', characters[0]))
        expect(state.items).toEqual(characters)

        state = reducer(state, deleteFav.fulfilled(2, 'req-4', 2))
        expect(state.items).toEqual([characters[1]])
    })

    it('filters and orders items using shared domain logic', () => {
        expect(filterAndSortFavorites(characters, { gender: 'Female' })).toEqual([characters[0]])
        expect(filterAndSortFavorites(characters, { species: 'Alien' })).toEqual([characters[1]])
        expect(filterAndSortFavorites(characters, { status: 'Dead' })).toEqual([characters[1]])
        expect(filterAndSortFavorites(characters, { order: 'Ascending' }).map(({ id }) => id)).toEqual([1, 2])
        expect(filterAndSortFavorites(characters, { order: 'Descending' }).map(({ id }) => id)).toEqual([2, 1])
    })
})
