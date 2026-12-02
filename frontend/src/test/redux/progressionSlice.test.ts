import { describe, expect, it } from 'vitest'
import { createInitialProfile, type OpenPackResult } from '@rick-and-morty/shared'
import reducer, {
    clearLastPackResult,
    fetchProfile,
    openPack,
    saveActiveDeck
} from '@/redux/slices/progressionSlice'

const baseProfile = createInitialProfile()

describe('progressionSlice', () => {
    it('loads profile and handles fetchProfile errors', () => {
        let state = reducer(undefined, fetchProfile.pending('req-1'))
        expect(state.status).toBe('loading')
        expect(state.error).toBeNull()

        state = reducer(state, fetchProfile.fulfilled(baseProfile, 'req-1'))
        expect(state.status).toBe('succeeded')
        expect(state.profile).toEqual(baseProfile)

        state = reducer(state, fetchProfile.rejected(new Error('Profile unavailable'), 'req-2'))
        expect(state.status).toBe('failed')
        expect(state.error).toBe('Profile unavailable')
    })

    it('updates profile and stores/clears lastPackResult on openPack', () => {
        const updatedProfile = { ...baseProfile, portalFluid: 8, ownedCardIds: [...baseProfile.ownedCardIds, 99] }
        const packResult: OpenPackResult = {
            pulledCardIds: [1, 2, 3, 4, 99],
            newCardIds: [99],
            duplicateCardIds: [1, 2, 3, 4],
            duplicateRefund: 32,
            profile: updatedProfile
        }

        let state = reducer(undefined, openPack.fulfilled(packResult, 'req-1'))
        expect(state.profile).toEqual(updatedProfile)
        expect(state.lastPackResult).toEqual(packResult)
        expect(state.error).toBeNull()

        state = reducer(state, clearLastPackResult())
        expect(state.lastPackResult).toBeNull()

        state = reducer(state, openPack.rejected(new Error('Not enough PF'), 'req-2'))
        expect(state.error).toBe('Not enough PF')
    })

    it('updates profile on saveActiveDeck and captures validation errors', () => {
        const updated = { ...baseProfile, activeDeckIds: [8, 7, 6, 5, 4, 3, 2, 1] }
        let state = reducer(
            undefined,
            saveActiveDeck.fulfilled(updated, 'req-1', updated.activeDeckIds)
        )
        expect(state.profile).toEqual(updated)
        expect(state.error).toBeNull()

        state = reducer(
            state,
            saveActiveDeck.rejected(new Error('Deck exceeds energy budget'), 'req-2', [1])
        )
        expect(state.error).toBe('Deck exceeds energy budget')
    })
})
