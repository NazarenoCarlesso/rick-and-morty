export interface Synergy {
    id: string
    label: string
    bonus: number
    type: 'species' | 'origin'
    matchValue: string
    matchingCardIds: number[]
}

export interface DeckValidationResult {
    valid: boolean
    totalCost: number
    errors: string[]
}

export interface OpponentPreset {
    id: string
    name: string
    description: string
    cardIds: readonly number[]
}
