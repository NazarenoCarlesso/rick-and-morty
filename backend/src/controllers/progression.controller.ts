import type { NextFunction, Request, Response } from 'express'
import { progressionService } from '../services/progression.service.js'

export const getProfile = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const profile = await progressionService.getProfile(req.userId)
        res.status(200).json(profile)
    } catch (error) {
        next(error)
    }
}

export const getPresets = (_req: Request, res: Response): void => {
    res.status(200).json(progressionService.getOpponentPresets())
}

export const openPack = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const result = await progressionService.openPack(req.userId)
        res.status(200).json(result)
    } catch (error) {
        next(error)
    }
}

export const saveDeck = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    const rawIds = req.body?.cardIds
    if (!Array.isArray(rawIds) || !rawIds.every((id) => Number.isInteger(Number(id)))) {
        res.status(400).json({ error: 'cardIds must be an array of integers' })
        return
    }

    try {
        const updated = await progressionService.saveDeck(rawIds.map(Number), req.userId)
        res.status(200).json(updated)
    } catch (error) {
        next(error)
    }
}
