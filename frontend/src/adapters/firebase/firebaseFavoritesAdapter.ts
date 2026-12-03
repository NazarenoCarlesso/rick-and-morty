import {
    collection,
    deleteDoc,
    doc,
    getDocs,
    orderBy,
    query,
    serverTimestamp,
    setDoc
} from 'firebase/firestore'
import {
    hasFavorite,
    normalizeFavorite,
    type Favorite,
    type FavoritesAdapter
} from '@rick-and-morty/shared'
import { getFirebaseServices } from './firebaseClient'

export function createFirebaseFavoritesAdapter({
    fallback
}: {
    fallback: FavoritesAdapter
}): FavoritesAdapter {
    async function getAuthenticatedUid(): Promise<string | null> {
        const { auth } = getFirebaseServices()
        await auth.authStateReady()
        return auth.currentUser?.uid ?? null
    }

    async function loadAllForUser(uid: string): Promise<Favorite[]> {
        const { db } = getFirebaseServices()
        const colRef = collection(db, 'profiles', uid, 'favorites')
        const snap = await getDocs(query(colRef, orderBy('createdAt', 'asc')))
        return snap.docs.map((item) => normalizeFavorite(item.data()))
    }

    return {
        async getAll(): Promise<Favorite[]> {
            const uid = await getAuthenticatedUid()
            if (!uid) return fallback.getAll()
            return loadAllForUser(uid)
        },

        async add(character: Favorite): Promise<Favorite> {
            const uid = await getAuthenticatedUid()
            if (!uid) return fallback.add(character)

            const normalized = normalizeFavorite(character)
            const existing = await loadAllForUser(uid)
            if (hasFavorite(existing, normalized.id)) {
                throw new Error('Character is already in favorites')
            }

            const { db } = getFirebaseServices()
            const docRef = doc(db, 'profiles', uid, 'favorites', String(normalized.id))
            await setDoc(docRef, {
                ...normalized,
                createdAt: serverTimestamp()
            })
            return normalized
        },

        async remove(id: number): Promise<number> {
            const uid = await getAuthenticatedUid()
            if (!uid) return fallback.remove(id)

            const { db } = getFirebaseServices()
            await deleteDoc(doc(db, 'profiles', uid, 'favorites', String(id)))
            return id
        }
    }
}
