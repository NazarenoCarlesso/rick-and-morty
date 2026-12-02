import { useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { validate, type Credentials } from '@/utils'
import '@/styles/pages/signin.css'

const INITIAL_USER: Credentials = { username: 'user@user.com', password: 'password0' }

export default function SignIn() {
    const navigate = useNavigate()
    const [user, setUser] = useState<Credentials>(INITIAL_USER)
    const errors = validate(user)

    const hasUsernameError = errors.username.length > 0
    const hasPasswordError = errors.password.length > 0
    const isSubmitDisabled = hasUsernameError || hasPasswordError

    const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
        const { name, value } = event.target
        setUser((currentUser) => ({ ...currentUser, [name]: value }))
    }

    const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault()
        if (isSubmitDisabled) return
        navigate('/')
    }

    return (
        <main className="r signin-page">
            <span className="portal signin-portal signin-portal-left" aria-hidden="true" />
            <span className="portal signin-portal signin-portal-right" aria-hidden="true" />
            <section className="glass signin-card in" aria-labelledby="signin-title">
                <header className="signin-header">
                    <h1 id="signin-title" className="wm signin-title">Rick and Morty</h1>
                    <p className="signin-subtitle">Sign in to your deck</p>
                </header>

                <form className="signin-form" onSubmit={handleSubmit}>
                    <div className="signin-field">
                        <label htmlFor="username">Email</label>
                        <input
                            id="username"
                            name="username"
                            type="email"
                            autoComplete="username"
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
                            autoComplete="current-password"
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

                    <label className="signin-remember">
                        <input type="checkbox" name="remember" />
                        <span>Remember me</span>
                    </label>

                    <button
                        className="btn signin-submit"
                        type="submit"
                        disabled={isSubmitDisabled}
                    >
                        Sign in
                    </button>
                </form>
            </section>
        </main>
    )
}
