const regexEmail = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,4}$/i
const regexNumber = /\d/

export interface Credentials {
    username: string
    password: string
}

export interface ValidationErrors {
    username: string[]
    password: string[]
}

export default function validate({ username, password }: Credentials): ValidationErrors {
    const errors: ValidationErrors = { username: [], password: [] }

    if (!username) errors.username.push('An email is required')
    if (username.length > 35) errors.username.push('Must be 35 characters or shorter')
    if (!regexEmail.test(username)) errors.username.push('Must be a valid email')

    if (password.length < 6) errors.password.push('Must be 6 characters or longer')
    if (password.length > 10) errors.password.push('Must be 10 characters or shorter')
    if (!regexNumber.test(password)) errors.password.push('Must contain a number')

    return errors
}
