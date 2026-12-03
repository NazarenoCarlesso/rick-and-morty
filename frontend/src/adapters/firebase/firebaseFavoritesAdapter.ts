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
    filterAndSortFavorites,
    hasFavorite,
    normalizeFavorite,
    type Favorite,
    type FavoritesAdapter,
    type FavoritesFilter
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
        async getAll(filters: FavoritesFilter = {}): Promise<Favorite[]> {
            const uid = await getAuthenticatedUid()
            if (!uid) return fallback.getAll(filters)
            const all = await loadAllForUser(uid)
            return filterAndSortFavorites(all, filters)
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

        async remove(id: number | string): Promise<Favorite | null> {
            const uid = await getAuthenticatedUid()
            if (!uid) return fallback.remove(id)

            const numericId = Number(id)
            const existing = await loadAllForUser(uid)
            const target = existing.find((item) => item.id === numericId) ?? null
            if (!target) return null

            const { db } = getFirebaseServices()
            await deleteDoc(doc(db, 'profiles', uid, 'favorites', String(numericId)))
            return target
        }
    }
}
