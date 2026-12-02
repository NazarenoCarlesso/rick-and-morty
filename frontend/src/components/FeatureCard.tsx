import type { ReactNode } from 'react'
import { motion, useReducedMotion, type TargetAndTransition } from 'motion/react'
import { cn } from '@/utils'

export type FeatureBadgeVariant = 'default' | 'danger' | 'gold'

export interface FeatureCardProps {
    leading: ReactNode
    badge: string
    badgeVariant?: FeatureBadgeVariant
    title: string
    description: string
    meta: string
    action: ReactNode
    className?: string
    hoverable?: boolean
}

const CARD_HOVER: TargetAndTransition = {
    y: -6,
    transition: { duration: 0.2, ease: 'easeOut' }
}

const BADGE_VARIANT_CLASS: Record<FeatureBadgeVariant, string | undefined> = {
    default: undefined,
    danger: 'home-card-badge-danger',
    gold: 'home-card-badge-gold'
}

export default function FeatureCard({
    leading,
    badge,
    badgeVariant = 'default',
    title,
    description,
    meta,
    action,
    className,
    hoverable = false
}: FeatureCardProps) {
    const shouldReduceMotion = useReducedMotion()
    const cardClassName = cn('glass h', className)
    const badgeClassName = cn('home-card-badge', BADGE_VARIANT_CLASS[badgeVariant])

    const content = (
        <>
            <div className="home-card-top">
                {leading}
                <span className={badgeClassName}>{badge}</span>
            </div>
            <h2>{title}</h2>
            <p>{description}</p>
            <div className="home-card-footer">
                <span className="home-card-meta">{meta}</span>
                {action}
            </div>
        </>
    )

    if (hoverable) {
        return (
            <motion.article
                className={cardClassName}
                whileHover={shouldReduceMotion ? undefined : CARD_HOVER}
            >
                {content}
            </motion.article>
        )
    }

    return <article className={cardClassName}>{content}</article>
}
