export type FavoritesOrder = 'Oldest' | 'Newest' | 'Ascending' | 'Descending'

export interface Favorite {
    id: number
    name: string
    image: string
    species: string
    gender: string
    status: string
}

export interface FavoriteInput {
    id: number | string
    name: string
    image?: string
    species?: string
    gender?: string
    status?: string
}

export interface FavoritesFilter {
    gender: string
    species: string
    status: string
    order: FavoritesOrder
}

export interface FavoritesAdapter {
    getAll(): Promise<Favorite[]>
    add(character: FavoriteInput): Promise<Favorite>
    remove(id: number): Promise<number>
}
