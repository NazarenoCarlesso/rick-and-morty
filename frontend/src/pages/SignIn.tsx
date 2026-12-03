import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { authAdapter } from '@/adapters'
import {
    clearAuthError,
    loginUser,
    loginWithGoogle,
    registerUser,
    useAppDispatch,
    useAppSelector
} from '@/redux'
import { cn, validate, type Credentials } from '@/utils'
import '@/styles/pages/signin.css'

type AuthMode = 'login' | 'register'

const INITIAL_USER: Credentials = { username: '', password: '' }

export default function SignIn() {
    const navigate = useNavigate()
    const dispatch = useAppDispatch()
    const authStatus = useAppSelector((state) => state.auth.status)
    const authError = useAppSelector((state) => state.auth.error)

    const [mode, setMode] = useState<AuthMode>('login')
    const [displayName, setDisplayName] = useState('')
    const [user, setUser] = useState<Credentials>(INITIAL_USER)

    const isRegister = mode === 'register'
    const isSubmitting = authStatus === 'loading'
    const supportsGoogle = typeof authAdapter.loginWithGoogle === 'function'
    const errors = validate(user)

    const hasUsernameError = user.username.length > 0 && errors.username.length > 0
    const hasPasswordError = user.password.length > 0 && errors.password.length > 0
    const hasDisplayNameError = isRegister && displayName.trim().length < 2

    const isSubmitDisabled =
        isSubmitting ||
        errors.username.length > 0 ||
        errors.password.length > 0 ||
        hasDisplayNameError

    const switchMode = (nextMode: AuthMode): void => {
        if (nextMode === mode) return
        setMode(nextMode)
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

    const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
        event.preventDefault()
        if (isSubmitDisabled) return

        const action = isRegister
            ? await dispatch(
                  registerUser({
                      email: user.username.trim(),
                      password: user.password,
                      displayName: displayName.trim()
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
            <section className="glass signin-card in" aria-labelledby="signin-title">
                <header className="signin-header">
                    <h1 id="signin-title" className="wm signin-title">Rick and Morty</h1>
                    <p className="signin-subtitle">
                        {isRegister ? 'Create your multiverse account' : 'Sign in to your deck'}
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
                        Sign in
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={isRegister}
                        className={cn('signin-tab', isRegister && 'is-active')}
                        onClick={() => switchMode('register')}
                    >
                        Create account
                    </button>
                </div>

                {authError && (
                    <p className="signin-alert" role="alert">
                        {authError}
                    </p>
                )}

                <form className="signin-form" onSubmit={handleSubmit}>
                    {isRegister && (
                        <div className="signin-field">
                            <label htmlFor="displayName">Display name</label>
                            <input
                                id="displayName"
                                name="displayName"
                                type="text"
                                autoComplete="nickname"
                                placeholder="Rick C-137"
                                value={displayName}
                                onChange={handleDisplayNameChange}
                                aria-invalid={displayName.length > 0 && hasDisplayNameError}
                                required
                            />
                        </div>
                    )}

                    <div className="signin-field">
                        <label htmlFor="username">Email</label>
                        <input
                            id="username"
                            name="username"
                            type="email"
                            autoComplete="username"
                            placeholder="rick@citadel.io"
                            value={user.username}
                            onChange={handleChange}
                            aria-invalid={hasUsernameError}
                            aria-describedby={hasUsernameError ? 'username-errors' : undefined}
                            required
                        />
                        {hasUsernameError && (
                            <div id="username-errors" className="signin-errors">
                                {errors.username.map((error) => (
                                    <span key={error}>{error}</span>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="signin-field">
                        <label htmlFor="password">Password</label>
                        <input
                            id="password"
                            name="password"
                            type="password"
                            autoComplete={isRegister ? 'new-password' : 'current-password'}
                            placeholder="Min. 6 characters + 1 number"
                            value={user.password}
                            onChange={handleChange}
                            aria-invalid={hasPasswordError}
                            aria-describedby={hasPasswordError ? 'password-errors' : undefined}
                            required
                        />
                        {hasPasswordError && (
                            <div id="password-errors" className="signin-errors">
                                {errors.password.map((error) => (
                                    <span key={error}>{error}</span>
                                ))}
                            </div>
                        )}
                    </div>

                    <button
                        className="btn signin-submit"
                        type="submit"
                        disabled={isSubmitDisabled}
                    >
                        {isSubmitting
                            ? 'Connecting...'
                            : isRegister
                              ? 'Create account'
                              : 'Sign in'}
                    </button>

                    {supportsGoogle && (
                        <>
                            <div className="signin-divider" aria-hidden="true">
                                <span>or</span>
                            </div>
                            <button
                                type="button"
                                className="btn g signin-google"
                                disabled={isSubmitting}
                                onClick={handleGoogleSignIn}
                            >
                                Continue with Google
                            </button>
                        </>
                    )}

                    <Link className="signin-guest-link" to="/">
                        Continue as Guest
                    </Link>
                </form>
            </section>
        </main>
    )
}
