import { useEffect, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router'
import { useTranslation } from '@/i18n'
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
    const { locale, toggleLocale, t } = useTranslation()
    const profile = useAppSelector((state) => state.progression.profile)
    const user = useAppSelector((state) => state.auth.user)
    const { pathname } = useLocation()
    const [menuOpen, setMenuOpen] = useState(false)
    const [mobileOpen, setMobileOpen] = useState(false)
    const accountRef = useRef<HTMLDivElement>(null)
    const headerRef = useRef<HTMLElement>(null)

    const portalFluid = profile?.portalFluid ?? 100
    const streak = profile?.stats.currentStreak ?? 0
    const isHotStreak = streak >= 5

    useEffect(() => {
        setMobileOpen(false)
    }, [pathname])

    useEffect(() => {
        if (!menuOpen && !mobileOpen) return
        const handleOutsideClick = (event: MouseEvent): void => {
            const target = event.target as Node
            if (menuOpen && accountRef.current && !accountRef.current.contains(target)) {
                setMenuOpen(false)
            }
            if (mobileOpen && headerRef.current && !headerRef.current.contains(target)) {
                setMobileOpen(false)
            }
        }
        const handleKeyDown = (event: KeyboardEvent): void => {
            if (event.key === 'Escape') {
                setMenuOpen(false)
                setMobileOpen(false)
            }
        }
        document.addEventListener('mousedown', handleOutsideClick)
        document.addEventListener('keydown', handleKeyDown)
        return () => {
            document.removeEventListener('mousedown', handleOutsideClick)
            document.removeEventListener('keydown', handleKeyDown)
        }
    }, [menuOpen, mobileOpen])

    const handleLogout = (): void => {
        setMenuOpen(false)
        dispatch(logoutUser())
    }

    return (
        <header className="site-header" ref={headerRef}>
            <nav className="site-nav site-nav-battler" aria-label="Main navigation">
                <NavLink className="wm site-nav-logo" to="/">Rick and Morty</NavLink>

                <div className="site-nav-links">
                    <NavLink className="site-nav-link" to="/" end>{t.nav.home}</NavLink>
                    <NavLink className="site-nav-link" to="/battle">{t.nav.battle}</NavLink>
                    <NavLink className="site-nav-link" to="/deck">{t.nav.deck}</NavLink>
                    <NavLink className="site-nav-link" to="/packs">{t.nav.packs}</NavLink>
                    <NavLink className="site-nav-link" to="/leaderboard">{t.nav.ranking}</NavLink>
                    <NavLink className="site-nav-link" to="/favorites">{t.nav.favorites}</NavLink>
                    <NavLink className="site-nav-link" to="/about">{t.nav.about}</NavLink>
                </div>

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
                                <span>{streak} {streak === 1 ? t.nav.win : t.nav.wins}</span>
                            </NavLink>
                        )}
                    </div>

                    <button
                        type="button"
                        className="nav-lang-btn"
                        aria-label={locale === 'en' ? 'Switch to Spanish' : 'Cambiar a Inglés'}
                        title={locale === 'en' ? 'Switch to Spanish' : 'Cambiar a Inglés'}
                        onClick={toggleLocale}
                    >
                        {locale.toUpperCase()}
                    </button>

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
                                            {t.nav.signOut}
                                        </button>
                                    </div>
                                )}
                            </>
                        ) : (
                            <NavLink className="nav-signin-btn" to="/signin">
                                <PersonIcon size={14} />
                                <span>{t.nav.signIn}</span>
                            </NavLink>
                        )}
                    </div>

                    <button
                        type="button"
                        className={cn('nav-mobile-toggle', mobileOpen && 'is-open')}
                        aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
                        aria-expanded={mobileOpen}
                        aria-controls="mobile-nav-drawer"
                        onClick={() => setMobileOpen((open) => !open)}
                    >
                        <span className="nav-mobile-bar" aria-hidden="true" />
                        <span className="nav-mobile-bar" aria-hidden="true" />
                        <span className="nav-mobile-bar" aria-hidden="true" />
                    </button>
                </div>
            </nav>

            {mobileOpen && (
                <div id="mobile-nav-drawer" className="nav-mobile-drawer">
                    <NavLink className="nav-mobile-link" to="/" end>{t.nav.home}</NavLink>
                    <NavLink className="nav-mobile-link" to="/battle">{t.nav.battle}</NavLink>
                    <NavLink className="nav-mobile-link" to="/deck">{t.nav.deck}</NavLink>
                    <NavLink className="nav-mobile-link" to="/packs">{t.nav.packs}</NavLink>
                    <NavLink className="nav-mobile-link" to="/leaderboard">{t.nav.ranking}</NavLink>
                    <NavLink className="nav-mobile-link" to="/favorites">{t.nav.favorites}</NavLink>
                    <NavLink className="nav-mobile-link" to="/about">{t.nav.about}</NavLink>
                </div>
            )}
        </header>
    )
}
