import type { Request, Response } from 'express'
import { env } from '../config/env.js'

interface RickAndMortyCharacterApi {
    id: number
    name: string
    image: string
    gender: string
    species: string
    status: string
    type: string
    location: { name: string; url: string }
    origin: { name: string; url: string }
}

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
    const id = Number(req.params.id)
    if (Number.isNaN(id) || id < 1 || id > 826) {
        res.status(400).send('Bad Request')
        return
    }
    try {
        const url = new URL(`/api/character/${id}`, env.rickAndMortyApiUrl)
        const data = await fetch(url)
            .then((response) => response.json() as Promise<RickAndMortyCharacterApi>)
        res.status(200).json({
            id: data.id,
            name: data.name,
            image: data.image,
            gender: data.gender,
            species: data.species,
            status: data.status
        })
    } catch {
        res.status(500).send('Internal Server Error')
    }
}

const getCharacterDetail = async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id)
    if (Number.isNaN(id) || id < 1 || id > 826) {
        res.status(400).send('Bad Request')
        return
    }
    try {
        const url = new URL(`/api/character/${id}`, env.rickAndMortyApiUrl)
        const data = await fetch(url)
            .then((response) => response.json() as Promise<RickAndMortyCharacterApi>)
        res.status(200).json({
            id: data.id,
            name: data.name,
            image: data.image,
            gender: data.gender,
            species: data.species,
            status: data.status,
            type: data.type,
            location: data.location,
            origin: data.origin
        })
    } catch {
        res.status(500).send('Internal Server Error')
    }
}

export { getAllCharacters, getCharacterById, getCharacterDetail }
