import dotenv from 'dotenv'

dotenv.config()

function parsePort(rawPort: string | undefined, fallback: number): number {
    if (!rawPort) return fallback
    const parsed = Number(rawPort)
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 65535) {
        throw new Error(`Invalid PORT environment variable: "${rawPort}"`)
    }
    return parsed
}

function parseUrl(rawUrl: string | undefined, fallback: string, name: string): string {
    const value = rawUrl || fallback
    try {
        return new URL(value).origin
    } catch {
        throw new Error(`Invalid ${name} environment variable: "${value}"`)
    }
}

function parseDatabaseUrl(rawUrl: string | undefined, fallback: string): string {
    const value = rawUrl || fallback
    try {
        const parsed = new URL(value)
        if (!parsed.protocol.startsWith('postgres')) {
            throw new Error('Must use postgresql:// protocol')
        }
        return value
    } catch {
        throw new Error(`Invalid DATABASE_URL environment variable: "${value}"`)
    }
}

export const env = Object.freeze({
    port: parsePort(process.env.PORT, 3000),
    rickAndMortyApiUrl: parseUrl(
        process.env.RICK_AND_MORTY_API_URL,
        'https://rickandmortyapi.com',
        'RICK_AND_MORTY_API_URL'
    ),
    corsOrigin: process.env.CORS_ORIGIN || '*',
    databaseUrl: parseDatabaseUrl(
        process.env.DATABASE_URL,
        'postgresql://rick:morty@localhost:5432/rick_and_morty'
    )
})
