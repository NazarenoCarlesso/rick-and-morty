import type { NextFunction, Request, Response } from 'express'
import { isValidCharacterId } from '@rick-and-morty/shared'
import {
    fetchCharactersPage,
    getCharacterDetailById,
    getCharacterSummaryById
} from '../services/characters.service.js'

export const getAllCharacters = async (
    _req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const characters = await fetchCharactersPage()
        res.status(200).json(characters)
    } catch (error) {
        next(error)
    }
}

export const getCharacterById = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    if (!isValidCharacterId(req.params.id)) {
        res.status(400).send('Bad Request')
        return
    }
    try {
        const character = await getCharacterSummaryById(Number(req.params.id))
        res.status(200).json(character)
    } catch (error) {
        next(error)
    }
}

export const getCharacterDetail = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    if (!isValidCharacterId(req.params.id)) {
        res.status(400).send('Bad Request')
        return
    }
    try {
        const detail = await getCharacterDetailById(Number(req.params.id))
        res.status(200).json(detail)
    } catch (error) {
        next(error)
    }
}
