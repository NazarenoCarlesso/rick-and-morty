import type {
    BattleAdapter,
    CharactersAdapter,
    FavoritesAdapter,
    ProgressionAdapter
} from '@rick-and-morty/shared'
import { createHttpClient } from './httpClient'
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
    favorites: FavoritesAdapter
    characters: CharactersAdapter
    progression: ProgressionAdapter
    battle: BattleAdapter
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
        const httpClient = createHttpClient(baseUrl)
        return {
            mode: 'api',
            favorites: createHttpFavoritesAdapter(httpClient),
            characters: createHttpCharactersAdapter(httpClient),
            progression: createHttpProgressionAdapter(httpClient),
            battle: createHttpBattleAdapter(httpClient)
        }
    }

    const publicHttpClient = createHttpClient(publicApiUrl)
    const characters = createPublicCharactersAdapter(publicHttpClient)
    const resolveCards = createPublicGameCardResolver((id) => characters.getDetail(id))
    const progression = createLocalProgressionAdapter({ resolveCards })
    const battle = createLocalBattleAdapter({ progression, resolveCards })

    return {
        mode: 'static',
        favorites: createLocalFavoritesAdapter(),
        characters,
        progression,
        battle
    }
}

export const adapters = createAdapters()
export const favoritesAdapter = adapters.favorites
export const charactersAdapter = adapters.characters
export const progressionAdapter = adapters.progression
export const battleAdapter = adapters.battle
