import { useState } from 'react'
import { motion, useReducedMotion, type Transition } from 'motion/react'
import { adapters } from '@/adapters'
import { cn } from '@/utils'
import AboutHudCard from './AboutHudCard'
import { ENGINEERING_HIGHLIGHTS, TECH_STACK } from './aboutData'

const INSPECTOR_INITIAL = { opacity: 0 } as const
const INSPECTOR_ANIMATE = { opacity: 1 } as const

export default function ArchitecturePanel() {
    const shouldReduceMotion = useReducedMotion()
    const [activeTech, setActiveTech] = useState(TECH_STACK[0])

    const modeLabel = adapters.mode === 'api' ? 'Fullstack API Mode' : 'Static Demo Mode'
    const inspectorInitial = shouldReduceMotion ? false : INSPECTOR_INITIAL
    const inspectorTransition: Transition = { duration: shouldReduceMotion ? 0 : 0.16 }

    const modePill = (
        <span className="about-mode-pill">
            <span className="about-mode-dot" aria-hidden="true" />
            {modeLabel}
        </span>
    )

    return (
        <AboutHudCard
            indexLabel="04 / ENGINEERING"
            title="Architecture & Stack"
            variant="panel"
            headerRight={modePill}
        >
            <div className="about-stack-pills">
                {TECH_STACK.map((tech) => {
                    const isActive = activeTech.name === tech.name
                    const selectTech = () => setActiveTech(tech)
                    return (
                        <span
                            key={tech.name}
                            tabIndex={0}
                            className={cn(
                                'about-stack-pill',
                                isActive && 'about-stack-pill-active'
                            )}
                            onMouseEnter={selectTech}
                            onFocus={selectTech}
                            onClick={selectTech}
                        >
                            {tech.name}
                        </span>
                    )
                })}
            </div>

            <div className="about-tech-inspector" aria-live="polite">
                <motion.div
                    key={activeTech.name}
                    initial={inspectorInitial}
                    animate={INSPECTOR_ANIMATE}
                    transition={inspectorTransition}
                >
                    <strong>{activeTech.name}:</strong> {activeTech.role}
                </motion.div>
            </div>

            <ul className="about-highlights">
                {ENGINEERING_HIGHLIGHTS.map((item) => (
                    <li key={item.label}>
                        <strong>{item.label}</strong> {item.detail}
                    </li>
                ))}
            </ul>
        </AboutHudCard>
    )
}
