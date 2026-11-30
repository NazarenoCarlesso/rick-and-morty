import { configureStore } from '@reduxjs/toolkit'
import battleReducer from './slices/battleSlice'
import favoritesReducer from './slices/favoritesSlice'
import progressionReducer from './slices/progressionSlice'

const store = configureStore({
    reducer: {
        favorites: favoritesReducer,
        progression: progressionReducer,
        battle: battleReducer
    }
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch

export default store
