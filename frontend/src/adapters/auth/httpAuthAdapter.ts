import type {
    AuthAdapter,
    AuthUser,
    LoginCredentials,
    RegisterCredentials
} from '@rick-and-morty/shared'
import type { HttpClient } from '../httpClient'

export function createHttpAuthAdapter(httpClient: HttpClient): AuthAdapter {
    return {
        async getCurrentUser(): Promise<AuthUser | null> {
            return httpClient.get<AuthUser | null>('/api/auth/me')
        },

        async register(credentials: RegisterCredentials): Promise<AuthUser> {
            return httpClient.post<AuthUser>('/api/auth/register', credentials)
        },

        async login(credentials: LoginCredentials): Promise<AuthUser> {
            return httpClient.post<AuthUser>('/api/auth/login', credentials)
        },

        async logout(): Promise<void> {
            await httpClient.post<void>('/api/auth/logout')
        }
    }
}
