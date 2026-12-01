export interface IconProps {
    size?: number
    className?: string
}

export function CrossedSwordsIcon({ size = 19, className }: IconProps) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
        >
            <polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5" />
            <line x1="13" y1="19" x2="19" y2="13" />
            <line x1="16" y1="16" x2="20" y2="20" />
            <line x1="19" y1="21" x2="21" y2="19" />
            <polyline points="14.5 6.5 18 3 21 3 21 6 17.5 9.5" />
            <line x1="5" y1="14" x2="9" y2="18" />
            <line x1="7" y1="17" x2="4" y2="20" />
            <line x1="3" y1="19" x2="5" y2="21" />
        </svg>
    )
}

export function BoosterPackIcon({ size = 19, className }: IconProps) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
        >
            <path d="M5 4l2.33 2L9.67 4L12 6l2.33-2l2.34 2L19 4v16l-2.33-2l-2.34 2L12 18l-2.33 2l-2.34-2L5 20V4z" />
            <path d="M12 9l1.1 2.2L15.3 12l-2.2.8L12 15l-1.1-2.2L8.7 12l2.2-.8L12 9z" />
        </svg>
    )
}
