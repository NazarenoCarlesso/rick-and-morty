import { type ReactElement } from 'react'
import { combineReducers, configureStore } from '@reduxjs/toolkit'
import { render } from '@testing-library/react'
import { LazyMotion, domAnimation } from 'motion/react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router'
import { I18nProvider, type Locale } from '@/i18n'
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
    locale?: Locale
}

export function renderWithProviders(
    ui: ReactElement,
    { route = '/', preloadedState, locale = 'en' }: RenderWithProvidersOptions = {}
) {
    const store = configureStore({
        reducer: rootReducer,
        preloadedState
    })

    const result = render(
        <Provider store={store}>
            <I18nProvider initialLocale={locale}>
                <LazyMotion features={domAnimation}>
                    <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
                </LazyMotion>
            </I18nProvider>
        </Provider>
    )

    return { store, ...result }
}
