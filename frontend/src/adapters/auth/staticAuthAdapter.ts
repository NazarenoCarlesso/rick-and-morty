import type {
    AuthAdapter,
    AuthUser,
    LoginCredentials,
    RegisterCredentials
} from '@rick-and-morty/shared'

export function createStaticAuthAdapter(): AuthAdapter {
    return {
        async getCurrentUser(): Promise<AuthUser | null> {
            return null
        },

        async register(_credentials: RegisterCredentials): Promise<AuthUser> {
            throw new Error('Accounts require API mode (or Firebase auth)')
        },

        async login(_credentials: LoginCredentials): Promise<AuthUser> {
            throw new Error('Accounts require API mode (or Firebase auth)')
        },

        async logout(): Promise<void> {
            // No-op in static mode
        }
    }
}
