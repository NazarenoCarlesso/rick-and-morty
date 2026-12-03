import { configureStore } from '@reduxjs/toolkit'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createInitialProfile } from '@rick-and-morty/shared'
import { authAdapter, favoritesAdapter, progressionAdapter } from '@/adapters'
import authReducer, { loginUser, logoutUser } from '@/redux/slices/authSlice'
import battleReducer from '@/redux/slices/battleSlice'
import favoritesReducer from '@/redux/slices/favoritesSlice'
import progressionReducer, { openPack } from '@/redux/slices/progressionSlice'

function createTestStore() {
    return configureStore({
        reducer: {
            auth: authReducer,
            battle: battleReducer,
            favorites: favoritesReducer,
            progression: progressionReducer
        }
    })
}

describe('authSlice account sync', () => {
    afterEach(() => {
        vi.restoreAllMocks()
    })

    it('reloads profile and favorites and resets battle on login and logout', async () => {
        const profile = createInitialProfile()
        const loginSpy = vi.spyOn(authAdapter, 'login').mockResolvedValue({
            id: 'u-1',
            email: 'rick@citadel.io',
            displayName: 'Rick C-137',
            avatarUrl: null
        })
        const logoutSpy = vi.spyOn(authAdapter, 'logout').mockResolvedValue()
        const getProfileSpy = vi.spyOn(progressionAdapter, 'getProfile').mockResolvedValue(profile)
        const openPackSpy = vi.spyOn(progressionAdapter, 'openPack').mockResolvedValue({
            profile,
            pulledCardIds: [1, 2, 3, 4, 5],
            newCardIds: [5],
            duplicateCardIds: [1, 2, 3, 4],
            duplicateRefund: 40
        })
        const getFavoritesSpy = vi.spyOn(favoritesAdapter, 'getAll').mockResolvedValue([])

        const store = createTestStore()

        await store.dispatch(loginUser({ email: 'rick@citadel.io', password: 'password1' }))
        expect(loginSpy).toHaveBeenCalledTimes(1)
        expect(store.getState().auth.user?.displayName).toBe('Rick C-137')
        expect(store.getState().battle.match).toBeNull()
        expect(getProfileSpy).toHaveBeenCalledTimes(1)
        expect(getFavoritesSpy).toHaveBeenCalledTimes(1)

        await store.dispatch(openPack())
        expect(openPackSpy).toHaveBeenCalledTimes(1)
        expect(store.getState().progression.lastPackResult).not.toBeNull()

        await store.dispatch(logoutUser())
        expect(logoutSpy).toHaveBeenCalledTimes(1)
        expect(store.getState().auth.user).toBeNull()
        expect(store.getState().progression.lastPackResult).toBeNull()
        expect(getProfileSpy).toHaveBeenCalledTimes(2)
        expect(getFavoritesSpy).toHaveBeenCalledTimes(2)
    })
})
