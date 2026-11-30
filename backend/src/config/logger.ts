import type { NextFunction, Request, Response } from 'express'

const isTest = process.env.NODE_ENV === 'test' || process.argv.includes('--test')

const ANSI = {
    reset: '\x1b[0m',
    dim: '\x1b[2m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    cyan: '\x1b[36m',
    red: '\x1b[31m',
    white: '\x1b[37m'
} as const

function timestamp(): string {
    return `${ANSI.dim}${new Date().toTimeString().slice(0, 8)}${ANSI.reset}`
}

function colorMethod(method: string): string {
    const padded = method.padEnd(6, ' ')
    switch (method) {
        case 'GET':
            return `${ANSI.green}${padded}${ANSI.reset}`
        case 'POST':
            return `${ANSI.yellow}${padded}${ANSI.reset}`
        case 'PUT':
        case 'PATCH':
            return `${ANSI.cyan}${padded}${ANSI.reset}`
        case 'DELETE':
            return `${ANSI.red}${padded}${ANSI.reset}`
        default:
            return `${ANSI.white}${padded}${ANSI.reset}`
    }
}

function colorStatus(status: number): string {
    if (status >= 500) return `${ANSI.red}${status}${ANSI.reset}`
    if (status >= 400) return `${ANSI.yellow}${status}${ANSI.reset}`
    if (status >= 300) return `${ANSI.cyan}${status}${ANSI.reset}`
    return `${ANSI.green}${status}${ANSI.reset}`
}

export const logger = {
    info(message: string): void {
        if (isTest) return
        process.stdout.write(`${timestamp()} ${ANSI.cyan}INFO${ANSI.reset}   ${message}\n`)
    },

    error(message: string, err?: unknown): void {
        if (isTest) return
        process.stderr.write(`${timestamp()} ${ANSI.red}ERROR${ANSI.reset}  ${message}\n`)
        if (err) console.error(err)
    }
}

export function httpLogger(req: Request, res: Response, next: NextFunction): void {
    if (isTest) {
        next()
        return
    }

    const start = performance.now()
    res.on('finish', () => {
        const ms = Math.round(performance.now() - start)
        process.stdout.write(
            `${timestamp()} ${colorMethod(req.method)} ${req.originalUrl} ${colorStatus(res.statusCode)} ${ANSI.dim}${ms}ms${ANSI.reset}\n`
        )
    })

    next()
}
