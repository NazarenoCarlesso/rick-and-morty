import type { NextFunction, Request, Response } from 'express'
import {
    filterAndSortFavorites,
    hasFavorite,
    normalizeFavorite,
    type FavoritesOrder
} from '@rick-and-morty/shared'
import { favoritesRepository } from '../repositories/favorites.repository.js'

const getQueryString = (value: unknown): string | undefined =>
    typeof value === 'string' ? value : undefined

export const getFavorites = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const gender = getQueryString(req.query.gender)
        const species = getQueryString(req.query.species)
        const status = getQueryString(req.query.status)
        const order = getQueryString(req.query.order) as FavoritesOrder | undefined

        const all = await favoritesRepository.findAll(req.userId)
        const result = filterAndSortFavorites(all, { gender, species, status, order })
        res.status(200).json(result)
    } catch (error) {
        next(error)
    }
}

export const setFavorites = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const character = normalizeFavorite(req.body)
        const existing = await favoritesRepository.findAll(req.userId)
        if (hasFavorite(existing, character.id)) {
            res.status(409).json({ error: 'Character is already in favorites' })
            return
        }

        const created = await favoritesRepository.create(character, req.userId)
        res.status(201).json(created)
    } catch (error) {
        next(error)
    }
}

export const deleteFavorite = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    const id = Number(req.params.id)
    if (!Number.isInteger(id) || id < 1) {
        res.status(400).json({ error: 'Invalid favorite id' })
        return
    }

    try {
        const deleted = await favoritesRepository.deleteById(id, req.userId)
        if (!deleted) {
            res.status(404).json({ error: 'Favorite not found' })
            return
        }

        res.status(200).json(deleted)
    } catch (error) {
        next(error)
    }
}
