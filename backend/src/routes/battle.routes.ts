import { Router } from 'express'
import {
    createMatchHandler,
    getMatchHandler,
    playTurnHandler,
    surrenderMatchHandler
} from '../controllers/battle.controller.js'

const battleRouter = Router()

battleRouter.post('/battle/matches', createMatchHandler)
battleRouter.get('/battle/matches/:id', getMatchHandler)
battleRouter.post('/battle/matches/:id/turn', playTurnHandler)
battleRouter.post('/battle/matches/:id/surrender', surrenderMatchHandler)

export default battleRouter
