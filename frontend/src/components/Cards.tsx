import ScrollContainer from 'react-indiana-drag-scroll'
import type { Favorite } from '@rick-and-morty/shared'
import Card from './Card'

export interface CardsProps {
    characters: Favorite[]
    close?: (id: number) => void
}

export default function Cards({ characters, close }: CardsProps) {
    return (
        <ScrollContainer className="deck-cards">
            {characters.map((c, index) => (
                <Card
                    key={c.id}
                    id={c.id}
                    name={c.name}
                    species={c.species}
                    gender={c.gender}
                    image={c.image}
                    status={c.status}
                    position={index + 1}
                    total={characters.length}
                    onClose={close}
                />
            ))}
        </ScrollContainer>
    )
}
