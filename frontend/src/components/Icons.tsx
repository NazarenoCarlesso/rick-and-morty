import type { ReactNode } from 'react'

export interface IconProps {
    size?: number | string
    className?: string
}

interface BaseIconProps extends IconProps {
    viewBox?: string
    children: ReactNode
}

function FilledIcon({ size, className, viewBox = '0 0 24 24', children }: BaseIconProps) {
    const dimension = size ?? '1em'
    return (
        <svg
            width={dimension}
            height={dimension}
            viewBox={viewBox}
            fill="currentColor"
            className={className}
            aria-hidden="true"
            focusable="false"
            style={{ display: 'inline-block', flexShrink: 0 }}
        >
            {children}
        </svg>
    )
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
            focusable="false"
            style={{ display: 'inline-block', flexShrink: 0 }}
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
            focusable="false"
            style={{ display: 'inline-block', flexShrink: 0 }}
        >
            <path d="M5 4l2.33 2L9.67 4L12 6l2.33-2l2.34 2L19 4v16l-2.33-2l-2.34 2L12 18l-2.33 2l-2.34-2L5 20V4z" />
            <path d="M12 9l1.1 2.2L15.3 12l-2.2.8L12 15l-1.1-2.2L8.7 12l2.2-.8L12 9z" />
        </svg>
    )
}

export function AddIcon(props: IconProps) {
    return (
        <FilledIcon {...props}>
            <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
        </FilledIcon>
    )
}

export function AutoFixHighIcon(props: IconProps) {
    return (
        <FilledIcon {...props}>
            <path d="m7.5 5.6 1.5-1.1 1.5 1.1-.55-1.75L11.5 2.75H9.6L9 1l-.6 1.75H6.5l1.55 1.1L7.5 5.6zm12 9.8-1.5 1.1 1.5 1.1.55 1.75.55-1.75L22.5 16.5l-1.9-1.1-.55-1.75-.55 1.75zM22.5 2.75h-1.9L20 1l-.6 1.75h-1.9l1.55 1.1-.55 1.75 1.5-1.1 1.5 1.1-.55-1.75 1.55-1.1zm-8.13 5.37a.996.996 0 0 0-1.41 0L1.29 19.79a.996.996 0 0 0 0 1.41l2.34 2.34c.39.39 1.02.39 1.41 0L16.7 11.87a.996.996 0 0 0 0-1.41l-2.33-2.34zm-1.03 5.49-2.12-2.12 2.44-2.44 2.12 2.12-2.44 2.44z" />
        </FilledIcon>
    )
}

export function BoltIcon(props: IconProps) {
    return (
        <FilledIcon {...props}>
            <path d="M11 21h-1l1-7H7.5c-.58 0-.57-.32-.38-.66.19-.34.05-.08.07-.12C8.48 10.94 10.42 7.54 13 3h1l-1 7h3.5c.49 0 .56.33.47.51l-.07.15C12.96 17.55 11 21 11 21z" />
        </FilledIcon>
    )
}

export function ChevronLeftIcon(props: IconProps) {
    return (
        <FilledIcon {...props}>
            <path d="M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z" />
        </FilledIcon>
    )
}

export function ChevronRightIcon(props: IconProps) {
    return (
        <FilledIcon {...props}>
            <path d="M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" />
        </FilledIcon>
    )
}

export function CloseIcon(props: IconProps) {
    return (
        <FilledIcon {...props}>
            <path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
        </FilledIcon>
    )
}

export function CodeIcon(props: IconProps) {
    return (
        <FilledIcon {...props}>
            <path d="M9.4 16.6 4.8 12l4.6-4.6L8 6l-6 6 6 6 1.4-1.4zm5.2 0 4.6-4.6-4.6-4.6L16 6l6 6-6 6-1.4-1.4z" />
        </FilledIcon>
    )
}

export function FavoriteIcon(props: IconProps) {
    return (
        <FilledIcon {...props}>
            <path d="m12 21.35-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </FilledIcon>
    )
}

export function FavoriteBorderIcon(props: IconProps) {
    return (
        <FilledIcon {...props}>
            <path d="M16.5 3c-1.74 0-3.41.81-4.5 2.09C10.91 3.81 9.24 3 7.5 3 4.42 3 2 5.42 2 8.5c0 3.78 3.4 6.86 8.55 11.54L12 21.35l1.45-1.32C18.6 15.36 22 12.28 22 8.5 22 5.42 19.58 3 16.5 3zm-4.4 15.55-.1.1-.1-.1C7.14 14.24 4 11.39 4 8.5 4 6.5 5.5 5 7.5 5c1.54 0 3.04.99 3.57 2.36h1.87C13.46 5.99 14.96 5 16.5 5c2 0 3.5 1.5 3.5 3.5 0 2.89-3.14 5.74-7.9 10.05z" />
        </FilledIcon>
    )
}

export function FlagIcon(props: IconProps) {
    return (
        <FilledIcon {...props}>
            <path d="M14.4 6 14 4H5v17h2v-7h5.6l.4 2h7V6z" />
        </FilledIcon>
    )
}

