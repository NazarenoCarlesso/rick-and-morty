import { randomUUID } from 'node:crypto'
import { createInitialProfile, type AuthUser } from '@rick-and-morty/shared'
import { progressionRepository } from '../repositories/progression.repository.js'
import { usersRepository, type UserRecord } from '../repositories/users.repository.js'
import { hashPassword, verifyPassword } from '../utils/authCrypto.js'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+\.[^\s@]+$/
const MAX_EMAIL_LENGTH = 254
const MIN_PASSWORD_LENGTH = 6
const MIN_DISPLAY_NAME_LENGTH = 2

export class AuthServiceError extends Error {
    readonly status: number

    constructor(message: string, status: number) {
        super(message)
        this.name = 'AuthServiceError'
        this.status = status
    }
}

function toAuthUser(record: UserRecord): AuthUser {
    return {
        id: record.id,
        email: record.email,
        displayName: record.displayName,
        avatarUrl: record.avatarUrl
    }
}

export async function registerUser(input: {
    email: unknown
    password: unknown
    displayName: unknown
}): Promise<AuthUser> {
    const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : ''
    const password = typeof input.password === 'string' ? input.password : ''
    const displayName = typeof input.displayName === 'string' ? input.displayName.trim() : ''

    if (email.length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.test(email)) {
        throw new AuthServiceError('Invalid email address', 400)
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
        throw new AuthServiceError(
            `Password must be at least ${MIN_PASSWORD_LENGTH} characters`,
            400
        )
    }
    if (displayName.length < MIN_DISPLAY_NAME_LENGTH) {
        throw new AuthServiceError(
            `Display name must be at least ${MIN_DISPLAY_NAME_LENGTH} characters`,
            400
        )
    }

    const existing = await usersRepository.findByEmail(email)
    if (existing) {
        throw new AuthServiceError('Email is already registered', 409)
    }

    const user = await usersRepository.create({
        id: randomUUID(),
        email,
        displayName,
        avatarUrl: null,
        passwordHash: await hashPassword(password)
    })

    await progressionRepository.save(createInitialProfile(), user.id)
    return toAuthUser(user)
}

export async function loginUser(input: {
    email: unknown
    password: unknown
}): Promise<AuthUser> {
    const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : ''
    const password = typeof input.password === 'string' ? input.password : ''

    if (!email || !password) {
        throw new AuthServiceError('Email and password are required', 400)
    }

    const user = await usersRepository.findByEmail(email)
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
        throw new AuthServiceError('Invalid email or password', 401)
    }

    return toAuthUser(user)
}

export async function getAuthenticatedUser(userId: string): Promise<AuthUser | null> {
    const user = await usersRepository.findById(userId)
    return user ? toAuthUser(user) : null
}
