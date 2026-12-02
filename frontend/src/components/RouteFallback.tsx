import styles from '@/styles/components/RouteFallback.module.css'

export default function RouteFallback() {
    return (
        <div className={styles.track} role="status" aria-label="Loading page">
            <div className={styles.bar} />
        </div>
    )
}
