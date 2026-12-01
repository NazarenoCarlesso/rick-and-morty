import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import FlashOnIcon from '@mui/icons-material/FlashOn'
import SearchIcon from '@mui/icons-material/Search'
import { MAX_CHARACTER_ID } from '@rick-and-morty/shared'

export interface SearchProps {
    onSearch: (character: number | string) => Promise<boolean>
}

export default function Search({ onSearch }: SearchProps) {
    const [characterId, setCharacterId] = useState('')
    const navigate = useNavigate()

    const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
        event.preventDefault()
        if (!characterId) return

        const added = await onSearch(characterId)
        if (added) navigate(`/detail/${characterId}`)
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
            <div className="home-hero-copy">
                <p className="home-eyebrow">The multiverse, indexed &amp; weaponized</p>
                <h1>
                    Find every <span className="wm">Rick</span>,
                    <br />
                    every <span className="wm">Morty</span>.
                </h1>
                <p className="home-subtitle">
                    Collect iconic variants, activate species &amp; origin synergies, and duel across shifting dimensions for Portal Fluid stakes.
                </p>

                <form className="home-search" onSubmit={handleSubmit}>
                    <label className="sr-only" htmlFor="character-search">Inspect character by ID</label>
                    <SearchIcon className="home-search-icon" aria-hidden="true" />
                    <input
                        id="character-search"
                        type="number"
                        min="1"
                        max={MAX_CHARACTER_ID}
                        inputMode="numeric"
                        placeholder="Inspect character ID (1–826)..."
                        value={characterId}
                        onChange={(event) => setCharacterId(event.target.value)}
                    />
                    <button className="btn home-search-button" type="submit">
                        Inspect
                    </button>
                </form>

                <div className="home-hero-actions">
                    <Link className="btn" to="/battle">
                        <FlashOnIcon fontSize="small" style={{ verticalAlign: 'middle', marginRight: 4 }} />
                        Play Battle
                    </Link>
                    <Link className="btn g" to="/deck">
                        Deck Architect
                    </Link>
                </div>
            </div>
        </section>
    )
}
