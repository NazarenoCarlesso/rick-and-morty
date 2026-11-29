export interface PortalProps {
    position: 'left' | 'right'
}

export default function Portal({ position }: PortalProps) {
    return (
        <div className={`deck-portal deck-portal-${position}`} aria-hidden="true">
            <span className="deck-portal-glow" />
            <span className="deck-portal-core">
                <span className="deck-portal-swirl" />
            </span>
            <span className="deck-portal-rim" />
        </div>
    )
}
