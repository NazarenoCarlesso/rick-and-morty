import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { AnimatePresence, m, useReducedMotion } from 'motion/react'
import { CloseIcon } from '@/components'
import { authAdapter } from '@/adapters'
import { interpolate, useTranslation } from '@/i18n'
import {
    clearAuthError,
    loginUser,
    loginWithGoogle,
    registerUser,
    useAppDispatch,
    useAppSelector
} from '@/redux'
import {
    MAX_DISPLAY_NAME_LENGTH,
    MAX_EMAIL_LENGTH,
    MAX_PASSWORD_LENGTH,
    MIN_DISPLAY_NAME_LENGTH,
    cn,
    validate,
    type Credentials
} from '@/utils'
import '@/styles/pages/signin.css'

type AuthMode = 'login' | 'register'

const INITIAL_USER: Credentials = { username: '', password: '' }
const FIELD_COLLAPSED = { opacity: 0, height: 0 } as const
const FIELD_EXPANDED = { opacity: 1, height: 'auto' } as const
const FIELD_TRANSITION = { duration: 0.22, ease: [0.22, 1, 0.36, 1] as const }
const TEXT_SWAP_INITIAL = { opacity: 0, y: 4 } as const
const TEXT_SWAP_ANIMATE = { opacity: 1, y: 0 } as const
const TEXT_SWAP_EXIT = { opacity: 0, y: -4 } as const
const TEXT_SWAP_TRANSITION = { duration: 0.14, ease: 'easeOut' as const }
const TOAST_INITIAL = { opacity: 0, y: -14, scale: 0.96 } as const
const TOAST_ANIMATE = { opacity: 1, y: 0, scale: 1 } as const
const TOAST_EXIT = { opacity: 0, y: -10, scale: 0.96 } as const

function GoogleMark() {
    return (
        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
            <path
                fill="#4285F4"
                d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87z"
            />
            <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.96H1.28v3.09A12 12 0 0 0 12 24z"
            />
            <path
                fill="#FBBC05"
                d="M5.28 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.28V6.63H1.28a12 12 0 0 0 0 10.74l4-3.09z"
            />
            <path
                fill="#EA4335"
                d="M12 4.76c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.63l4 3.09c.95-2.85 3.6-4.96 6.72-4.96z"
            />
        </svg>
    )
}

function EyeIcon({ visible }: { visible: boolean }) {
    if (visible) {
        return (
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                <line x1="1" y1="1" x2="23" y2="23" />
            </svg>
        )
    }
    return (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
        </svg>
    )
}

