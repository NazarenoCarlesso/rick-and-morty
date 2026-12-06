import { useEffect } from 'react'
import { useLocation } from 'react-router'
import {
    AnimatePresence,
    LazyMotion,
    MotionConfig,
    domAnimation,
    m,
    useReducedMotion,
    type Transition
} from 'motion/react'
import { ErrorBoundary, NavBar, Watermark } from '@/components'
import { I18nProvider } from '@/i18n'
import { fetchCurrentUser, fetchFavorites, fetchProfile, useAppDispatch } from '@/redux'
import { AppRouter, getAmbientScene } from '@/router'
import { cn } from '@/utils'

const PAGE_INITIAL = { opacity: 0, y: 8 } as const
const PAGE_ANIMATE = { opacity: 1, y: 0 } as const
const PAGE_EXIT = { opacity: 0, y: -8 } as const
const PAGE_EXIT_REDUCED = { opacity: 1, y: 0 } as const

export default function App() {
    const dispatch = useAppDispatch()
    const location = useLocation()
    const { pathname } = location
    const shouldReduceMotion = Boolean(useReducedMotion())

    useEffect(() => {
        dispatch(fetchCurrentUser())
        dispatch(fetchFavorites())
        dispatch(fetchProfile())
    }, [dispatch])

    const isSignIn = pathname === '/signin'
    const shellClass = cn('app-shell', !isSignIn && 'r')
    const ambientScene = getAmbientScene(pathname)
    const pageTransition: Transition = {
        duration: shouldReduceMotion ? 0 : 0.2,
        ease: 'easeOut'
    }

    return (
        <I18nProvider>
            <LazyMotion features={domAnimation} strict>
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
                    {!isSignIn && <NavBar />}
                    <AnimatePresence mode="wait" initial={false}>
                        <m.div
                            key={ambientScene}
                            initial={shouldReduceMotion ? false : PAGE_INITIAL}
                            animate={PAGE_ANIMATE}
                            exit={shouldReduceMotion ? PAGE_EXIT_REDUCED : PAGE_EXIT}
                            transition={pageTransition}
                        >
                            <ErrorBoundary key={pathname}>
                                <AppRouter location={location} />
                            </ErrorBoundary>
                        </m.div>
                    </AnimatePresence>
                    <Watermark />
                </div>
                </MotionConfig>
            </LazyMotion>
        </I18nProvider>
    )
}
