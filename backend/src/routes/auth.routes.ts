import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import {
    loginHandler,
    logoutHandler,
    meHandler,
    registerHandler
} from '../controllers/auth.controller.js'

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: 'draft-8',
    legacyHeaders: false
})

const authRouter = Router()

authRouter.post('/auth/register', authLimiter, registerHandler)
authRouter.post('/auth/login', authLimiter, loginHandler)
authRouter.post('/auth/logout', logoutHandler)
authRouter.get('/auth/me', meHandler)

export default authRouter
