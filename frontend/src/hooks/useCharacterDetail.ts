import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { MAX_CHARACTER_ID, type CharacterDetail } from '@rick-and-morty/shared'
import { charactersAdapter } from '@/adapters'

const FORM_INPUT_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT'])

export interface CharacterDetailState {
    character: CharacterDetail | null
    error: string
    previousId: number
    nextId: number
}

export function useCharacterDetail(id: string | undefined): CharacterDetailState {
    const navigate = useNavigate()
    const [character, setCharacter] = useState<CharacterDetail | null>(null)
    const [error, setError] = useState('')

    const characterId = Number(id)
    const previousId = characterId <= 1 ? MAX_CHARACTER_ID : characterId - 1
    const nextId = characterId >= MAX_CHARACTER_ID ? 1 : characterId + 1

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent): void => {
            const target = event.target as HTMLElement | null
            if (target && FORM_INPUT_TAGS.has(target.tagName)) return

            if (event.key === 'ArrowLeft') {
                navigate(`/detail/${previousId}`)
            } else if (event.key === 'ArrowRight') {
                navigate(`/detail/${nextId}`)
            }
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [navigate, previousId, nextId])

    useEffect(() => {
        if (!id) return
        let cancelled = false
        setError('')

        charactersAdapter
            .getDetail(id)
            .then((data) => {
                if (!cancelled) setCharacter(data)
            })
            .catch((fetchError: unknown) => {
                if (!cancelled) {
                    setError(
                        fetchError instanceof Error
                            ? fetchError.message
                            : 'Unable to load character details.'
                    )
                }
            })

        return () => {
            cancelled = true
        }
    }, [id])

    return { character, error, previousId, nextId }
}
