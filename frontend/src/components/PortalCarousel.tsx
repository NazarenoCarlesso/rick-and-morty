import type { ReactNode } from 'react'
import ScrollContainer from 'react-indiana-drag-scroll'
import '@/styles/components/portal-carousel.css'
import Portal from './Portal'

export interface PortalCarouselProps {
    ariaLabel: string
    children: ReactNode
}

export default function PortalCarousel({ ariaLabel, children }: PortalCarouselProps) {
    return (
        <section className="portal-carousel-band" aria-label={ariaLabel}>
            <Portal position="left" />
            <Portal position="right" />
            <ScrollContainer className="deck-cards portal-carousel-track">
                {children}
            </ScrollContainer>
        </section>
    )
}
