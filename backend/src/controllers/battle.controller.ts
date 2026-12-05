import type { NextFunction, Request, Response } from 'express'
import { battleService } from '../services/battle.service.js'

export const createMatchHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    const opponentPresetId =
        typeof req.body?.opponentPresetId === 'string' ? req.body.opponentPresetId : undefined
    const rawOpponentDeckIds = req.body?.opponentDeckIds
    const rawOpponentName = req.body?.opponentName

    const customChallenge =
        Array.isArray(rawOpponentDeckIds) &&
        rawOpponentDeckIds.length > 0 &&
        rawOpponentDeckIds.every((id) => Number.isInteger(Number(id)))
            ? {
                  opponentName:
                      typeof rawOpponentName === 'string' && rawOpponentName.trim()
                          ? rawOpponentName.trim()
                          : 'Multiverse Rival',
                  opponentDeckIds: rawOpponentDeckIds.map(Number)
              }
            : undefined

    try {
        const match = await battleService.startMatch(
            customChallenge ?? opponentPresetId,
            req.userId
        )
        if (!match) {
            res.status(404).json({ error: `Opponent preset "${opponentPresetId}" not found` })
            return
        }
        res.status(201).json(match)
    } catch (error) {
        next(error)
    }
}

export const getMatchHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const match = await battleService.getMatchById(String(req.params.id), req.userId)
        if (!match) {
            res.status(404).json({ error: 'Match not found' })
            return
        }
        res.status(200).json(match)
    } catch (error) {
        next(error)
    }
}

export const playTurnHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    const cardId = Number(req.body?.cardId)
    if (!Number.isInteger(cardId) || cardId < 1) {
        res.status(400).json({ error: 'cardId must be a valid positive integer' })
        return
    }

    try {
        const result = await battleService.playMatchTurn(
            String(req.params.id),
            cardId,
            req.userId
        )
        if (!result) {
            res.status(404).json({ error: 'Match not found' })
            return
        }
        res.status(200).json(result)
    } catch (error) {
        next(error)
    }
}

export const surrenderMatchHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const match = await battleService.surrenderMatch(String(req.params.id), req.userId)
        if (!match) {
            res.status(404).json({ error: 'Match not found' })
            return
        }
        res.status(200).json(match)
    } catch (error) {
        next(error)
    }
}
