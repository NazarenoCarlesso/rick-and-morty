import type { Favorite } from '@rick-and-morty/shared'

let favorites: Favorite[] = []

export const favoritesRepository = {
    findAll(): Favorite[] {
        return [...favorites]
    },

    findById(id: number): Favorite | undefined {
        return favorites.find((fav) => fav.id === id)
    },

    create(character: Favorite): Favorite {
        favorites.push(character)
        return character
    },

    deleteById(id: number): Favorite | undefined {
        const found = favorites.find((fav) => fav.id === id)
        if (!found) return undefined
        favorites = favorites.filter((fav) => fav.id !== id)
        return found
    },

    reset(): void {
        favorites = []
    }
}
