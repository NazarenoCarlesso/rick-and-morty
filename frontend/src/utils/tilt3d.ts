import type { MouseEvent } from 'react'

export function applyTilt3D(event: MouseEvent<HTMLElement>, maxDeg = 14): void {
    const el = event.currentTarget
    const rect = el.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return

    const x = (event.clientX - rect.left) / rect.width
    const y = (event.clientY - rect.top) / rect.height
    const rotateX = ((0.5 - y) * maxDeg).toFixed(2)
    const rotateY = ((x - 0.5) * maxDeg).toFixed(2)

    el.style.setProperty('--rx', `${rotateX}deg`)
    el.style.setProperty('--ry', `${rotateY}deg`)
    el.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`)
    el.style.setProperty('--my', `${(y * 100).toFixed(1)}%`)
}

export function resetTilt3D(event: MouseEvent<HTMLElement>): void {
    const el = event.currentTarget
    el.style.setProperty('--rx', '0deg')
    el.style.setProperty('--ry', '0deg')
    el.style.setProperty('--mx', '50%')
    el.style.setProperty('--my', '50%')
}
