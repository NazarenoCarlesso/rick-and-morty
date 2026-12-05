import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import type {
    CustomOpponentChallenge,
    MatchState,
    PlayTurnOutput,
    TurnResult
} from '@rick-and-morty/shared'
import { battleAdapter } from '@/adapters'
import { fetchProfile } from './progressionSlice'

export interface BattleState {
    match: MatchState | null
    lastTurnResult: TurnResult | null
    status: 'idle' | 'loading' | 'succeeded' | 'failed'
    error: string | null
}

const initialState: BattleState = {
    match: null,
    lastTurnResult: null,
    status: 'idle',
    error: null
}

export const startBattleMatch = createAsyncThunk<
    MatchState,
    string | CustomOpponentChallenge | undefined
>('battle/startMatch', async (opponent) => battleAdapter.createMatch(opponent))

export const playBattleTurn = createAsyncThunk<
    PlayTurnOutput,
    { matchId: string; cardId: number }
>('battle/playTurn', async ({ matchId, cardId }, { dispatch }) => {
    const result = await battleAdapter.playTurn(matchId, cardId)
    if (result.match.status === 'finished') {
        dispatch(fetchProfile())
    }
    return result
})

export const surrenderBattleMatch = createAsyncThunk<MatchState, string>(
    'battle/surrenderMatch',
    async (matchId, { dispatch }) => {
        const finished = await battleAdapter.surrenderMatch(matchId)
        dispatch(fetchProfile())
        return finished
    }
)

const battleSlice = createSlice({
    name: 'battle',
    initialState,
    reducers: {
        resetBattle(state) {
            state.match = null
            state.lastTurnResult = null
            state.status = 'idle'
            state.error = null
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(startBattleMatch.pending, (state) => {
                state.status = 'loading'
                state.error = null
            })
            .addCase(startBattleMatch.fulfilled, (state, { payload }) => {
                state.status = 'succeeded'
                state.match = payload
                state.lastTurnResult = null
            })
            .addCase(startBattleMatch.rejected, (state, action) => {
                state.status = 'failed'
                state.error = action.error.message ?? 'Failed to start match'
            })
            .addCase(playBattleTurn.pending, (state) => {
                state.status = 'loading'
                state.error = null
            })
            .addCase(playBattleTurn.fulfilled, (state, { payload }) => {
                state.status = 'succeeded'
                state.match = payload.match
                state.lastTurnResult = payload.turnResult
            })
            .addCase(playBattleTurn.rejected, (state, action) => {
                state.status = 'failed'
                state.error = action.error.message ?? 'Failed to play turn'
            })
            .addCase(surrenderBattleMatch.pending, (state) => {
                state.status = 'loading'
                state.error = null
            })
            .addCase(surrenderBattleMatch.fulfilled, (state, { payload }) => {
                state.status = 'succeeded'
                state.match = payload
            })
            .addCase(surrenderBattleMatch.rejected, (state, action) => {
                state.status = 'failed'
                state.error = action.error.message ?? 'Failed to surrender match'
            })
    }
})

export const { resetBattle } = battleSlice.actions
export default battleSlice.reducer
