import { useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown'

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
    const shouldReduceMotion = useReducedMotion()

    const activeIndex = Math.max(0, options.findIndex((opt) => opt.value === value))
    const activeOption = options[activeIndex] ?? options[0]

    useEffect(() => {
        if (!open) return

        const handleOutsideClick = (event: MouseEvent) => {
            if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
                setOpen(false)
            }
        }

        const handleKeyDown = (event: KeyboardEvent) => {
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

    const handleTriggerKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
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

    return (
        <div className="portal-select" ref={rootRef}>
            <span className="portal-select-label">{label}:</span>
            <div className="portal-select-control">
                <button
                    type="button"
                    className={`portal-select-trigger${open ? ' portal-select-trigger-open' : ''}`}
                    style={width ? { width } : undefined}
                    aria-haspopup="listbox"
                    aria-expanded={open}
                    aria-controls={listboxId}
                    onClick={() => setOpen((prev) => !prev)}
                    onKeyDown={handleTriggerKeyDown}
                >
                    <span className="portal-select-value">{activeOption?.label ?? value}</span>
                    <span
                        className={`portal-select-chevron-wrap${
                            open ? ' portal-select-chevron-open' : ''
                        }`}
                        aria-hidden="true"
                    >
                        <KeyboardArrowDownIcon className="portal-select-chevron" />
                    </span>
                </button>

                <AnimatePresence>
                    {open && (
                        <motion.ul
                            id={listboxId}
                            role="listbox"
                            aria-label={label}
                            className="portal-select-menu"
                            initial={shouldReduceMotion ? false : { opacity: 0, y: -6, scale: 0.97 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.98 }}
                            transition={{
                                duration: shouldReduceMotion ? 0 : 0.15,
                                ease: [0.22, 1, 0.36, 1]
                            }}
                        >
                            {options.map((option) => {
                                const selected = option.value === value
                                return (
                                    <li
                                        key={option.value}
                                        role="option"
                                        aria-selected={selected}
                                        className={`portal-select-option${
                                            selected ? ' portal-select-option-active' : ''
                                        }`}
                                        onClick={() => {
                                            onChange(option.value)
                                            setOpen(false)
                                        }}
                                    >
                                        {option.label}
                                    </li>
                                )
                            })}
                        </motion.ul>
                    )}
                </AnimatePresence>
            </div>
        </div>
    )
}
