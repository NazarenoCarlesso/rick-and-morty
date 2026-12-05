import { useEffect, useRef, useState } from 'react'
import { NavLink } from 'react-router'
import { logoutUser, useAppDispatch, useAppSelector } from '@/redux'
import { cn } from '@/utils'
import {
    BoltIcon,
    KeyboardArrowDownIcon,
    LocalFireDepartmentIcon,
    PersonIcon,
    WaterDropIcon
} from './Icons'

export default function NavBar() {
    const dispatch = useAppDispatch()
    const profile = useAppSelector((state) => state.progression.profile)
    const user = useAppSelector((state) => state.auth.user)
    const [menuOpen, setMenuOpen] = useState(false)
    const accountRef = useRef<HTMLDivElement>(null)

    const portalFluid = profile?.portalFluid ?? 100
    const streak = profile?.stats.currentStreak ?? 0
    const isHotStreak = streak >= 5

    useEffect(() => {
        if (!menuOpen) return
        const handleOutsideClick = (event: MouseEvent): void => {
            if (accountRef.current && !accountRef.current.contains(event.target as Node)) {
                setMenuOpen(false)
            }
        }
        const handleKeyDown = (event: KeyboardEvent): void => {
            if (event.key === 'Escape') setMenuOpen(false)
        }
        document.addEventListener('mousedown', handleOutsideClick)
        document.addEventListener('keydown', handleKeyDown)
        return () => {
            document.removeEventListener('mousedown', handleOutsideClick)
            document.removeEventListener('keydown', handleKeyDown)
        }
    }, [menuOpen])

    const handleLogout = (): void => {
        setMenuOpen(false)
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
                    <NavLink className="site-nav-link" to="/leaderboard">Ranking</NavLink>
                    <NavLink className="site-nav-link" to="/favorites">Favorites</NavLink>
                    <NavLink className="site-nav-link" to="/about">About</NavLink>
                </div>

                <NavLink className="wm site-nav-logo" to="/">Rick and Morty</NavLink>

                <div className="site-nav-right">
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
                    </div>

                    <div className="site-nav-account" ref={accountRef}>
                        {user ? (
                            <>
                                <button
                                    type="button"
                                    className={cn('nav-user-trigger', menuOpen && 'is-open')}
                                    aria-haspopup="menu"
                                    aria-expanded={menuOpen}
                                    onClick={() => setMenuOpen((open) => !open)}
                                >
                                    {user.avatarUrl ? (
                                        <img
                                            src={user.avatarUrl}
                                            alt=""
                                            className="nav-user-avatar"
                                            referrerPolicy="no-referrer"
                                        />
                                    ) : (
                                        <span className="nav-user-avatar-fallback" aria-hidden="true">
                                            <PersonIcon size={14} />
                                        </span>
                                    )}
                                    <span className="nav-user-name">{user.displayName}</span>
                                    <KeyboardArrowDownIcon
                                        size={15}
                                        className="nav-user-chevron"
                                    />
                                </button>

                                {menuOpen && (
                                    <div
                                        className="nav-user-menu"
                                        role="menu"
                                        aria-label="Account menu"
                                    >
                                        <div className="nav-user-menu-header">
                                            <span className="nav-user-menu-name">
                                                {user.displayName}
                                            </span>
                                            {user.email && (
                                                <span className="nav-user-menu-email">
                                                    {user.email}
                                                </span>
                                            )}
                                        </div>
                                        <button
                                            type="button"
                                            role="menuitem"
                                            className="nav-user-menu-signout"
                                            onClick={handleLogout}
                                        >
                                            Sign out
                                        </button>
                                    </div>
                                )}
                            </>
                        ) : (
                            <NavLink className="nav-signin-btn" to="/signin">
                                <PersonIcon size={14} />
                                <span>Sign in</span>
                            </NavLink>
                        )}
                    </div>
                </div>
            </nav>
        </header>
    )
}
