import { Suspense, lazy } from 'react'
import { Route, Routes, type Location } from 'react-router'
import { RouteFallback } from '@/components'
import Home from '@/pages/Home'

const Battle = lazy(() => import('@/pages/Battle'))
const Deck = lazy(() => import('@/pages/Deck'))
const Packs = lazy(() => import('@/pages/Packs'))
const Favorites = lazy(() => import('@/pages/Favorites'))
const Leaderboard = lazy(() => import('@/pages/Leaderboard'))
const About = lazy(() => import('@/pages/About'))
const Detail = lazy(() => import('@/pages/Detail'))
const SignIn = lazy(() => import('@/pages/SignIn'))
const NotFound = lazy(() => import('@/pages/NotFound'))

export interface AppRouterProps {
    location: Location
}

export default function AppRouter({ location }: AppRouterProps) {
    return (
        <Suspense fallback={<RouteFallback />}>
            <Routes location={location}>
                <Route path="/" element={<Home />} />
                <Route path="/home" element={<Home />} />
                <Route path="/battle" element={<Battle />} />
                <Route path="/deck" element={<Deck />} />
                <Route path="/packs" element={<Packs />} />
                <Route path="/favorites" element={<Favorites />} />
                <Route path="/leaderboard" element={<Leaderboard />} />
                <Route path="/about" element={<About />} />
                <Route path="/detail/:id" element={<Detail />} />
                <Route path="/signin" element={<SignIn />} />
                <Route path="*" element={<NotFound />} />
            </Routes>
        </Suspense>
    )
}
