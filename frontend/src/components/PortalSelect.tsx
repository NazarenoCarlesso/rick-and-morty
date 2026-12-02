import { useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import { AnimatePresence, m, useReducedMotion, type Transition } from 'motion/react'
import { cn } from '@/utils'
import '@/styles/components/portal-select.css'
import { KeyboardArrowDownIcon } from './Icons'

const MENU_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]
const MENU_INITIAL = { opacity: 0, y: -6, scale: 0.97 } as const
const MENU_ANIMATE = { opacity: 1, y: 0, scale: 1 } as const
const MENU_EXIT = { opacity: 0, y: -4, scale: 0.98 } as const
const MENU_EXIT_REDUCED = { opacity: 0 } as const

export interface PortalSelectOption {
    value: string
    label: string
}

export interface PortalSelectProps {
    label: string
    value: string
    options: PortalSelectOption[]
    onChange: (value: string) => void
    width?: number
}

export default function PortalSelect({
    label,
    value,
    options,
    onChange,
    width
}: PortalSelectProps) {
    const [open, setOpen] = useState(false)
    const rootRef = useRef<HTMLDivElement>(null)
    const listboxId = useId()
    const shouldReduceMotion = Boolean(useReducedMotion())

    const activeIndex = Math.max(
        0,
        options.findIndex((opt) => opt.value === value)
    )
    const activeOption = options[activeIndex] ?? options[0]

    useEffect(() => {
        if (!open) return

        const handleOutsideClick = (event: MouseEvent): void => {
            if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
                setOpen(false)
            }
        }

        const handleKeyDown = (event: KeyboardEvent): void => {
            if (event.key === 'Escape') {
                setOpen(false)
            }
        }

        document.addEventListener('mousedown', handleOutsideClick)
        window.addEventListener('keydown', handleKeyDown)
        return () => {
            document.removeEventListener('mousedown', handleOutsideClick)
            window.removeEventListener('keydown', handleKeyDown)
        }
    }, [open])

    const handleToggle = (): void => setOpen((prev) => !prev)

    const handleSelectOption = (optionValue: string): void => {
        onChange(optionValue)
        setOpen(false)
    }

    const handleTriggerKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>): void => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault()
            if (!open) {
                setOpen(true)
                return
            }
            const delta = event.key === 'ArrowDown' ? 1 : -1
            const nextIndex = (activeIndex + delta + options.length) % options.length
            onChange(options[nextIndex].value)
        } else if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            setOpen((prev) => !prev)
        }
    }

    const triggerClassName = cn('portal-select-trigger', open && 'portal-select-trigger-open')
    const chevronWrapClassName = cn(
        'portal-select-chevron-wrap',
        open && 'portal-select-chevron-open'
    )
    const menuTransition: Transition = {
        duration: shouldReduceMotion ? 0 : 0.15,
        ease: MENU_EASE
    }

    return (
        <div className="portal-select" ref={rootRef}>
            <span className="portal-select-label">{label}:</span>
            <div className="portal-select-control">
                <button
                    type="button"
                    className={triggerClassName}
                    style={width ? { width } : undefined}
                    aria-haspopup="listbox"
                    aria-expanded={open}
                    aria-controls={listboxId}
                    onClick={handleToggle}
                    onKeyDown={handleTriggerKeyDown}
                >
                    <span className="portal-select-value">{activeOption?.label ?? value}</span>
                    <span className={chevronWrapClassName} aria-hidden="true">
                        <KeyboardArrowDownIcon className="portal-select-chevron" />
                    </span>
                </button>

                <AnimatePresence>
                    {open && (
                        <m.ul
                            id={listboxId}
                            role="listbox"
                            aria-label={label}
                            className="portal-select-menu"
                            initial={shouldReduceMotion ? false : MENU_INITIAL}
                            animate={MENU_ANIMATE}
                            exit={shouldReduceMotion ? MENU_EXIT_REDUCED : MENU_EXIT}
                            transition={menuTransition}
                        >
                            {options.map((option) => {
                                const selected = option.value === value
                                return (
                                    <li
                                        key={option.value}
                                        role="option"
                                        aria-selected={selected}
                                        className={cn(
                                            'portal-select-option',
                                            selected && 'portal-select-option-active'
                                        )}
                                        onClick={() => handleSelectOption(option.value)}
                                    >
                                        {option.label}
                                    </li>
                                )
                            })}
                        </m.ul>
                    )}
                </AnimatePresence>
            </div>
        </div>
    )
}
