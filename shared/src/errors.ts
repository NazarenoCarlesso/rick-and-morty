export type DomainErrorCode =
    | 'INVALID_CHARACTER'
    | 'INVALID_FAVORITE'
    | 'INVALID_DECK'
    | 'DECK_OWNERSHIP_ERROR'
    | 'MATCH_FINISHED'
    | 'CARD_ALREADY_PLAYED'
    | 'CARD_NOT_IN_DECK'
    | 'INSUFFICIENT_PORTAL_FLUID'

export class DomainError extends Error {
    public readonly code: DomainErrorCode

    constructor(code: DomainErrorCode, message: string) {
        super(message)
        this.name = 'DomainError'
        this.code = code
    }
}

export function isDomainError(error: unknown): error is DomainError {
    return error instanceof DomainError
}
