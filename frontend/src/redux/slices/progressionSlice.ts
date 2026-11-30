import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import type { OpenPackResult, PlayerProfile } from '@rick-and-morty/shared'
import { progressionAdapter } from '../../adapters'

export interface ProgressionState {
    profile: PlayerProfile | null
    lastPackResult: OpenPackResult | null
    status: 'idle' | 'loading' | 'succeeded' | 'failed'
    error: string | null
}

const initialState: ProgressionState = {
    profile: null,
    lastPackResult: null,
    status: 'idle',
    error: null
}

export const fetchProfile = createAsyncThunk<PlayerProfile>(
    'progression/fetchProfile',
    async () => progressionAdapter.getProfile()
)

export const openPack = createAsyncThunk<OpenPackResult>(
    'progression/openPack',
    async () => progressionAdapter.openPack()
)

export const saveActiveDeck = createAsyncThunk<PlayerProfile, number[]>(
    'progression/saveDeck',
    async (cardIds) => progressionAdapter.saveDeck(cardIds)
)

const progressionSlice = createSlice({
    name: 'progression',
    initialState,
    reducers: {
        clearLastPackResult(state) {
            state.lastPackResult = null
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchProfile.pending, (state) => {
                state.status = 'loading'
                state.error = null
            })
            .addCase(fetchProfile.fulfilled, (state, { payload }) => {
                state.status = 'succeeded'
                state.profile = payload
            })
            .addCase(fetchProfile.rejected, (state, action) => {
                state.status = 'failed'
                state.error = action.error.message ?? 'Failed to load profile'
            })
            .addCase(openPack.fulfilled, (state, { payload }) => {
                state.profile = payload.profile
                state.lastPackResult = payload
                state.error = null
            })
            .addCase(openPack.rejected, (state, action) => {
                state.error = action.error.message ?? 'Failed to open pack'
            })
            .addCase(saveActiveDeck.fulfilled, (state, { payload }) => {
                state.profile = payload
                state.error = null
            })
            .addCase(saveActiveDeck.rejected, (state, action) => {
                state.error = action.error.message ?? 'Failed to save deck'
            })
    }
})

export const { clearLastPackResult } = progressionSlice.actions
export default progressionSlice.reducer
