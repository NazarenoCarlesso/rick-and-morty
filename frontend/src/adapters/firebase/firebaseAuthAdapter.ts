import {
    GoogleAuthProvider,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signInWithPopup,
    signOut,
    updateProfile,
    type User
} from 'firebase/auth'
import type {
    AuthAdapter,
    AuthUser,
    LoginCredentials,
    RegisterCredentials
} from '@rick-and-morty/shared'
import { getFirebaseServices } from './firebaseClient'

function toAuthUser(user: User): AuthUser {
    return {
        id: user.uid,
        email: user.email ?? '',
        displayName: user.displayName || user.email?.split('@')[0] || 'Multiverse Traveler',
        avatarUrl: user.photoURL ?? null
    }
}

export function createFirebaseAuthAdapter(): AuthAdapter {
    return {
        async getCurrentUser(): Promise<AuthUser | null> {
            const { auth } = getFirebaseServices()
            await auth.authStateReady()
            return auth.currentUser ? toAuthUser(auth.currentUser) : null
        },

        async register({ email, password, displayName }: RegisterCredentials): Promise<AuthUser> {
            const { auth } = getFirebaseServices()
            const credential = await createUserWithEmailAndPassword(auth, email, password)
            if (displayName.trim()) {
                await updateProfile(credential.user, { displayName: displayName.trim() })
            }
            return toAuthUser(credential.user)
        },

        async login({ email, password }: LoginCredentials): Promise<AuthUser> {
            const { auth } = getFirebaseServices()
            const credential = await signInWithEmailAndPassword(auth, email, password)
            return toAuthUser(credential.user)
        },

        async loginWithGoogle(): Promise<AuthUser> {
            const { auth } = getFirebaseServices()
            const provider = new GoogleAuthProvider()
            const credential = await signInWithPopup(auth, provider)
            return toAuthUser(credential.user)
        },

        async logout(): Promise<void> {
            const { auth } = getFirebaseServices()
            await signOut(auth)
        }
    }
}
