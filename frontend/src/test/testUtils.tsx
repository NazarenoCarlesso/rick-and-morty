import { type ReactElement } from 'react'
import { combineReducers, configureStore } from '@reduxjs/toolkit'
import { render } from '@testing-library/react'
import { LazyMotion, domAnimation } from 'motion/react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router'
import authReducer from '@/redux/slices/authSlice'
import battleReducer from '@/redux/slices/battleSlice'
import favoritesReducer from '@/redux/slices/favoritesSlice'
import progressionReducer from '@/redux/slices/progressionSlice'

const rootReducer = combineReducers({
    auth: authReducer,
    favorites: favoritesReducer,
    progression: progressionReducer,
    battle: battleReducer
})

export type TestRootState = ReturnType<typeof rootReducer>

export interface RenderWithProvidersOptions {
    route?: string
    preloadedState?: Partial<TestRootState>
}

export function renderWithProviders(
    ui: ReactElement,
    { route = '/', preloadedState }: RenderWithProvidersOptions = {}
) {
    const store = configureStore({
        reducer: rootReducer,
        preloadedState
    })

    const result = render(
        <Provider store={store}>
            <LazyMotion features={domAnimation}>
                <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
            </LazyMotion>
        </Provider>
    )

    return { store, ...result }
}
