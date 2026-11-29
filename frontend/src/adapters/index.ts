import type { FavoritesAdapter } from '@rick-and-morty/shared'
import { createHttpClient } from './httpClient'
import { createHttpFavoritesAdapter } from './favorites/httpFavoritesAdapter'
import { createLocalFavoritesAdapter } from './favorites/localFavoritesAdapter'

export type DataSourceMode = 'api' | 'static'

export interface AppAdapters {
    mode: DataSourceMode
    favorites: FavoritesAdapter
}

const DATA_SOURCE: DataSourceMode = import.meta.env.VITE_DATA_SOURCE === 'api' ? 'api' : 'static'
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'

export function createAdapters({
    dataSource = DATA_SOURCE,
    baseUrl = API_BASE_URL
}: { dataSource?: DataSourceMode; baseUrl?: string } = {}): AppAdapters {
    if (dataSource === 'api') {
        const httpClient = createHttpClient(baseUrl)
        return {
            mode: 'api',
            favorites: createHttpFavoritesAdapter(httpClient)
        }
    }

    return {
        mode: 'static',
        favorites: createLocalFavoritesAdapter()
    }
}

export const adapters = createAdapters()
export const favoritesAdapter = adapters.favorites
