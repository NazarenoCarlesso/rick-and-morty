import { useCallback, useEffect, useState } from 'react'
import {
    DEFAULT_SEARCH_LIMIT,
    parseCharacterSearchQuery,
    type Character
} from '@rick-and-morty/shared'
import { charactersAdapter } from '@/adapters'

export interface UseCharacterSearchOptions {
    debounceMs?: number
    limit?: number
}

export interface CharacterSearchState {
    query: string
    setQuery: (value: string) => void
    results: Character[]
    loading: boolean
    error: string | null
    isOpen: boolean
    setIsOpen: (open: boolean) => void
    activeIndex: number
    setActiveIndex: (index: number | ((prev: number) => number)) => void
    isQueryValid: boolean
    clear: () => void
}

export function useCharacterSearch(
    options: UseCharacterSearchOptions = {}
): CharacterSearchState {
    const { debounceMs = 260, limit = DEFAULT_SEARCH_LIMIT } = options

    const [query, setQueryState] = useState('')
    const [results, setResults] = useState<Character[]>([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [isOpen, setIsOpen] = useState(false)
    const [activeIndex, setActiveIndex] = useState(-1)

    const parsed = parseCharacterSearchQuery(query)
    const isQueryValid = parsed.kind !== 'empty'

    const setQuery = useCallback((value: string) => {
        setQueryState(value)
        setActiveIndex(-1)
        if (value.trim().length > 0) {
            setIsOpen(true)
        } else {
            setIsOpen(false)
        }
    }, [])

    const clear = useCallback(() => {
        setQueryState('')
        setResults([])
        setLoading(false)
        setError(null)
        setIsOpen(false)
        setActiveIndex(-1)
    }, [])

    useEffect(() => {
        if (!isQueryValid) {
            setResults([])
            setLoading(false)
            setError(null)
            return
        }

        let cancelled = false
        setLoading(true)
        setError(null)

        const timerId = window.setTimeout(async () => {
            try {
                const items = await charactersAdapter.search(query, limit)
                if (cancelled) return
                setResults(items)
                setActiveIndex(items.length > 0 ? 0 : -1)
            } catch {
                if (cancelled) return
                setResults([])
                setError('Could not load search results')
            } finally {
                if (!cancelled) {
                    setLoading(false)
                }
            }
        }, debounceMs)

        return () => {
            cancelled = true
            window.clearTimeout(timerId)
        }
    }, [debounceMs, isQueryValid, limit, query])

    return {
        query,
        setQuery,
        results,
        loading,
        error,
        isOpen,
        setIsOpen,
        activeIndex,
        setActiveIndex,
        isQueryValid,
        clear
    }
}
