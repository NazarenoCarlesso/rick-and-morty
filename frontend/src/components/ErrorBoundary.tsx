import { Component, type ReactNode } from 'react'
import { cn } from '@/utils'
import styles from '@/styles/components/ErrorBoundary.module.css'
import { ReplayIcon } from './Icons'

export interface ErrorBoundaryProps {
    children: ReactNode
}

interface ErrorBoundaryState {
    hasError: boolean
}

export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
    state: ErrorBoundaryState = { hasError: false }

    static getDerivedStateFromError(): ErrorBoundaryState {
        return { hasError: true }
    }

    handleReload = (): void => {
        window.location.reload()
    }

    render() {
        if (!this.state.hasError) {
            return this.props.children
        }

        return (
            <main className={cn('r', styles.wrapper)}>
                <section className={cn('glass about-card-hud', styles.card)} role="alert">
                    <p className={styles.eyebrow}>Portal Malfunction</p>
                    <h1 className={styles.title}>Something went wrong</h1>
                    <p className={styles.description}>
                        This dimension failed to load. Reload the page to re-stabilize the portal
                        connection.
                    </p>
                    <div className={styles.actions}>
                        <button type="button" className="btn" onClick={this.handleReload}>
                            <ReplayIcon size={18} />
                            <span>Reload Page</span>
                        </button>
                        <a className="btn g" href="/">
                            Return Home
                        </a>
                    </div>
                </section>
            </main>
        )
    }
}
