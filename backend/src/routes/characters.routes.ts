import { Router } from 'express'
import {
    getAllCharacters,
    getCharacterById,
    getCharacterDetail
} from '../controllers/characters.controller.js'

const charactersRouter = Router()

charactersRouter.get('/characters', getAllCharacters)
charactersRouter.get('/character/:id', getCharacterById)
charactersRouter.get('/detail/:id', getCharacterDetail)

export default charactersRouter
