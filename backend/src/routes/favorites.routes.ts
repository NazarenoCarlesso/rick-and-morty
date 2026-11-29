import { Router } from 'express'
import {
    deleteFavorite,
    getFavorites,
    setFavorites
} from '../controllers/favorites.controller.js'

const favoritesRouter = Router()

favoritesRouter.get('/favorites', getFavorites)
favoritesRouter.post('/favorites', setFavorites)
favoritesRouter.delete('/favorites/:id', deleteFavorite)

export default favoritesRouter
