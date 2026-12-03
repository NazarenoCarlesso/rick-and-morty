import { Router } from 'express'
import {
    loginHandler,
    logoutHandler,
    meHandler,
    registerHandler
} from '../controllers/auth.controller.js'

const authRouter = Router()

authRouter.post('/auth/register', registerHandler)
authRouter.post('/auth/login', loginHandler)
authRouter.post('/auth/logout', logoutHandler)
authRouter.get('/auth/me', meHandler)

export default authRouter
