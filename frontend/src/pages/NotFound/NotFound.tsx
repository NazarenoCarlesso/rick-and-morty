import { Link, useLocation } from 'react-router'
import { m, useReducedMotion, type Transition } from 'motion/react'
import { CrossedSwordsIcon } from '@/components'
import { useTranslation } from '@/i18n'
import { cn } from '@/utils'
import styles from '@/styles/pages/NotFound.module.css'

const CARD_INITIAL = { opacity: 0, y: 14, scale: 0.97 } as const
const CARD_ANIMATE = { opacity: 1, y: 0, scale: 1 } as const
const CARD_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

export default function NotFound() {
    const { pathname } = useLocation()
    const { t } = useTranslation()
    const shouldReduceMotion = Boolean(useReducedMotion())

    const cardTransition: Transition = {
        duration: shouldReduceMotion ? 0 : 0.28,
        ease: CARD_EASE
    }

    return (
        <main className={cn('r', styles.page)}>
            <m.section
                className={cn('glass about-card-hud', styles.card)}
                aria-labelledby="not-found-title"
                initial={shouldReduceMotion ? false : CARD_INITIAL}
                animate={CARD_ANIMATE}
                transition={cardTransition}
            >
                <div className={styles.portalBadge} aria-hidden="true">
                    <span className={styles.portalRing} />
                    <span className={styles.portalGlow} />
                    <span className={cn('wm', styles.code)}>404</span>
                </div>

                <p className={styles.eyebrow}>{t.notFound.eyebrow}</p>
                <h1 id="not-found-title" className={styles.title}>
                    {t.notFound.title}
                </h1>
                <p className={styles.description}>{t.notFound.description}</p>

                <code className={styles.pathPill} title={pathname}>
                    {pathname}
                </code>

                <div className={styles.actions}>
                    <Link className="btn" to="/">
                        {t.notFound.returnHome}
                    </Link>
                    <Link className="btn g" to="/battle">
                        <CrossedSwordsIcon size={15} />
                        <span>{t.notFound.enterArena}</span>
                    </Link>
                </div>
            </m.section>
        </main>
    )
}
