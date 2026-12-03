import { createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { env } from '../config/env.js'

const scryptAsync = promisify(scrypt)

export const SESSION_COOKIE_NAME = 'rm_session'
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7 // 7 days

const SCRYPT_KEY_LENGTH = 64

export async function hashPassword(password: string): Promise<string> {
    const salt = randomBytes(16).toString('hex')
    const derived = (await scryptAsync(password, salt, SCRYPT_KEY_LENGTH)) as Buffer
    return `${salt}:${derived.toString('hex')}`
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
    const [salt, keyHex] = storedHash.split(':')
    if (!salt || !keyHex) return false

    const expected = Buffer.from(keyHex, 'hex')
    const actual = (await scryptAsync(password, salt, SCRYPT_KEY_LENGTH)) as Buffer
    if (expected.length !== actual.length) return false
    return timingSafeEqual(expected, actual)
}

interface SessionPayload {
    sub: string
    exp: number
}

function sign(data: string): string {
    return createHmac('sha256', env.authSecret).update(data).digest('base64url')
}

export function createSessionToken(userId: string): string {
    const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url')
    const payload: SessionPayload = {
        sub: userId,
        exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS
    }
    const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url')
    const signature = sign(`${header}.${encodedPayload}`)
    return `${header}.${encodedPayload}.${signature}`
}

export function verifySessionToken(token: string): SessionPayload | null {
    const parts = token.split('.')
    if (parts.length !== 3) return null

    const [header, encodedPayload, signature] = parts
    const expectedSig = sign(`${header}.${encodedPayload}`)
    const sigBuf = Buffer.from(signature)
    const expectedBuf = Buffer.from(expectedSig)
    if (sigBuf.length !== expectedBuf.length || !timingSafeEqual(sigBuf, expectedBuf)) {
        return null
    }

    try {
        const payload = JSON.parse(
            Buffer.from(encodedPayload, 'base64url').toString('utf8')
        ) as Partial<SessionPayload>
        if (typeof payload.sub !== 'string' || typeof payload.exp !== 'number') {
            return null
        }
        if (payload.exp <= Math.floor(Date.now() / 1000)) {
            return null
        }
        return { sub: payload.sub, exp: payload.exp }
    } catch {
        return null
    }
}

export function parseCookieHeader(header: string | undefined): Record<string, string> {
    if (!header) return {}
    const cookies: Record<string, string> = {}
    for (const pair of header.split(';')) {
        const idx = pair.indexOf('=')
        if (idx === -1) continue
        const key = pair.slice(0, idx).trim()
        const value = pair.slice(idx + 1).trim()
        if (key) {
            cookies[key] = decodeURIComponent(value)
        }
    }
    return cookies
}
