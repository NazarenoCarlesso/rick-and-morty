export interface AuthUser {
    id: string
    email: string
    displayName: string
    avatarUrl: string | null
}

export interface RegisterCredentials {
    email: string
    password: string
    displayName: string
}

export interface LoginCredentials {
    email: string
    password: string
}

export interface AuthAdapter {
    getCurrentUser(): Promise<AuthUser | null>
    register(credentials: RegisterCredentials): Promise<AuthUser>
    login(credentials: LoginCredentials): Promise<AuthUser>
    loginWithGoogle?(): Promise<AuthUser>
    logout(): Promise<void>
}
