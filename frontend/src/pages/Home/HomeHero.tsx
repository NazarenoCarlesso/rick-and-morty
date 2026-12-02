import {
    useEffect,
    useRef,
    type ChangeEvent,
    type FormEvent,
    type KeyboardEvent
} from 'react'
import { Link, useNavigate } from 'react-router'
import { parseCharacterSearchQuery, type Character } from '@rick-and-morty/shared'
import { charactersAdapter } from '@/adapters'
import { CloseIcon, CrossedSwordsIcon, SearchIcon } from '@/components'
import { useCharacterSearch } from '@/hooks'
import { cn } from '@/utils'

export default function HomeHero() {
    const navigate = useNavigate()
    const searchBoxRef = useRef<HTMLDivElement>(null)
    const inputRef = useRef<HTMLInputElement>(null)
    const {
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
    } = useCharacterSearch()

    const showDropdown = isOpen && isQueryValid

    useEffect(() => {
        if (!isOpen) return
        const handlePointerDown = (event: MouseEvent): void => {
            if (searchBoxRef.current && !searchBoxRef.current.contains(event.target as Node)) {
                setIsOpen(false)
            }
        }
        document.addEventListener('mousedown', handlePointerDown)
        return () => document.removeEventListener('mousedown', handlePointerDown)
    }, [isOpen, setIsOpen])

    const selectCharacter = (character: Character): void => {
        clear()
        navigate(`/detail/${character.id}`)
    }

    const handleClear = (): void => {
        clear()
        inputRef.current?.focus()
    }

    const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
        setQuery(event.target.value)
    }

    const handleFocus = (): void => {
        if (isQueryValid) {
            setIsOpen(true)
        }
    }

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
        if (!showDropdown) return

        if (event.key === 'Escape') {
            event.preventDefault()
            setIsOpen(false)
            return
        }

        if (results.length === 0) return

        if (event.key === 'ArrowDown') {
            event.preventDefault()
            setActiveIndex((prev) => (prev + 1) % results.length)
        } else if (event.key === 'ArrowUp') {
            event.preventDefault()
            setActiveIndex((prev) => (prev <= 0 ? results.length - 1 : prev - 1))
        } else if (event.key === 'Enter' && activeIndex >= 0 && results[activeIndex]) {
            event.preventDefault()
            selectCharacter(results[activeIndex])
        }
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
        event.preventDefault()
        const parsed = parseCharacterSearchQuery(query)
        if (parsed.kind === 'empty') return

        if (activeIndex >= 0 && results[activeIndex]) {
            selectCharacter(results[activeIndex])
            return
        }

        if (results.length > 0) {
            selectCharacter(results[0])
            return
        }

        if (parsed.kind === 'id') {
            try {
                await charactersAdapter.getById(parsed.id)
                clear()
                navigate(`/detail/${parsed.id}`)
            } catch {
                // Invalid or unreachable character ID — stay on Home
            }
            return
        }

        try {
            const matches = await charactersAdapter.search(parsed.name, 1)
            if (matches.length > 0) {
                selectCharacter(matches[0])
            }
        } catch {
            // Unreachable search endpoint — stay on Home
        }
    }

    const activeDescendantId =
        showDropdown && activeIndex >= 0 && results[activeIndex]
            ? `character-option-${results[activeIndex].id}`
            : undefined

    return (
        <section className="home-hero glass">
            <div className="home-hero-art" aria-hidden="true">
                <span className="home-orbit home-orbit-one" />
                <span className="home-orbit home-orbit-two" />
                <span className="home-star home-star-one" />
                <span className="home-star home-star-two" />
                <span className="home-star home-star-three" />
                <span className="home-star home-star-four" />
            </div>

            <div className="home-hero-copy home-hero-copy-battler">
                <p className="home-eyebrow home-eyebrow-live">
                    <span className="home-eyebrow-dot" aria-hidden="true" />
                    The multiverse, indexed &amp; weaponized
                </p>
                <h1>
                    Find every <span className="wm">Rick</span>,
                    <br />
                    every <span className="wm">Morty</span>.
                </h1>
                <p className="home-subtitle">
                    Collect iconic variants, activate species &amp; origin synergies, and duel
                    across shifting dimensions for Portal Fluid stakes.
                </p>

                <div className="home-hero-controls">
                    <div className="home-search-wrapper" ref={searchBoxRef}>
                        <form className="home-search home-search-compact" onSubmit={handleSubmit}>
                            <label className="sr-only" htmlFor="character-search">
                                Search character by name or ID
                            </label>
                            <SearchIcon className="home-search-icon" />
                            <input
                                ref={inputRef}
                                id="character-search"
                                type="search"
                                role="combobox"
                                aria-autocomplete="list"
                                aria-expanded={showDropdown}
                                aria-controls="character-search-listbox"
                                aria-activedescendant={activeDescendantId}
                                autoComplete="off"
                                placeholder="Search name or ID..."
                                value={query}
                                onChange={handleChange}
                                onFocus={handleFocus}
                                onKeyDown={handleKeyDown}
                            />
                            {query.length > 0 ? (
                                <button
                                    type="button"
                                    className="home-search-clear"
                                    aria-label="Clear search"
                                    onClick={handleClear}
                                >
                                    <CloseIcon size={14} />
                                </button>
                            ) : null}
                            <button className="btn home-search-button" type="submit">
                                Inspect
                            </button>
                        </form>

                        {showDropdown ? (
                            <div
                                id="character-search-listbox"
                                role="listbox"
                                aria-label="Character search results"
                                className="home-search-dropdown"
                            >
                                <div className="home-search-dropdown-inner">
                                    {loading ? (
                                        <p className="home-search-status">Searching multiverse...</p>
                                    ) : error ? (
                                        <p className="home-search-status home-search-status-error">
                                            {error}
                                        </p>
                                    ) : results.length === 0 ? (
                                        <p className="home-search-status">
                                            No characters found for &ldquo;{query.trim()}&rdquo;
                                        </p>
                                    ) : (
                                        results.map((character, index) => (
                                            <button
                                                key={character.id}
                                                id={`character-option-${character.id}`}
                                                type="button"
                                                role="option"
                                                aria-selected={index === activeIndex}
                                                className={cn(
                                                    'home-search-option',
                                                    index === activeIndex && 'is-active'
                                                )}
                                                onMouseEnter={() => setActiveIndex(index)}
                                                onClick={() => selectCharacter(character)}
                                            >
                                                <img
                                                    src={character.image}
                                                    alt=""
                                                    className="home-search-avatar"
                                                    loading="lazy"
                                                />
                                                <span className="home-search-meta">
                                                    <span className="home-search-name">
                                                        {character.name}
                                                    </span>
                                                    <span className="home-search-sub">
                                                        #{character.id} · {character.species} ·{' '}
                                                        {character.status}
                                                    </span>
                                                </span>
                                            </button>
                                        ))
                                    )}
                                </div>
                            </div>
                        ) : null}
                    </div>

                    <Link className="btn home-hero-cta" to="/battle">
                        <CrossedSwordsIcon size={15} />
                        Play Battle
                    </Link>
                    <Link className="btn g home-hero-cta" to="/deck">
                        Deck
                    </Link>
                </div>
            </div>
        </section>
    )
}
