const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const MAX_EMAIL_LENGTH = 100
export const MIN_PASSWORD_LENGTH = 6
export const MAX_PASSWORD_LENGTH = 128
export const MIN_DISPLAY_NAME_LENGTH = 2
export const MAX_DISPLAY_NAME_LENGTH = 24

export interface Credentials {
    username: string
    password: string
}

export interface ValidationErrors {
    username: string[]
    password: string[]
}

export interface ValidationMessages {
    emailRequired: string
    emailInvalid: string
    minChars: (min: number) => string
    maxChars: (max: number) => string
}

const DEFAULT_MESSAGES: ValidationMessages = {
    emailRequired: 'Email is required',
    emailInvalid: 'Must be a valid email',
    minChars: (min) => `Must be at least ${min} characters`,
    maxChars: (max) => `Must be ${max} characters or shorter`
}

export default function validate(
    { username, password }: Credentials,
    messages: ValidationMessages = DEFAULT_MESSAGES
): ValidationErrors {
    const errors: ValidationErrors = { username: [], password: [] }
    const trimmedEmail = username.trim()

    if (!trimmedEmail) {
        errors.username.push(messages.emailRequired)
    } else if (trimmedEmail.length > MAX_EMAIL_LENGTH) {
        errors.username.push(messages.maxChars(MAX_EMAIL_LENGTH))
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
        errors.username.push(messages.emailInvalid)
    }

    if (password.length < MIN_PASSWORD_LENGTH) {
        errors.password.push(messages.minChars(MIN_PASSWORD_LENGTH))
    } else if (password.length > MAX_PASSWORD_LENGTH) {
        errors.password.push(messages.maxChars(MAX_PASSWORD_LENGTH))
    }

    return errors
}

export function formatAuthError(error: unknown, fallback = 'Authentication failed'): string {
    const raw = error instanceof Error ? error.message : typeof error === 'string' ? error : ''
    if (!raw) return fallback

    if (/auth\/invalid-credential|auth\/wrong-password|auth\/user-not-found/i.test(raw)) {
        return 'Invalid email or password'
    }
    if (/auth\/email-already-in-use/i.test(raw)) {
        return 'Email is already registered'
    }
    if (/auth\/weak-password/i.test(raw)) {
        return `Password must be at least ${MIN_PASSWORD_LENGTH} characters`
    }
    if (/auth\/invalid-email/i.test(raw)) {
        return 'Please enter a valid email address'
    }
    if (/auth\/popup-closed-by-user|auth\/cancelled-popup-request/i.test(raw)) {
        return 'Google sign-in was cancelled'
    }
    if (/auth\/too-many-requests/i.test(raw)) {
        return 'Too many attempts. Please try again later'
    }

    return raw
}
