import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { hasFavorite, type Favorite, type FavoriteInput } from '@rick-and-morty/shared'
import { favoritesAdapter } from '@/adapters'

export interface FavoritesState {
    items: Favorite[]
    status: 'idle' | 'loading' | 'succeeded' | 'failed'
    error: string | null
}

const initialState: FavoritesState = {
    items: [],
    status: 'idle',
    error: null
}

export const fetchFavorites = createAsyncThunk<Favorite[]>(
    'favorites/fetchAll',
    async () => favoritesAdapter.getAll()
)

export const addFav = createAsyncThunk<Favorite, FavoriteInput>(
    'favorites/add',
    async (character) => favoritesAdapter.add(character)
)

export const deleteFav = createAsyncThunk<number, number>(
    'favorites/delete',
    async (id) => favoritesAdapter.remove(id)
)

export const toggleFav = createAsyncThunk<
    void,
    FavoriteInput,
    { state: { favorites: FavoritesState } }
>('favorites/toggle', async (character, { dispatch, getState }) => {
    const id = Number(character.id)
    if (hasFavorite(getState().favorites.items, id)) {
        await dispatch(deleteFav(id))
    } else {
        await dispatch(
            addFav({
                id,
                name: character.name,
                image: character.image,
                species: character.species,
                gender: character.gender,
                status: character.status
            })
        )
    }
})

const favoritesSlice = createSlice({
    name: 'favorites',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchFavorites.pending, (state) => {
                state.status = 'loading'
                state.error = null
            })
            .addCase(fetchFavorites.fulfilled, (state, { payload }) => {
                state.status = 'succeeded'
                state.items = payload
            })
            .addCase(fetchFavorites.rejected, (state, action) => {
                state.status = 'failed'
                state.error = action.error.message ?? 'Failed to fetch favorites'
            })
            .addCase(addFav.fulfilled, (state, { payload }) => {
                if (!hasFavorite(state.items, payload.id)) {
                    state.items.push(payload)
                }
                state.error = null
            })
            .addCase(addFav.rejected, (state, action) => {
                state.error = action.error.message ?? 'Failed to add favorite'
            })
            .addCase(deleteFav.fulfilled, (state, { payload: id }) => {
                state.items = state.items.filter((character) => character.id !== id)
                state.error = null
            })
            .addCase(deleteFav.rejected, (state, action) => {
                state.error = action.error.message ?? 'Failed to delete favorite'
            })
    }
})

export default favoritesSlice.reducer
