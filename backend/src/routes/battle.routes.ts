import { Router } from 'express'
import {
    createMatchHandler,
    getMatchHandler,
    playTurnHandler
} from '../controllers/battle.controller.js'

const battleRouter = Router()

battleRouter.post('/battle/matches', createMatchHandler)
battleRouter.get('/battle/matches/:id', getMatchHandler)
battleRouter.post('/battle/matches/:id/turn', playTurnHandler)

export default battleRouter
