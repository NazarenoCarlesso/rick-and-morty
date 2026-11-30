import { Router } from 'express'
import {
    getPresets,
    getProfile,
    openPack,
    saveDeck
} from '../controllers/progression.controller.js'

const progressionRouter = Router()

progressionRouter.get('/progression/profile', getProfile)
progressionRouter.get('/progression/presets', getPresets)
progressionRouter.post('/progression/packs/open', openPack)
progressionRouter.put('/progression/deck', saveDeck)

export default progressionRouter
