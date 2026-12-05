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

function parseAuthSecret(rawSecret: string | undefined, isProduction: boolean): string {
    if (rawSecret && rawSecret.trim().length > 0) {
        return rawSecret.trim()
    }
    if (isProduction) {
        throw new Error('AUTH_SECRET environment variable is required in production')
    }
    return 'dev-portal-secret-change-in-production'
}

function parseCorsOrigins(rawOrigin: string | undefined): string[] {
    const raw = rawOrigin?.trim()
    if (!raw || raw === '*') {
        return ['http://localhost:5173']
    }
    return raw
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean)
}

const isProduction = process.env.NODE_ENV === 'production'

export const env = Object.freeze({
    port: parsePort(process.env.PORT, 3000),
    rickAndMortyApiUrl: parseUrl(
        process.env.RICK_AND_MORTY_API_URL,
        'https://rickandmortyapi.com',
        'RICK_AND_MORTY_API_URL'
    ),
    corsOrigins: parseCorsOrigins(process.env.CORS_ORIGIN),
    authSecret: parseAuthSecret(process.env.AUTH_SECRET, isProduction),
    isProduction,
    databaseUrl: parseDatabaseUrl(
        process.env.DATABASE_URL,
        'postgresql://rick:morty@localhost:5432/rick_and_morty'
    )
})
