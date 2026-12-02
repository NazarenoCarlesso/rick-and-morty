import { Fragment } from 'react'
import { cn } from '@/utils'
import styles from '@/styles/components/PageHeader.module.css'

export interface PageHeaderRule {
    label: string
    value: string
    color: string
}

export interface PageHeaderProps {
    eyebrow: string
    title: string
    subtitle?: string
    rules?: PageHeaderRule[]
    className?: string
}

export default function PageHeader({
    eyebrow,
    title,
    subtitle,
    rules,
    className
}: PageHeaderProps) {
    return (
        <header className={cn(styles.header, className)}>
            <p className={styles.eyebrow}>{eyebrow}</p>
            <h1 className={styles.title}>{title}</h1>
            {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
            {rules && rules.length > 0 && (
                <div className={styles.rulesPill}>
                    {rules.map((rule, index) => (
                        <Fragment key={rule.label}>
                            {index > 0 && <span aria-hidden="true">|</span>}
                            <span>
                                {rule.label}:{' '}
                                <strong style={{ color: rule.color }}>{rule.value}</strong>
                            </span>
                        </Fragment>
                    ))}
                </div>
            )}
        </header>
    )
}
