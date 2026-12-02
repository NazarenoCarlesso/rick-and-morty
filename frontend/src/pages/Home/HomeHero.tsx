import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { MAX_CHARACTER_ID } from '@rick-and-morty/shared'
import { charactersAdapter } from '@/adapters'
import { CrossedSwordsIcon, SearchIcon } from '@/components'

export default function HomeHero() {
    const [characterId, setCharacterId] = useState('')
    const navigate = useNavigate()

    const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
        setCharacterId(event.target.value)
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
        event.preventDefault()
        if (!characterId) return

        try {
            await charactersAdapter.getById(characterId)
            navigate(`/detail/${characterId}`)
        } catch {
            // Invalid or unreachable character ID — stay on Home
        }
    }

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
                    <form className="home-search home-search-compact" onSubmit={handleSubmit}>
                        <label className="sr-only" htmlFor="character-search">
                            Inspect character by ID
                        </label>
                        <SearchIcon className="home-search-icon" />
                        <input
                            id="character-search"
                            type="number"
                            min="1"
                            max={MAX_CHARACTER_ID}
                            inputMode="numeric"
                            placeholder="Inspect ID (1–826)..."
                            value={characterId}
                            onChange={handleChange}
                        />
                        <button className="btn home-search-button" type="submit">
                            Inspect
                        </button>
                    </form>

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
