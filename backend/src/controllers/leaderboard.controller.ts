import type { NextFunction, Request, Response } from 'express'
import { isValidLeaderboardSortBy, type LeaderboardSortBy } from '@rick-and-morty/shared'
import { leaderboardRepository } from '../repositories/leaderboard.repository.js'

export const getLeaderboardHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    const sortBy: LeaderboardSortBy = isValidLeaderboardSortBy(req.query.sortBy)
        ? req.query.sortBy
        : 'wins'
    const limit = typeof req.query.limit === 'string' ? Number(req.query.limit) : undefined

    try {
        const entries = await leaderboardRepository.getTop(sortBy, limit)
        res.status(200).json(entries)
    } catch (error) {
        next(error)
    }
}
