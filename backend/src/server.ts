import express, { type Express, type NextFunction, type Request, type Response } from 'express'
import cors from 'cors'
import { env } from './config/env.js'
import router from './routes/router.js'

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
        this.app.use(express.urlencoded({ extended: true, limit: '1mb' }))
        this.app.use(express.json({ limit: '1mb' }))
        this.app.use(cors({ origin: env.corsOrigin }))
    }

    routes(): void {
        this.app.use('/api', router)
    }

    errorHandling(): void {
        this.app.use((_req: Request, res: Response) => {
            res.status(404).json({ error: 'Not Found' })
        })

        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        this.app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
            console.error(err)
            res.status(500).json({ error: 'Internal Server Error' })
        })
    }

    listen() {
        return this.app.listen(this.port, () => {
            console.log('Server running on port', this.port)
        })
    }
}

export default Server
