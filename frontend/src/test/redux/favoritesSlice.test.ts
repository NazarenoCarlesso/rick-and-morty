import { configureStore } from '@reduxjs/toolkit'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { filterAndSortFavorites, type Favorite } from '@rick-and-morty/shared'
import { favoritesAdapter } from '@/adapters'
import reducer, {
    addFav,
    deleteFav,
    fetchFavorites,
    toggleFav
} from '@/redux/slices/favoritesSlice'

const characters: Favorite[] = [
    {
        id: 2,
        name: 'Morty Smith',
        image: 'morty.png',
        gender: 'Female',
        species: 'Human',
        status: 'Alive'
    },
    {
        id: 1,
        name: 'Rick Sanchez',
        image: 'rick.png',
        gender: 'Male',
        species: 'Alien',
        status: 'Dead'
    }
]

describe('favoritesSlice (async thunks)', () => {
    afterEach(() => {
        vi.restoreAllMocks()
    })

    it('loads favorites via fetchFavorites and handles rejection', () => {
        let state = reducer(undefined, fetchFavorites.pending('req-1'))
        expect(state.status).toBe('loading')

        state = reducer(state, fetchFavorites.fulfilled(characters, 'req-1'))
        expect(state.status).toBe('succeeded')
        expect(state.items).toEqual(characters)

        state = reducer(state, fetchFavorites.rejected(new Error('Network down'), 'req-2'))
        expect(state.status).toBe('failed')
        expect(state.error).toBe('Network down')
    })

    it('adds favorites without duplicates, deletes by id, and records errors', () => {
        let state = reducer(undefined, addFav.fulfilled(characters[0], 'req-1', characters[0]))
        state = reducer(state, addFav.fulfilled(characters[1], 'req-2', characters[1]))
        state = reducer(state, addFav.fulfilled(characters[0], 'req-3', characters[0]))
        expect(state.items).toEqual(characters)

        state = reducer(state, deleteFav.fulfilled(2, 'req-4', 2))
        expect(state.items).toEqual([characters[1]])

        state = reducer(state, addFav.rejected(new Error('Add failed'), 'req-5', characters[0]))
        expect(state.error).toBe('Add failed')

        state = reducer(state, deleteFav.rejected(new Error('Delete failed'), 'req-6', 1))
        expect(state.error).toBe('Delete failed')
    })

    it('toggles a favorite via toggleFav thunk (adds when absent, removes when present)', async () => {
        const addSpy = vi.spyOn(favoritesAdapter, 'add').mockResolvedValue(characters[0])
        const removeSpy = vi.spyOn(favoritesAdapter, 'remove').mockResolvedValue(characters[0].id)

        const store = configureStore({ reducer: { favorites: reducer } })

        await store.dispatch(toggleFav(characters[0]))
        expect(addSpy).toHaveBeenCalledTimes(1)
        expect(store.getState().favorites.items).toEqual([characters[0]])

        await store.dispatch(toggleFav(characters[0]))
        expect(removeSpy).toHaveBeenCalledWith(characters[0].id)
        expect(store.getState().favorites.items).toEqual([])
    })

    it('filters and orders items using shared domain logic', () => {
        expect(filterAndSortFavorites(characters, { gender: 'Female' })).toEqual([characters[0]])
        expect(filterAndSortFavorites(characters, { species: 'Alien' })).toEqual([characters[1]])
        expect(filterAndSortFavorites(characters, { status: 'Dead' })).toEqual([characters[1]])
        expect(
            filterAndSortFavorites(characters, { order: 'Ascending' }).map(({ id }) => id)
        ).toEqual([1, 2])
        expect(
            filterAndSortFavorites(characters, { order: 'Descending' }).map(({ id }) => id)
        ).toEqual([2, 1])
    })
})
