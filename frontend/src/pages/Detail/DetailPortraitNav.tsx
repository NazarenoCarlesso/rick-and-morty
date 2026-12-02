import { Link } from 'react-router'
import { motion, useReducedMotion, type Transition } from 'motion/react'
import { ChevronLeftIcon, ChevronRightIcon } from '@/components'

const PORTRAIT_INITIAL = { opacity: 0, scale: 0.94 } as const
const PORTRAIT_ANIMATE = { opacity: 1, scale: 1 } as const

export interface DetailPortraitNavProps {
    characterId: number
    name: string
    image: string
    previousId: number
    nextId: number
}

export default function DetailPortraitNav({
    characterId,
    name,
    image,
    previousId,
    nextId
}: DetailPortraitNavProps) {
    const shouldReduceMotion = Boolean(useReducedMotion())
    const portraitTransition: Transition = {
        duration: shouldReduceMotion ? 0 : 0.22,
        ease: 'easeOut'
    }

    return (
        <div className="detail-portrait-nav">
            <Link
                className="detail-step detail-step-prev"
                to={`/detail/${previousId}`}
                aria-label="Previous character"
                title="Previous character (←)"
            >
                <ChevronLeftIcon size={24} />
            </Link>

            <div className="detail-portrait-frame">
                <span className="detail-portal-glow" />
                <span className="detail-portal-outer" />
                <span className="detail-portal-core">
                    <motion.img
                        key={characterId}
                        src={image}
                        alt={`${name} portrait`}
                        initial={shouldReduceMotion ? false : PORTRAIT_INITIAL}
                        animate={PORTRAIT_ANIMATE}
                        transition={portraitTransition}
                    />
                </span>
                <span className="detail-portal-rim" />
            </div>

            <Link
                className="detail-step detail-step-next"
                to={`/detail/${nextId}`}
                aria-label="Next character"
                title="Next character (→)"
            >
                <ChevronRightIcon size={24} />
            </Link>
        </div>
    )
}
