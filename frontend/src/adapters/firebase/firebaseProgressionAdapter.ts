import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'
import {
    OPPONENT_PRESETS,
    applyMatchResult,
    createInitialProfile,
    openPortalPack,
    updateActiveDeck,
    type GameCard,
    type MatchEndReason,
    type MatchRewardResult,
    type MatchWinner,
    type OpenPackResult,
    type OpponentPreset,
    type PlayerProfile
} from '@rick-and-morty/shared'
import type { LocalProgressionAdapter } from '../progression/localProgressionAdapter'
import { getFirebaseServices } from './firebaseClient'

interface FirestoreProfileDoc {
    displayName?: string
    avatarUrl?: string | null
    portalFluid?: number
    ownedCardIds?: number[]
    activeDeckIds?: number[]
    wins?: number
    losses?: number
    draws?: number
    currentStreak?: number
    bestStreak?: number
}

function fromDoc(data: FirestoreProfileDoc): PlayerProfile {
    const initial = createInitialProfile()
    return {
        portalFluid: typeof data.portalFluid === 'number' ? data.portalFluid : initial.portalFluid,
        ownedCardIds: Array.isArray(data.ownedCardIds) ? [...data.ownedCardIds] : initial.ownedCardIds,
        activeDeckIds: Array.isArray(data.activeDeckIds)
            ? [...data.activeDeckIds]
            : initial.activeDeckIds,
        stats: {
            wins: typeof data.wins === 'number' ? data.wins : 0,
            losses: typeof data.losses === 'number' ? data.losses : 0,
            draws: typeof data.draws === 'number' ? data.draws : 0,
            currentStreak: typeof data.currentStreak === 'number' ? data.currentStreak : 0,
            bestStreak: typeof data.bestStreak === 'number' ? data.bestStreak : 0
        }
    }
}

export function createFirebaseProgressionAdapter({
    fallback,
    resolveCards
}: {
    fallback: LocalProgressionAdapter
    resolveCards: (cardIds: number[]) => Promise<GameCard[]>
}): LocalProgressionAdapter {
    async function getAuthenticatedUid(): Promise<string | null> {
        const { auth } = getFirebaseServices()
        await auth.authStateReady()
        return auth.currentUser?.uid ?? null
    }

    async function saveFirestoreProfile(uid: string, profile: PlayerProfile): Promise<PlayerProfile> {
        const { auth, db } = getFirebaseServices()
        const currentUser = auth.currentUser
        const ref = doc(db, 'profiles', uid)

        await setDoc(
            ref,
            {
                displayName:
                    currentUser?.displayName ||
                    currentUser?.email?.split('@')[0] ||
                    'Multiverse Traveler',
                avatarUrl: currentUser?.photoURL ?? null,
                portalFluid: profile.portalFluid,
                ownedCardIds: [...profile.ownedCardIds],
                activeDeckIds: [...profile.activeDeckIds],
                wins: profile.stats.wins,
                losses: profile.stats.losses,
                draws: profile.stats.draws,
                currentStreak: profile.stats.currentStreak,
                bestStreak: profile.stats.bestStreak,
                updatedAt: serverTimestamp()
            },
            { merge: true }
        )

        return profile
    }

    async function loadFirestoreProfile(uid: string): Promise<PlayerProfile> {
        const { db } = getFirebaseServices()
        const ref = doc(db, 'profiles', uid)
        const snap = await getDoc(ref)
        if (snap.exists()) {
            return fromDoc(snap.data() as FirestoreProfileDoc)
        }
        const initial = createInitialProfile()
        return saveFirestoreProfile(uid, initial)
    }

    return {
        async getProfile(): Promise<PlayerProfile> {
            const uid = await getAuthenticatedUid()
            if (!uid) return fallback.getProfile()
            return loadFirestoreProfile(uid)
        },

        async getOpponentPresets(): Promise<OpponentPreset[]> {
            return OPPONENT_PRESETS.map((preset) => ({
                ...preset,
                cardIds: [...preset.cardIds]
            }))
        },

        async openPack(): Promise<OpenPackResult> {
            const uid = await getAuthenticatedUid()
            if (!uid) return fallback.openPack()
            const current = await loadFirestoreProfile(uid)
            const result = openPortalPack(current)
            await saveFirestoreProfile(uid, result.profile)
            return result
        },

        async saveDeck(cardIds: number[]): Promise<PlayerProfile> {
            const uid = await getAuthenticatedUid()
            if (!uid) return fallback.saveDeck(cardIds)
            const current = await loadFirestoreProfile(uid)
            const cards = await resolveCards(cardIds)
            const updated = updateActiveDeck(current, cards)
            return saveFirestoreProfile(uid, updated)
        },

        async recordMatchResult(
            winner: MatchWinner,
            endReason?: MatchEndReason
        ): Promise<MatchRewardResult> {
            const uid = await getAuthenticatedUid()
            if (!uid) return fallback.recordMatchResult(winner, endReason)
            const current = await loadFirestoreProfile(uid)
            const result = applyMatchResult(current, winner, endReason)
            await saveFirestoreProfile(uid, result.profile)
            return result
        }
    }
}
