import type { NextFunction, Request, Response } from 'express'
import { env } from '../config/env.js'
import { DEFAULT_USER_ID, usersRepository } from '../repositories/users.repository.js'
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

export async function optionalAuth(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    const cookies = parseCookieHeader(req.headers.cookie)
    const token = cookies[SESSION_COOKIE_NAME]
    const payload = token ? verifySessionToken(token) : null

    if (payload) {
        try {
            const existingUser = await usersRepository.findById(payload.sub)
            if (existingUser) {
                req.userId = existingUser.id
                req.isAuthenticated = true
                next()
                return
            }
            res.clearCookie(SESSION_COOKIE_NAME, {
                httpOnly: true,
                sameSite: 'lax',
                secure: env.isProduction,
                path: '/'
            })
        } catch (error) {
            next(error)
            return
        }
    }

    req.userId = DEFAULT_USER_ID
    req.isAuthenticated = false
    next()
}
