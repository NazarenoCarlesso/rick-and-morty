import { NavLink } from 'react-router'
import { logoutUser, useAppDispatch, useAppSelector } from '@/redux'
import { cn } from '@/utils'
import { BoltIcon, LocalFireDepartmentIcon, PersonIcon, WaterDropIcon } from './Icons'

export default function NavBar() {
    const dispatch = useAppDispatch()
    const profile = useAppSelector((state) => state.progression.profile)
    const user = useAppSelector((state) => state.auth.user)
    const portalFluid = profile?.portalFluid ?? 100
    const streak = profile?.stats.currentStreak ?? 0
    const isHotStreak = streak >= 5

    const handleLogout = (): void => {
        dispatch(logoutUser())
    }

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
                        <span className="hud-pf-orb" aria-hidden="true">
                            <WaterDropIcon className="hud-icon-pf" />
                        </span>
                        <span className="hud-pf-value">{portalFluid} PF</span>
                    </NavLink>
                    {streak > 0 && (
                        <NavLink
                            className={cn('hud-streak-pill', isHotStreak && 'hud-streak-hot')}
                            to="/battle"
                            title={`Active win streak: ${streak}`}
                        >
                            {isHotStreak ? (
                                <LocalFireDepartmentIcon className="hud-icon-fire" />
                            ) : (
                                <BoltIcon className="hud-icon-bolt" />
                            )}
                            <span>{streak} {streak === 1 ? 'WIN' : 'WINS'}</span>
                        </NavLink>
                    )}
                    {user ? (
                        <button
                            type="button"
                            className="hud-pf-pill"
                            title={`Signed in as ${user.displayName} — click to sign out`}
                            onClick={handleLogout}
                        >
                            <PersonIcon size={15} />
                            <span>{user.displayName}</span>
                        </button>
                    ) : (
                        <NavLink className="site-nav-link" to="/signin">
                            Sign in
                        </NavLink>
                    )}
                </div>
            </nav>
        </header>
    )
}
