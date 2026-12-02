import type { ReactNode } from 'react'
import { cn } from '@/utils'

export interface AboutHudCardProps {
    indexLabel: string
    title: string
    variant?: 'card' | 'panel'
    headerRight?: ReactNode
    children: ReactNode
}

export default function AboutHudCard({
    indexLabel,
    title,
    variant = 'card',
    headerRight,
    children
}: AboutHudCardProps) {
    const articleClassName = cn(
        'glass h about-card-hud',
        variant === 'panel' ? 'about-panel' : 'about-card'
    )

    return (
        <article className={articleClassName}>
            {headerRight ? (
                <div className="about-panel-top">
                    <span className="about-card-index">{indexLabel}</span>
                    {headerRight}
                </div>
            ) : (
                <span className="about-card-index">{indexLabel}</span>
            )}
            <h2>{title}</h2>
            {children}
        </article>
    )
}
