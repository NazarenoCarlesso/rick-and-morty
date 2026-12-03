import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import type { AuthUser, LoginCredentials, RegisterCredentials } from '@rick-and-morty/shared'
import { authAdapter } from '@/adapters'
import { resetBattle } from './battleSlice'
import { fetchFavorites } from './favoritesSlice'
import { clearLastPackResult, fetchProfile } from './progressionSlice'

export interface AuthState {
    user: AuthUser | null
    status: 'idle' | 'loading' | 'succeeded' | 'failed'
    error: string | null
}

const initialState: AuthState = {
    user: null,
    status: 'idle',
    error: null
}

export const fetchCurrentUser = createAsyncThunk<AuthUser | null>(
    'auth/fetchCurrentUser',
    async () => authAdapter.getCurrentUser()
)

export const loginUser = createAsyncThunk<AuthUser, LoginCredentials, { rejectValue: string }>(
    'auth/login',
    async (credentials, { dispatch, rejectWithValue }) => {
        try {
            const user = await authAdapter.login(credentials)
            dispatch(resetBattle())
            dispatch(clearLastPackResult())
            dispatch(fetchProfile())
            dispatch(fetchFavorites())
            return user
        } catch (error) {
            return rejectWithValue(error instanceof Error ? error.message : 'Login failed')
        }
    }
)

export const registerUser = createAsyncThunk<
    AuthUser,
    RegisterCredentials,
    { rejectValue: string }
>('auth/register', async (credentials, { dispatch, rejectWithValue }) => {
    try {
        const user = await authAdapter.register(credentials)
        dispatch(resetBattle())
        dispatch(clearLastPackResult())
        dispatch(fetchProfile())
        dispatch(fetchFavorites())
        return user
    } catch (error) {
        return rejectWithValue(error instanceof Error ? error.message : 'Registration failed')
    }
})

export const loginWithGoogle = createAsyncThunk<AuthUser, void, { rejectValue: string }>(
    'auth/loginWithGoogle',
    async (_, { dispatch, rejectWithValue }) => {
        if (!authAdapter.loginWithGoogle) {
            return rejectWithValue('Google sign-in is not available in this mode')
        }
        try {
            const user = await authAdapter.loginWithGoogle()
            dispatch(resetBattle())
            dispatch(clearLastPackResult())
            dispatch(fetchProfile())
            dispatch(fetchFavorites())
            return user
        } catch (error) {
            return rejectWithValue(error instanceof Error ? error.message : 'Google sign-in failed')
        }
    }
)

export const logoutUser = createAsyncThunk<void>('auth/logout', async (_, { dispatch }) => {
    await authAdapter.logout()
    dispatch(resetBattle())
    dispatch(clearLastPackResult())
    dispatch(fetchProfile())
    dispatch(fetchFavorites())
})

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        clearAuthError(state) {
            state.error = null
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchCurrentUser.fulfilled, (state, action) => {
                state.user = action.payload
                state.status = 'succeeded'
            })
            .addCase(fetchCurrentUser.rejected, (state) => {
                state.user = null
                state.status = 'failed'
            })
            .addCase(loginUser.pending, (state) => {
                state.status = 'loading'
                state.error = null
            })
            .addCase(loginUser.fulfilled, (state, action) => {
                state.user = action.payload
                state.status = 'succeeded'
                state.error = null
            })
            .addCase(loginUser.rejected, (state, action) => {
                state.status = 'failed'
                state.error = action.payload ?? action.error.message ?? 'Login failed'
            })
            .addCase(registerUser.pending, (state) => {
                state.status = 'loading'
                state.error = null
            })
            .addCase(registerUser.fulfilled, (state, action) => {
                state.user = action.payload
                state.status = 'succeeded'
                state.error = null
            })
            .addCase(registerUser.rejected, (state, action) => {
                state.status = 'failed'
                state.error = action.payload ?? action.error.message ?? 'Registration failed'
            })
            .addCase(loginWithGoogle.pending, (state) => {
                state.status = 'loading'
                state.error = null
            })
            .addCase(loginWithGoogle.fulfilled, (state, action) => {
                state.user = action.payload
                state.status = 'succeeded'
                state.error = null
            })
            .addCase(loginWithGoogle.rejected, (state, action) => {
                state.status = 'failed'
                state.error = action.payload ?? action.error.message ?? 'Google sign-in failed'
            })
            .addCase(logoutUser.fulfilled, (state) => {
                state.user = null
                state.status = 'idle'
                state.error = null
            })
    }
})

export const { clearAuthError } = authSlice.actions
export default authSlice.reducer
