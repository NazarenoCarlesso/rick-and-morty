import { NavLink } from 'react-router'
import BoltIcon from '@mui/icons-material/Bolt'
import ScienceIcon from '@mui/icons-material/Science'
import { useAppSelector } from '../redux'

export default function NavBar() {
    const profile = useAppSelector((state) => state.progression.profile)
    const portalFluid = profile?.portalFluid ?? 100
    const wins = profile?.stats.wins ?? 0
    const streak = profile?.stats.currentStreak ?? 0

    return (
        <header className="site-header">
            <nav className="site-nav site-nav-battler" aria-label="Main navigation">
                <div className="site-nav-links">
                    <NavLink className="site-nav-link" to="/" end>Home</NavLink>
                    <NavLink className="site-nav-link" to="/battle">Battle</NavLink>
                    <NavLink className="site-nav-link" to="/deck">Deck</NavLink>
                    <NavLink className="site-nav-link" to="/packs">Packs</NavLink>
                    <NavLink className="site-nav-link" to="/favorites">Favorites</NavLink>
                    <NavLink className="site-nav-link" to="/about">About</NavLink>
                </div>

                <NavLink className="wm site-nav-logo" to="/">Rick and Morty</NavLink>

                <div className="site-nav-hud" aria-label="Player resources">
                    <NavLink className="hud-pf-pill" to="/packs" title="Portal Fluid balance">
                        <ScienceIcon className="hud-icon-pf" />
                        <span>{portalFluid} PF</span>
                    </NavLink>
                    <NavLink
                        className="hud-streak-pill"
                        to="/battle"
                        title={streak >= 3 ? `Active win streak: ${streak}` : `Total wins: ${wins}`}
                    >
                        <BoltIcon className="hud-icon-bolt" />
                        <span>{streak >= 2 ? `${streak} STREAK` : `${wins} WINS`}</span>
                    </NavLink>
                </div>
            </nav>
        </header>
    )
}
