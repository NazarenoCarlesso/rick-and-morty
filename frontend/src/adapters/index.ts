import type {
    AuthAdapter,
    BattleAdapter,
    CharactersAdapter,
    FavoritesAdapter,
    GameCard,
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

export type DataSourceMode = 'api' | 'static'

export interface AppAdapters {
    mode: DataSourceMode
    auth: AuthAdapter
    favorites: FavoritesAdapter
    characters: CharactersAdapter
    progression: ProgressionAdapter
    battle: BattleAdapter
    resolveGameCards: (cardIds: number[]) => Promise<GameCard[]>
}

const DATA_SOURCE: DataSourceMode = import.meta.env.VITE_DATA_SOURCE === 'api' ? 'api' : 'static'
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'
const PUBLIC_API_URL = import.meta.env.VITE_RICK_AND_MORTY_API_URL || 'https://rickandmortyapi.com'

export function createAdapters({
    dataSource = DATA_SOURCE,
    baseUrl = API_BASE_URL,
    publicApiUrl = PUBLIC_API_URL
}: { dataSource?: DataSourceMode; baseUrl?: string; publicApiUrl?: string } = {}): AppAdapters {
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
            resolveGameCards
        }
    }

    const publicHttpClient = createHttpClient(publicApiUrl)
    const characters = createPublicCharactersAdapter(publicHttpClient)
    const resolveGameCards = createPublicGameCardResolver((id) => characters.getDetail(id))
    const progression = createLocalProgressionAdapter({ resolveCards: resolveGameCards })
    const battle = createLocalBattleAdapter({ progression, resolveCards: resolveGameCards })

    return {
        mode: 'static',
        auth: createStaticAuthAdapter(),
        favorites: createLocalFavoritesAdapter(),
        characters,
        progression,
        battle,
        resolveGameCards
    }
}

export const adapters = createAdapters()
export const authAdapter = adapters.auth
export const favoritesAdapter = adapters.favorites
export const charactersAdapter = adapters.characters
export const progressionAdapter = adapters.progression
export const battleAdapter = adapters.battle
export const resolveGameCards = adapters.resolveGameCards

export function getCharacterAvatarUrl(id: number): string {
    return `${PUBLIC_API_URL}/api/character/avatar/${id}.jpeg`
}

export {
    resolveTopFeaturedEpisode,
    type TopEpisodeSummary
} from './characters/resolveTopEpisode'
