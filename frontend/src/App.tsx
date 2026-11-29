import { useState, useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { Route, Routes, useLocation, useNavigate } from 'react-router'
import { createTheme, ThemeProvider } from '@mui/material'
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'motion/react'
import type { Favorite } from '@rick-and-morty/shared'
import { fetchFavorites } from './redux/actions'
import type { AppDispatch } from './redux/store'
import About from './components/About'
import Detail from './components/Detail'
import Favorites from './components/Favorites'
import NavBar from './components/NavBar'
import Home from './components/Home'
import SignIn from './components/SignIn'
import Error from './components/Error'
import Deck from './components/Deck'

const API_BASE_URL =
    import.meta.env.VITE_DATA_SOURCE === 'api'
        ? import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'
        : import.meta.env.VITE_RICK_AND_MORTY_API_URL || 'https://rickandmortyapi.com'

export default function App() {
    const [characters, setCharacters] = useState<Favorite[]>([])
    const dispatch = useDispatch<AppDispatch>()
    const navigate = useNavigate()
    const location = useLocation()
    const { pathname } = location
    const shouldReduceMotion = useReducedMotion()

    useEffect(() => {
        dispatch(fetchFavorites())
        const initialDeck = [127, 156, 163, 372, 472, 473, 580, 618, 619, 624, 625, 667, 809]
        initialDeck.forEach((c) => {
            void onSearch(c)
        })
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const onLogin = (): void => {
        navigate('/home')
    }

    const onSearch = async (character: number | string): Promise<boolean> => {
        const data = (await fetch(`${API_BASE_URL}/api/character/${character}`)
            .then((response) => response.json())) as Partial<Favorite>
        if (!data.id) {
            window.alert('No hay personajes con ese ID')
            return false
        }
        if (characters.some((c) => c.id === data.id)) {
            window.alert('Ya tienes a ese personaje')
            return false
        }
        setCharacters((oldChars) => [...oldChars, data as Favorite])
        return true
    }

    const onClose = (characterId: number): void => {
        setCharacters((oldChars) => oldChars.filter((c) => c.id !== characterId))
    }

    const nav = pathname === '/' ? null : <NavBar />
    const shellClass = pathname === '/' ? 'app-shell' : 'app-shell r'
    const backgroundClass = pathname.startsWith('/detail/')
        ? 'detail-background'
        : ''

    const theme = createTheme({
        palette: {
            mode: 'dark',
            primary: {
                main: '#00a507',
            },
            secondary: {
                main: '#00a507',
            },
            text: {
                primary: '#00d809',
            },
        },
    })

    return (
        <ThemeProvider theme={theme}>
            <MotionConfig reducedMotion="user">
                <div className={`${shellClass}${backgroundClass ? ` ${backgroundClass}` : ''}`}>
                    {pathname === '/home' && (
                        <div className="portal home-background-portal" aria-hidden="true" />
                    )}
                    {nav}
                    <AnimatePresence mode="wait" initial={false}>
                        <motion.div
                            key={location.pathname}
                            initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: -8 }}
                            transition={{ duration: shouldReduceMotion ? 0 : 0.2, ease: 'easeOut' }}
                        >
                            <Routes location={location}>
                                <Route path="/" element={<SignIn onLogin={onLogin} />} />
                                <Route path="/home" element={<Home onSearch={onSearch} />} />
                                <Route path="/deck" element={<Deck onSearch={onSearch} characters={characters} close={onClose} />} />
                                <Route path="/favorites" element={<Favorites />} />
                                <Route path="/about" element={<About />} />
                                <Route path="/detail/:id" element={<Detail />} />
                                <Route path="/*" element={<Error />} />
                            </Routes>
                        </motion.div>
                    </AnimatePresence>
                </div>
            </MotionConfig>
        </ThemeProvider>
    )
}