export function GitHubIcon(props: IconProps) {
    return (
        <FilledIcon {...props}>
            <path d="M12 1.27a11 11 0 0 0-3.48 21.46c.55.09.73-.28.73-.55v-1.84c-3.03.64-3.67-1.46-3.67-1.46-.55-1.29-1.28-1.65-1.28-1.65-.92-.65.1-.65.1-.65 1.1 0 1.73 1.1 1.73 1.1.92 1.65 2.57 1.2 3.21.92a2 2 0 0 1 .64-1.47c-2.47-.27-5.04-1.19-5.04-5.5 0-1.1.46-2.1 1.2-2.84a3.76 3.76 0 0 1 0-2.93s.91-.28 3.11 1.1c1.8-.49 3.7-.49 5.5 0 2.1-1.38 3.02-1.1 3.02-1.1a3.76 3.76 0 0 1 0 2.93c.83.74 1.2 1.74 1.2 2.94 0 4.21-2.57 5.13-5.04 5.4.45.37.82.92.82 2.02v3.03c0 .27.1.64.73.55A11 11 0 0 0 12 1.27" />
        </FilledIcon>
    )
}

export function KeyboardArrowDownIcon(props: IconProps) {
    return (
        <FilledIcon {...props}>
            <path d="M7.41 8.59 12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z" />
        </FilledIcon>
    )
}

export function LocalFireDepartmentIcon(props: IconProps) {
    return (
        <FilledIcon {...props}>
            <path d="M12 12.9c-2.13 0-3.85 1.68-3.85 3.76 0 1.48.87 2.75 2.13 3.36-.34-.47-.54-1.05-.54-1.68 0-1.56 1.29-2.83 2.88-2.83.27 0 .53.04.77.1-.26-.52-.78-.89-1.39-.89zm4.19-3.92c-.68-1.17-1.63-2.14-2.75-2.85-.34-.22-.77.05-.72.45.14 1.21-.33 2.41-1.26 3.16-.31.25-.77.02-.77-.38 0-1.71-.78-3.36-2.14-4.44-.31-.25-.78-.03-.77.37.04 1.75-.74 3.43-2.09 4.54C4.27 11.01 3.5 12.71 3.5 14.5c0 4.69 3.81 8.5 8.5 8.5s8.5-3.81 8.5-8.5c0-2.12-.78-4.05-2.07-5.54-.27-.31-.76-.26-.95.11-.38.75-.91 1.4-1.29-.09z" />
        </FilledIcon>
    )
}

export function NorthEastIcon(props: IconProps) {
    return (
        <FilledIcon {...props}>
            <path d="M9 5v2h6.59L4 18.59 5.41 20 17 8.41V15h2V5H9z" />
        </FilledIcon>
    )
}

export function PersonIcon(props: IconProps) {
    return (
        <FilledIcon {...props}>
            <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
        </FilledIcon>
    )
}

export function PublicIcon(props: IconProps) {
    return (
        <FilledIcon {...props}>
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" />
        </FilledIcon>
    )
}

export function ReplayIcon(props: IconProps) {
    return (
        <FilledIcon {...props}>
            <path d="M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z" />
        </FilledIcon>
    )
}

export function SaveIcon(props: IconProps) {
    return (
        <FilledIcon {...props}>
            <path d="M17 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2V7l-4-4zm-5 16c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zm3-10H5V5h10v4z" />
        </FilledIcon>
    )
}

export function SearchIcon(props: IconProps) {
    return (
        <FilledIcon {...props}>
            <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
        </FilledIcon>
    )
}

export function ShieldIcon(props: IconProps) {
    return (
        <FilledIcon {...props}>
            <path d="M12 1 3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z" />
        </FilledIcon>
    )
}

export function SmartToyIcon(props: IconProps) {
    return (
        <FilledIcon {...props}>
            <path d="M20 9V7c0-1.1-.9-2-2-2h-3c0-1.66-1.34-3-3-3S9 3.34 9 5H6c-1.1 0-2 .9-2 2v2c-1.66 0-3 1.34-3 3s1.34 3 3 3v4c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2v-4c1.66 0 3-1.34 3-3s-1.34-3-3-3zM7.5 11.5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5S9.83 13 9 13s-1.5-.67-1.5-1.5zM16 17H8v-2h8v2zm-1-4c-.83 0-1.5-.67-1.5-1.5S14.17 10 15 10s1.5.67 1.5 1.5S15.83 13 15 13z" />
        </FilledIcon>
    )
}

export function SparkleStarIcon(props: IconProps) {
    return (
        <FilledIcon {...props}>
            <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" />
        </FilledIcon>
    )
}

export function StarIcon(props: IconProps) {
    return (
        <FilledIcon {...props}>
            <path d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
        </FilledIcon>
    )
}

export function StyleIcon(props: IconProps) {
    return (
        <FilledIcon {...props}>
            <path d="m2.53 19.65 1.34.56v-9.03l-2.43 5.86c-.41 1.02.08 2.19 1.09 2.61zm19.5-3.7L17.07 3.98a2.013 2.013 0 0 0-1.81-1.23c-.26 0-.53.04-.79.15L7.1 5.95a1.999 1.999 0 0 0-1.08 2.6l4.96 11.97a1.998 1.998 0 0 0 2.6 1.08l7.36-3.05a1.994 1.994 0 0 0 1.09-2.6zM7.88 8.75c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm-2 11c0 1.1.9 2 2 2h1.45l-3.45-8.34v6.34z" />
        </FilledIcon>
    )
}

export function WaterDropIcon(props: IconProps) {
    return (
        <FilledIcon {...props}>
            <path d="M12 2c-5.33 4.55-8 8.48-8 11.8 0 4.98 3.8 8.2 8 8.2s8-3.22 8-8.2c0-3.32-2.67-7.25-8-11.8zm-4.17 12c.37 0 .67.26.74.62.41 2.22 2.28 2.98 3.64 2.87.43-.02.79.32.79.75 0 .4-.32.73-.72.75-2.13.13-4.62-1.09-5.19-4.12a.75.75 0 0 1 .74-.87z" />
        </FilledIcon>
    )
}
