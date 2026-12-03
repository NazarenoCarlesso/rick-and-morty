import type { NextFunction, Request, Response } from 'express'
import { env } from '../config/env.js'
import {
    AuthServiceError,
    getAuthenticatedUser,
    loginUser,
    registerUser
} from '../services/auth.service.js'
import {
    SESSION_COOKIE_NAME,
    SESSION_TTL_SECONDS,
    createSessionToken
} from '../utils/authCrypto.js'

function setSessionCookie(res: Response, userId: string): void {
    const token = createSessionToken(userId)
    res.cookie(SESSION_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: env.isProduction,
        maxAge: SESSION_TTL_SECONDS * 1000,
        path: '/'
    })
}

export const registerHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const user = await registerUser({
            email: req.body?.email,
            password: req.body?.password,
            displayName: req.body?.displayName
        })
        setSessionCookie(res, user.id)
        res.status(201).json(user)
    } catch (error) {
        if (error instanceof AuthServiceError) {
            res.status(error.status).json({ error: error.message })
            return
        }
        next(error)
    }
}

export const loginHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const user = await loginUser({
            email: req.body?.email,
            password: req.body?.password
        })
        setSessionCookie(res, user.id)
        res.status(200).json(user)
    } catch (error) {
        if (error instanceof AuthServiceError) {
            res.status(error.status).json({ error: error.message })
            return
        }
        next(error)
    }
}

export const logoutHandler = (_req: Request, res: Response): void => {
    res.clearCookie(SESSION_COOKIE_NAME, {
        httpOnly: true,
        sameSite: 'lax',
        secure: env.isProduction,
        path: '/'
    })
    res.status(204).end()
}

export const meHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    if (!req.isAuthenticated) {
        res.status(200).json(null)
        return
    }
    try {
        const user = await getAuthenticatedUser(req.userId)
        res.status(200).json(user)
    } catch (error) {
        next(error)
    }
}
