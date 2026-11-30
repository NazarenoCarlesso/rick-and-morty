import type { NextFunction, Request, Response } from 'express'
import { isDomainError, type DomainErrorCode } from '@rick-and-morty/shared'
import { logger } from '../config/logger.js'

const DOMAIN_ERROR_STATUS: Record<DomainErrorCode, number> = {
    INVALID_CHARACTER: 400,
    INVALID_FAVORITE: 400,
    INVALID_DECK: 400,
    DECK_OWNERSHIP_ERROR: 400,
    INSUFFICIENT_PORTAL_FLUID: 400,
    CARD_NOT_IN_DECK: 400,
    MATCH_FINISHED: 409,
    CARD_ALREADY_PLAYED: 409
}

export function notFoundHandler(_req: Request, res: Response): void {
    res.status(404).json({ error: 'Not Found' })
}

export function errorHandler(
    err: unknown,
    _req: Request,
    res: Response,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    _next: NextFunction
): void {
    if (isDomainError(err)) {
        const status = DOMAIN_ERROR_STATUS[err.code] ?? 400
        res.status(status).json({ error: err.message, code: err.code })
        return
    }

    logger.error('Unhandled error', err)
    res.status(500).json({ error: 'Internal Server Error' })
}
