import type {
    AuthAdapter,
    BattleAdapter,
    CharactersAdapter,
    FavoritesAdapter,
    GameCard,
    LeaderboardAdapter,
    ProgressionAdapter
} from '@rick-and-morty/shared'
import { createHttpClient } from './httpClient'
import { createHttpAuthAdapter } from './auth/httpAuthAdapter'
import { createStaticAuthAdapter } from './auth/staticAuthAdapter'
import { createHttpFavoritesAdapter } from './favorites/httpFavoritesAdapter'
import { createLocalFavoritesAdapter } from './favorites/localFavoritesAdapter'
import { createHttpCharactersAdapter } from './characters/httpCharactersAdapter'
import { createPublicCharactersAdapter } from './characters/publicCharactersAdapter'
import { createHttpProgressionAdapter } from './progression/httpProgressionAdapter'
import {
    createLocalProgressionAdapter,
    createPublicGameCardResolver
} from './progression/localProgressionAdapter'
import { createHttpBattleAdapter } from './battle/httpBattleAdapter'
import { createLocalBattleAdapter } from './battle/localBattleAdapter'
import { createHttpLeaderboardAdapter } from './leaderboard/httpLeaderboardAdapter'
import { createLocalLeaderboardAdapter } from './leaderboard/localLeaderboardAdapter'
import {
    createFirebaseAuthAdapter,
    createFirebaseFavoritesAdapter,
    createFirebaseLeaderboardAdapter,
    createFirebaseProgressionAdapter,
    hasFirebaseConfig
} from './firebase'

export type DataSourceMode = 'api' | 'static' | 'firebase'

export interface AppAdapters {
    mode: DataSourceMode
    auth: AuthAdapter
    favorites: FavoritesAdapter
    characters: CharactersAdapter
    progression: ProgressionAdapter
    battle: BattleAdapter
    leaderboard: LeaderboardAdapter
    resolveGameCards: (cardIds: number[]) => Promise<GameCard[]>
}

const RAW_DATA_SOURCE = import.meta.env.VITE_DATA_SOURCE
const DATA_SOURCE: DataSourceMode =
    RAW_DATA_SOURCE === 'api' || RAW_DATA_SOURCE === 'firebase' ? RAW_DATA_SOURCE : 'static'
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'
const PUBLIC_API_URL = import.meta.env.VITE_RICK_AND_MORTY_API_URL || 'https://rickandmortyapi.com'

export function createAdapters({
    dataSource = DATA_SOURCE,
    baseUrl = API_BASE_URL,
    publicApiUrl = PUBLIC_API_URL,
    firebaseConfigured = hasFirebaseConfig()
}: {
    dataSource?: DataSourceMode
    baseUrl?: string
    publicApiUrl?: string
    firebaseConfigured?: boolean
} = {}): AppAdapters {
    if (dataSource === 'api') {
        const httpClient = createHttpClient(baseUrl, { credentials: 'include' })
        const characters = createHttpCharactersAdapter(httpClient)
        const resolveGameCards = createPublicGameCardResolver((id) => characters.getDetail(id))
        return {
            mode: 'api',
            auth: createHttpAuthAdapter(httpClient),
            favorites: createHttpFavoritesAdapter(httpClient),
            characters,
            progression: createHttpProgressionAdapter(httpClient),
            battle: createHttpBattleAdapter(httpClient),
            leaderboard: createHttpLeaderboardAdapter(httpClient),
            resolveGameCards
        }
    }

    const publicHttpClient = createHttpClient(publicApiUrl)
    const characters = createPublicCharactersAdapter(publicHttpClient)
    const resolveGameCards = createPublicGameCardResolver((id) => characters.getDetail(id))
    const localProgression = createLocalProgressionAdapter({ resolveCards: resolveGameCards })
    const localFavorites = createLocalFavoritesAdapter()

    if (dataSource === 'firebase' && firebaseConfigured) {
        const progression = createFirebaseProgressionAdapter({
            fallback: localProgression,
            resolveCards: resolveGameCards
        })
        const battle = createLocalBattleAdapter({ progression, resolveCards: resolveGameCards })
        return {
            mode: 'firebase',
            auth: createFirebaseAuthAdapter(),
            favorites: createFirebaseFavoritesAdapter({ fallback: localFavorites }),
            characters,
            progression,
            battle,
            leaderboard: createFirebaseLeaderboardAdapter(),
            resolveGameCards
        }
    }

    if (dataSource === 'firebase' && !firebaseConfigured) {
        console.warn(
            'VITE_DATA_SOURCE=firebase is set, but VITE_FIREBASE_* variables are missing. Falling back to static mode.'
        )
    }

    const battle = createLocalBattleAdapter({
        progression: localProgression,
        resolveCards: resolveGameCards
    })

    return {
        mode: 'static',
        auth: createStaticAuthAdapter(),
        favorites: localFavorites,
        characters,
        progression: localProgression,
        battle,
        leaderboard: createLocalLeaderboardAdapter({ progression: localProgression }),
        resolveGameCards
    }
}

export const adapters = createAdapters()
export const authAdapter = adapters.auth
export const favoritesAdapter = adapters.favorites
export const charactersAdapter = adapters.characters
export const progressionAdapter = adapters.progression
export const battleAdapter = adapters.battle
export const leaderboardAdapter = adapters.leaderboard
export const resolveGameCards = adapters.resolveGameCards

export function getCharacterAvatarUrl(id: number): string {
    return `${PUBLIC_API_URL}/api/character/avatar/${id}.jpeg`
}

export {
    resolveTopFeaturedEpisode,
    type TopEpisodeSummary
} from './characters/resolveTopEpisode'
