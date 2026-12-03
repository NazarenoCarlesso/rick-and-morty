import type { NextFunction, Request, Response } from 'express'
import { DEFAULT_USER_ID } from '../repositories/users.repository.js'
import {
    SESSION_COOKIE_NAME,
    parseCookieHeader,
    verifySessionToken
} from '../utils/authCrypto.js'

declare global {
    namespace Express {
        interface Request {
            userId: string
            isAuthenticated: boolean
        }
    }
}

export function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
    const cookies = parseCookieHeader(req.headers.cookie)
    const token = cookies[SESSION_COOKIE_NAME]
    const payload = token ? verifySessionToken(token) : null

    if (payload) {
        req.userId = payload.sub
        req.isAuthenticated = true
    } else {
        req.userId = DEFAULT_USER_ID
        req.isAuthenticated = false
    }

    next()
}