export default function SignIn() {
    const navigate = useNavigate()
    const dispatch = useAppDispatch()
    const { locale, toggleLocale, t } = useTranslation()
    const shouldReduceMotion = Boolean(useReducedMotion())
    const authStatus = useAppSelector((state) => state.auth.status)
    const authError = useAppSelector((state) => state.auth.error)

    const [mode, setMode] = useState<AuthMode>('login')
    const [displayName, setDisplayName] = useState('')
    const [user, setUser] = useState<Credentials>(INITIAL_USER)
    const [showPassword, setShowPassword] = useState(false)
    const [touched, setTouched] = useState({
        username: false,
        password: false,
        displayName: false
    })

    const isRegister = mode === 'register'
    const isSubmitting = authStatus === 'loading'
    const supportsGoogle = typeof authAdapter.loginWithGoogle === 'function'
    const errors = validate(user, {
        emailRequired: t.signin.errEmailRequired,
        emailInvalid: t.signin.errEmailInvalid,
        minChars: (min) => interpolate(t.signin.errMinChars, { min }),
        maxChars: (max) => interpolate(t.signin.errMaxChars, { max })
    })

    useEffect(() => {
        if (!authError) return
        const timerId = window.setTimeout(() => {
            dispatch(clearAuthError())
        }, 5000)
        return () => window.clearTimeout(timerId)
    }, [authError, dispatch])

    const trimmedDisplayName = displayName.trim()
    const displayNameError =
        isRegister && trimmedDisplayName.length < MIN_DISPLAY_NAME_LENGTH
            ? interpolate(t.signin.errMinChars, { min: MIN_DISPLAY_NAME_LENGTH })
            : isRegister && trimmedDisplayName.length > MAX_DISPLAY_NAME_LENGTH
              ? interpolate(t.signin.errMaxChars, { max: MAX_DISPLAY_NAME_LENGTH })
              : null

    const showUsernameError = touched.username && errors.username.length > 0
    const showPasswordError = touched.password && errors.password.length > 0
    const showDisplayNameError = touched.displayName && displayNameError !== null

    const isFormValid =
        errors.username.length === 0 &&
        errors.password.length === 0 &&
        displayNameError === null
    const isSubmitDisabled = isSubmitting || !isFormValid

    const switchMode = (nextMode: AuthMode): void => {
        if (nextMode === mode) return
        setMode(nextMode)
        setTouched((prev) => ({ ...prev, displayName: false }))
        dispatch(clearAuthError())
    }

    const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
        const { name, value } = event.target
        if (authError) dispatch(clearAuthError())
        setUser((currentUser) => ({ ...currentUser, [name]: value }))
    }

    const handleDisplayNameChange = (event: ChangeEvent<HTMLInputElement>): void => {
        if (authError) dispatch(clearAuthError())
        setDisplayName(event.target.value)
    }

    const markTouched = (field: 'username' | 'password' | 'displayName'): void => {
        setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }))
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
        event.preventDefault()
        setTouched({ username: true, password: true, displayName: isRegister })
        if (!isFormValid || isSubmitting) return

        const action = isRegister
            ? await dispatch(
                  registerUser({
                      email: user.username.trim(),
                      password: user.password,
                      displayName: trimmedDisplayName
                  })
              )
            : await dispatch(
                  loginUser({
                      email: user.username.trim(),
                      password: user.password
                  })
              )

        if (loginUser.fulfilled.match(action) || registerUser.fulfilled.match(action)) {
            navigate('/')
        }
    }

    const handleGoogleSignIn = async (): Promise<void> => {
        if (isSubmitting) return
        const action = await dispatch(loginWithGoogle())
        if (loginWithGoogle.fulfilled.match(action)) {
            navigate('/')
        }
    }

    return (
        <main className="r signin-page">
            <span className="portal signin-portal signin-portal-left" aria-hidden="true" />
            <span className="portal signin-portal signin-portal-right" aria-hidden="true" />

            <AnimatePresence>
                {authError && (
                    <m.div
                        key="auth-error-toast"
                        className="signin-toast"
                        role="alert"
                        initial={shouldReduceMotion ? false : TOAST_INITIAL}
                        animate={TOAST_ANIMATE}
                        exit={shouldReduceMotion ? undefined : TOAST_EXIT}
                        transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
                    >
                        <span className="signin-toast-dot" aria-hidden="true" />
                        <span className="signin-toast-text">{authError}</span>
                        <button
                            type="button"
                            className="signin-toast-close"
                            aria-label="Dismiss error"
                            onClick={() => dispatch(clearAuthError())}
                        >
                            <CloseIcon size={14} />
                        </button>
                    </m.div>
                )}
            </AnimatePresence>

            <section className="glass signin-card in" aria-labelledby="signin-title">
                <button
                    type="button"
                    className="nav-lang-btn signin-lang-btn"
                    aria-label={locale === 'en' ? 'Switch to Spanish' : 'Cambiar a Inglés'}
                    onClick={toggleLocale}
                >
                    {locale.toUpperCase()}
                </button>
                <header className="signin-header">
                    <h1 id="signin-title" className="wm signin-title">Rick and Morty</h1>
                    <p className="signin-subtitle">
                        <AnimatePresence mode="wait" initial={false}>
                            <m.span
                                key={mode}
                                className="signin-text-swap"
                                initial={shouldReduceMotion ? false : TEXT_SWAP_INITIAL}
                                animate={TEXT_SWAP_ANIMATE}
                                exit={shouldReduceMotion ? undefined : TEXT_SWAP_EXIT}
                                transition={
                                    shouldReduceMotion ? { duration: 0 } : TEXT_SWAP_TRANSITION
                                }
                            >
                                {isRegister ? t.signin.subtitleRegister : t.signin.subtitleLogin}
                            </m.span>
                        </AnimatePresence>
                    </p>
                </header>

                <div className="signin-tabs" role="tablist" aria-label="Authentication mode">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={!isRegister}
                        className={cn('signin-tab', !isRegister && 'is-active')}
                        onClick={() => switchMode('login')}
                    >
                        {t.signin.tabLogin}
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={isRegister}
                        className={cn('signin-tab', isRegister && 'is-active')}
                        onClick={() => switchMode('register')}
                    >
                        {t.signin.tabRegister}
                    </button>
                </div>

                <form className="signin-form" onSubmit={handleSubmit} noValidate>
                    <AnimatePresence initial={false}>
                        {isRegister && (
                            <m.div
                                key="display-name-field"
                                className="signin-field-animated"
                                initial={shouldReduceMotion ? false : FIELD_COLLAPSED}
                                animate={FIELD_EXPANDED}
                                exit={shouldReduceMotion ? undefined : FIELD_COLLAPSED}
                                transition={
                                    shouldReduceMotion ? { duration: 0 } : FIELD_TRANSITION
                                }
                            >
                                <div className="signin-field">
                                    <div className="signin-field-head">
                                        <label htmlFor="displayName">{t.signin.displayName}</label>
                                        {showDisplayNameError && (
                                            <span
                                                id="displayname-errors"
                                                className="signin-error-inline"
                                            >
                                                {displayNameError}
                                            </span>
                                        )}
                                    </div>
                                    <input
                                        id="displayName"
                                        name="displayName"
                                        type="text"
                                        autoComplete="nickname"
                                        maxLength={MAX_DISPLAY_NAME_LENGTH}
                                        placeholder="Rick C-137"
                                        value={displayName}
                                        onChange={handleDisplayNameChange}
                                        onBlur={() => markTouched('displayName')}
                                        aria-invalid={showDisplayNameError}
                                        aria-describedby={
                                            showDisplayNameError ? 'displayname-errors' : undefined
                                        }
                                        required
                                    />
                                </div>
                            </m.div>
                        )}
                    </AnimatePresence>

                    <div className="signin-field">
                        <div className="signin-field-head">
                            <label htmlFor="username">{t.signin.email}</label>
                            {showUsernameError && (
                                <span id="username-errors" className="signin-error-inline">
                                    {errors.username[0]}
                                </span>
                            )}
                        </div>
                        <input
                            id="username"
                            name="username"
                            type="email"
                            autoComplete="username"
                            maxLength={MAX_EMAIL_LENGTH}
                            placeholder="rick@citadel.io"
                            value={user.username}
                            onChange={handleChange}
                            onBlur={() => markTouched('username')}
                            aria-invalid={showUsernameError}
                            aria-describedby={showUsernameError ? 'username-errors' : undefined}
                            required
                        />
                    </div>

                    <div className="signin-field">
                        <div className="signin-field-head">
                            <label htmlFor="password">{t.signin.password}</label>
                            {showPasswordError && (
                                <span id="password-errors" className="signin-error-inline">
                                    {errors.password[0]}
                                </span>
                            )}
                        </div>
                        <div className="signin-password-wrap">
                            <input
                                id="password"
                                name="password"
                                type={showPassword ? 'text' : 'password'}
                                autoComplete={isRegister ? 'new-password' : 'current-password'}
                                maxLength={MAX_PASSWORD_LENGTH}
                                placeholder={t.signin.passwordPlaceholder}
                                value={user.password}
                                onChange={handleChange}
                                onBlur={() => markTouched('password')}
                                aria-invalid={showPasswordError}
                                aria-describedby={
                                    showPasswordError ? 'password-errors' : undefined
                                }
                                required
                            />
                            <button
                                type="button"
                                className="signin-password-toggle"
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                                onClick={() => setShowPassword((prev) => !prev)}
                            >
                                <EyeIcon visible={showPassword} />
                            </button>
                        </div>
                    </div>

                    <button
                        className="btn signin-submit"
                        type="submit"
                        disabled={isSubmitDisabled}
                    >
                        <AnimatePresence mode="wait" initial={false}>
                            <m.span
                                key={isSubmitting ? 'loading' : mode}
                                className="signin-text-swap"
                                initial={shouldReduceMotion ? false : TEXT_SWAP_INITIAL}
                                animate={TEXT_SWAP_ANIMATE}
                                exit={shouldReduceMotion ? undefined : TEXT_SWAP_EXIT}
                                transition={
                                    shouldReduceMotion ? { duration: 0 } : TEXT_SWAP_TRANSITION
                                }
                            >
                                {isSubmitting
                                    ? t.signin.connecting
                                    : isRegister
                                      ? t.signin.submitRegister
                                      : t.signin.submitLogin}
                            </m.span>
                        </AnimatePresence>
                    </button>

                    {supportsGoogle && (
                        <>
                            <div className="signin-divider" aria-hidden="true">
                                <span>{t.signin.or}</span>
                            </div>
                            <button
                                type="button"
                                className="btn g signin-google"
                                disabled={isSubmitting}
                                onClick={handleGoogleSignIn}
                            >
                                <GoogleMark />
                                <span>{t.signin.google}</span>
                            </button>
                        </>
                    )}

                    <Link className="signin-guest-link" to="/">
                        {t.signin.guest}
                    </Link>
                </form>
            </section>
        </main>
    )
}
