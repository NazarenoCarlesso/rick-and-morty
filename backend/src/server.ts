import express, { type Express } from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import router from './routes/router.js'

dotenv.config()
const PORT = process.env.PORT || 3000

class Server {
    public app: Express
    public port: string | number

    constructor() {
        this.app = express()
        this.port = PORT

        this.middlewares()
        this.routes()
    }

    middlewares(): void {
        this.app.use(express.urlencoded({ extended: true, limit: '50mb' }))
        this.app.use(express.json({ limit: '50mb' }))
        this.app.use(cors())
    }

    routes(): void {
        this.app.use('/api', router)
    }

    listen() {
        return this.app.listen(this.port, () => {
            console.log('Server running on port', this.port)
        })
    }
}

export default Server
