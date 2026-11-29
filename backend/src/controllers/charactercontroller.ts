import type { Request, Response } from 'express'
import { isValidCharacterId, toCharacter, toCharacterDetail } from '@rick-and-morty/shared'
import { env } from '../config/env.js'

const getAllCharacters = async (_req: Request, res: Response): Promise<void> => {
    try {
        const url = new URL('/api/character', env.rickAndMortyApiUrl)
        const characters = await fetch(url).then((response) => response.json())
        res.status(200).json(characters)
    } catch {
        res.status(500).send('Internal Server Error')
    }
}

const getCharacterById = async (req: Request, res: Response): Promise<void> => {
    if (!isValidCharacterId(req.params.id)) {
        res.status(400).send('Bad Request')
        return
    }
    try {
        const url = new URL(`/api/character/${req.params.id}`, env.rickAndMortyApiUrl)
        const data = await fetch(url).then((response) => response.json())
        res.status(200).json(toCharacter(data))
    } catch {
        res.status(500).send('Internal Server Error')
    }
}

const getCharacterDetail = async (req: Request, res: Response): Promise<void> => {
    if (!isValidCharacterId(req.params.id)) {
        res.status(400).send('Bad Request')
        return
    }
    try {
        const url = new URL(`/api/character/${req.params.id}`, env.rickAndMortyApiUrl)
        const data = await fetch(url).then((response) => response.json())
        res.status(200).json(toCharacterDetail(data))
    } catch {
        res.status(500).send('Internal Server Error')
    }
}

export { getAllCharacters, getCharacterById, getCharacterDetail }
