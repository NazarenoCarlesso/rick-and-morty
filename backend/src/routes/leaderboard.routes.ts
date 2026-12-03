import { Router } from 'express'
import { getLeaderboardHandler } from '../controllers/leaderboard.controller.js'

const leaderboardRouter = Router()

leaderboardRouter.get('/leaderboard', getLeaderboardHandler)

export default leaderboardRouter
