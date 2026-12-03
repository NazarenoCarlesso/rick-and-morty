import { Router } from 'express'
import authRouter from './auth.routes.js'
import battleRouter from './battle.routes.js'
import charactersRouter from './characters.routes.js'
import favoritesRouter from './favorites.routes.js'
import leaderboardRouter from './leaderboard.routes.js'
import progressionRouter from './progression.routes.js'

const router = Router()

router.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok' })
})

router.use(authRouter)
router.use(charactersRouter)
router.use(favoritesRouter)
router.use(progressionRouter)
router.use(battleRouter)
router.use(leaderboardRouter)

export default router
