import { useState } from 'react'
import { m, useReducedMotion, type Transition } from 'motion/react'
import { adapters } from '@/adapters'
import { useTranslation } from '@/i18n'
import { cn } from '@/utils'
import AboutHudCard from './AboutHudCard'
import { TECH_STACK } from './aboutData'

const INSPECTOR_INITIAL = { opacity: 0 } as const
const INSPECTOR_ANIMATE = { opacity: 1 } as const

export default function ArchitecturePanel() {
    const { t } = useTranslation()
    const shouldReduceMotion = useReducedMotion()
    const [activeTech, setActiveTech] = useState(TECH_STACK[0])

    const modeLabel = adapters.mode === 'api' ? t.about.modeApi : t.about.modeStatic
    const activeRole =
        t.about.techRoles[activeTech.name as keyof typeof t.about.techRoles] ?? activeTech.role
    const highlights = [
        { label: t.about.highlight1Label, detail: t.about.highlight1Detail },
        { label: t.about.highlight2Label, detail: t.about.highlight2Detail },
        { label: t.about.highlight3Label, detail: t.about.highlight3Detail }
    ]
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
            indexLabel={t.about.engIndex}
            title={t.about.engTitle}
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
                <m.div
                    key={activeTech.name}
                    initial={inspectorInitial}
                    animate={INSPECTOR_ANIMATE}
                    transition={inspectorTransition}
                >
                    <strong>{activeTech.name}:</strong> {activeRole}
                </m.div>
            </div>

            <ul className="about-highlights">
                {highlights.map((item) => (
                    <li key={item.label}>
                        <strong>{item.label}</strong> {item.detail}
                    </li>
                ))}
            </ul>
        </AboutHudCard>
    )
}
