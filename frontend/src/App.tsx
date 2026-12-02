import { useEffect } from 'react'
import { Route, Routes, useLocation, useNavigate } from 'react-router'
import { createTheme, ThemeProvider } from '@mui/material'
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'motion/react'
import { charactersAdapter } from './adapters'
import { fetchFavorites, fetchProfile, useAppDispatch } from './redux'
import { NavBar, Watermark } from './components'
import { About, Battle, Deck, Detail, Error, Favorites, Home, Packs, SignIn } from './pages'

type AmbientScene = 'home' | 'battle' | 'deck' | 'packs' | 'favorites' | 'detail' | 'about'

const ROUTE_SCENES: Record<string, AmbientScene> = {
    '': 'home',
    home: 'home',
    battle: 'battle',
    deck: 'deck',
    packs: 'packs',
    favorites: 'favorites',
    detail: 'detail',
    about: 'about'
}

function getAmbientScene(pathname: string): AmbientScene {
    const segment = pathname.split('/')[1] ?? ''
    return ROUTE_SCENES[segment] ?? 'home'
}

export default function App() {
    const dispatch = useAppDispatch()
    const navigate = useNavigate()
    const location = useLocation()
    const { pathname } = location
    const shouldReduceMotion = useReducedMotion()

    useEffect(() => {
        dispatch(fetchFavorites())
        dispatch(fetchProfile())
    }, [dispatch])

    const onLogin = (): void => {
        navigate('/')
    }

    const onSearch = async (character: number | string): Promise<boolean> => {
        try {
            await charactersAdapter.getById(character)
            return true
        } catch {
            return false
        }
    }

    const isSignIn = pathname === '/signin'
    const nav = isSignIn ? null : <NavBar />
    const shellClass = isSignIn ? 'app-shell' : 'app-shell r'
    const ambientScene = getAmbientScene(pathname)

    const theme = createTheme({
        palette: {
            mode: 'dark',
            primary: {
                main: '#00a507'
            },
            secondary: {
                main: '#00a507'
            },
            text: {
                primary: '#00d809'
            }
        }
    })

    return (
        <ThemeProvider theme={theme}>
            <MotionConfig reducedMotion="user">
                <div className={shellClass}>
                    {!isSignIn && (
                        <div className="ambient-bg" data-scene={ambientScene} aria-hidden="true">
                            <div className="ambient-orb ambient-orb-primary">
                                <div className="ambient-orb-core" />
                            </div>
                            <div className="ambient-orb ambient-orb-secondary">
                                <div className="ambient-orb-core ambient-orb-core-reverse" />
                            </div>
                        </div>
                    )}
                    {nav}
                    <AnimatePresence mode="wait" initial={false}>
                        <motion.div
                            key={ambientScene}
                            initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: -8 }}
                            transition={{ duration: shouldReduceMotion ? 0 : 0.2, ease: 'easeOut' }}
                        >
                            <Routes location={location}>
                                <Route path="/" element={<Home onSearch={onSearch} />} />
                                <Route path="/home" element={<Home onSearch={onSearch} />} />
                                <Route path="/battle" element={<Battle />} />
                                <Route path="/deck" element={<Deck />} />
                                <Route path="/packs" element={<Packs />} />
                                <Route path="/favorites" element={<Favorites />} />
                                <Route path="/about" element={<About />} />
                                <Route path="/detail/:id" element={<Detail />} />
                                <Route path="/signin" element={<SignIn onLogin={onLogin} />} />
                                <Route path="/*" element={<Error />} />
                            </Routes>
                        </motion.div>
                    </AnimatePresence>
                    <Watermark />
                </div>
            </MotionConfig>
        </ThemeProvider>
    )
}
