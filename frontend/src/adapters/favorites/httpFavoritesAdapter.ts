import type { Favorite, FavoriteInput, FavoritesAdapter } from '@rick-and-morty/shared'
import type { HttpClient } from '../httpClient'

export function createHttpFavoritesAdapter(httpClient: HttpClient): FavoritesAdapter {
    return {
        async getAll(): Promise<Favorite[]> {
            return httpClient.get<Favorite[]>('/api/favorites')
        },

        async add(character: FavoriteInput): Promise<Favorite> {
            return httpClient.post<Favorite>('/api/favorites', character)
        },

        async remove(id: number): Promise<number> {
            await httpClient.delete(`/api/favorites/${id}`)
            return Number(id)
        }
    }
}
