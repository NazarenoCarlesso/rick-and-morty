import {
    hasFavorite,
    normalizeFavorite,
    type Favorite,
    type FavoriteInput,
    type FavoritesAdapter
} from '@rick-and-morty/shared'

const DEFAULT_STORAGE_KEY = 'rick-and-morty:favorites:v1'

export interface StorageLike {
    getItem(key: string): string | null
    setItem(key: string, value: string): void
}

export interface LocalFavoritesAdapterOptions {
    storage?: StorageLike | null
    storageKey?: string
}

function getDefaultStorage(): StorageLike | null {
    if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage
    }
    return null
}

export function createLocalFavoritesAdapter({
    storage = getDefaultStorage(),
    storageKey = DEFAULT_STORAGE_KEY
}: LocalFavoritesAdapterOptions = {}): FavoritesAdapter {
    let memoryFallback: Favorite[] = []

    function readList(): Favorite[] {
        if (!storage) return [...memoryFallback]
        try {
            const raw = storage.getItem(storageKey)
            if (!raw) return []
            const parsed: unknown = JSON.parse(raw)
            return Array.isArray(parsed) ? (parsed as Favorite[]) : []
        } catch {
            return []
        }
    }

    function writeList(list: Favorite[]): void {
        if (!storage) {
            memoryFallback = [...list]
            return
        }
        storage.setItem(storageKey, JSON.stringify(list))
    }

    return {
        async getAll(): Promise<Favorite[]> {
            return readList()
        },

        async add(character: FavoriteInput): Promise<Favorite> {
            const normalized = normalizeFavorite(character)
            const current = readList()
            if (hasFavorite(current, normalized.id)) {
                return normalized
            }
            writeList([...current, normalized])
            return normalized
        },

        async remove(id: number): Promise<number> {
            const targetId = Number(id)
            const current = readList()
            writeList(current.filter((item) => Number(item.id) !== targetId))
            return targetId
        }
    }
}
