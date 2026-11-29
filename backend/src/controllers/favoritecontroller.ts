import type { Request, Response } from 'express'
import {
    filterAndSortFavorites,
    hasFavorite,
    normalizeFavorite,
    type Favorite,
    type FavoritesOrder
} from '@rick-and-morty/shared'

let favorites: Favorite[] = []

const resetFavoritesStore = (): void => {
    favorites = []
}

const getQueryString = (value: unknown): string | undefined =>
    typeof value === 'string' ? value : undefined

const getFavorites = async (req: Request, res: Response): Promise<void> => {
    const gender = getQueryString(req.query.gender)
    const species = getQueryString(req.query.species)
    const status = getQueryString(req.query.status)
    const order = getQueryString(req.query.order) as FavoritesOrder | undefined

    const result = filterAndSortFavorites(favorites, { gender, species, status, order })
    res.status(200).json(result)
}

const setFavorites = async (req: Request, res: Response): Promise<void> => {
    let character: Favorite
    try {
        character = normalizeFavorite(req.body)
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Invalid favorite payload'
        res.status(400).json({ error: message })
        return
    }

    if (hasFavorite(favorites, character.id)) {
        res.status(409).json({ error: 'Character is already in favorites' })
        return
    }

    favorites.push(character)
    res.status(201).json(character)
}

const deleteFavorite = async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id)
    if (!Number.isInteger(id) || id < 1) {
        res.status(400).json({ error: 'Invalid favorite id' })
        return
    }

    const character = favorites.find((fav) => fav.id === id)
    if (!character) {
        res.status(404).json({ error: 'Favorite not found' })
        return
    }

    favorites = favorites.filter((fav) => fav.id !== id)
    res.status(200).json(character)
}

export { getFavorites, setFavorites, deleteFavorite, resetFavoritesStore }
