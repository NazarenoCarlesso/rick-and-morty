import { Component, type ReactNode } from 'react'
import { useTranslation } from '@/i18n'
import { cn } from '@/utils'
import styles from '@/styles/components/ErrorBoundary.module.css'
import { ReplayIcon } from './Icons'

function ErrorFallback({ onReload }: { onReload: () => void }) {
    const { t } = useTranslation()

    return (
        <main className={cn('r', styles.wrapper)}>
            <section className={cn('glass about-card-hud', styles.card)} role="alert">
                <p className={styles.eyebrow}>{t.errorBoundary.eyebrow}</p>
                <h1 className={styles.title}>{t.errorBoundary.title}</h1>
                <p className={styles.description}>{t.errorBoundary.description}</p>
                <div className={styles.actions}>
                    <button type="button" className="btn" onClick={onReload}>
                        <ReplayIcon size={18} />
                        <span>{t.errorBoundary.reloadPage}</span>
                    </button>
                    <a className="btn g" href="/">
                        {t.errorBoundary.returnHome}
                    </a>
                </div>
            </section>
        </main>
    )
}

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

        return <ErrorFallback onReload={this.handleReload} />
    }
}
