import { m, useReducedMotion } from 'motion/react'

const PODIUM_SLOTS = [1, 2, 3]
const TABLE_ROWS = [1, 2, 3, 4]

export default function LeaderboardSkeleton() {
    const shouldReduceMotion = Boolean(useReducedMotion())

    return (
        <m.div
            key="lb-skeleton"
            className="lb-skeleton-wrap"
            aria-live="polite"
            aria-label="Loading multiverse standings"
            initial={{ opacity: 0.6 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.16 }}
        >
            <div className="lb-podium">
                {PODIUM_SLOTS.map((slot) => (
                    <div key={slot} className="glass lb-podium-card lb-skeleton-card">
                        <span className="lb-skel lb-skel-pill" />
                        <div className="lb-podium-identity">
                            <span className="lb-skel lb-skel-avatar" />
                            <span className="lb-skel lb-skel-name" />
                        </div>
                        <span className="lb-skel lb-skel-wins" />
                        <div className="lb-podium-meta">
                            <span className="lb-skel lb-skel-meta" />
                        </div>
                    </div>
                ))}
            </div>
            <div className="glass lb-table-card lb-skeleton-table">
                <div className="lb-skeleton-head">
                    <span className="lb-skel lb-skel-rank" />
                    <span className="lb-skel lb-skel-head-player" />
                    <span className="lb-skel lb-skel-head-stat" />
                    <span className="lb-skel lb-skel-head-action" />
                </div>
                {TABLE_ROWS.map((row) => (
                    <div key={row} className="lb-skeleton-row">
                        <span className="lb-skel lb-skel-rank" />
                        <span className="lb-skel lb-skel-row-avatar" />
                        <span className="lb-skel lb-skel-row-name" />
                        <span className="lb-skel lb-skel-num" />
                        <span className="lb-skel lb-skel-btn" />
                    </div>
                ))}
            </div>
        </m.div>
    )
}
