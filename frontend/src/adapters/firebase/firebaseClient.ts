import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app'
import { getAuth, type Auth } from 'firebase/auth'
import { getFirestore, type Firestore } from 'firebase/firestore'

export interface FirebaseServices {
    app: FirebaseApp
    auth: Auth
    db: Firestore
}

let cachedServices: FirebaseServices | null = null

export function hasFirebaseConfig(): boolean {
    return Boolean(
        import.meta.env.VITE_FIREBASE_API_KEY &&
            import.meta.env.VITE_FIREBASE_AUTH_DOMAIN &&
            import.meta.env.VITE_FIREBASE_PROJECT_ID &&
            import.meta.env.VITE_FIREBASE_APP_ID
    )
}

export function getFirebaseServices(): FirebaseServices {
    if (cachedServices) return cachedServices

    const config = {
        apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
        authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
        projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
        appId: import.meta.env.VITE_FIREBASE_APP_ID
    }

    const app = getApps().length > 0 ? getApp() : initializeApp(config)
    const auth = getAuth(app)
    const db = getFirestore(app)

    cachedServices = { app, auth, db }
    return cachedServices
}
