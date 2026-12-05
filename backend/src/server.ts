import express, { type Express } from 'express'
import cors from 'cors'
import rateLimit from 'express-rate-limit'
import { env } from './config/env.js'
import { httpLogger, logger } from './config/logger.js'
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js'
import { optionalAuth } from './middlewares/optionalAuth.js'
import router from './routes/index.js'

class Server {
    public app: Express
    public port: number

    constructor() {
        this.app = express()
        this.port = env.port

        this.middlewares()
        this.routes()
        this.errorHandling()
    }

    middlewares(): void {
        this.app.use(httpLogger)
        this.app.use(express.urlencoded({ extended: true, limit: '1mb' }))
        this.app.use(express.json({ limit: '1mb' }))
        this.app.use(cors({ origin: env.corsOrigins, credentials: true }))
        this.app.use(
            '/api',
            rateLimit({
                windowMs: 15 * 60 * 1000,
                limit: 300,
                standardHeaders: 'draft-8',
                legacyHeaders: false
            })
        )
        this.app.use(optionalAuth)
    }

    routes(): void {
        this.app.use('/api', router)
    }

    errorHandling(): void {
        this.app.use(notFoundHandler)
        this.app.use(errorHandler)
    }

    listen() {
        return this.app.listen(this.port, () => {
            logger.info(`Server running on http://localhost:${this.port}`)
        })
    }
}

export default Server
