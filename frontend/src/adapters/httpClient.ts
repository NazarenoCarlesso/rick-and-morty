export class HttpError extends Error {
    readonly status: number

    constructor(message: string, status: number) {
        super(message)
        this.name = 'HttpError'
        this.status = status
    }
}

export interface HttpClient {
    get<T>(path: string): Promise<T>
    post<T>(path: string, body?: unknown): Promise<T>
    put<T>(path: string, body: unknown): Promise<T>
    delete<T>(path: string): Promise<T>
}

export interface HttpClientOptions {
    credentials?: RequestCredentials
}

export function createHttpClient(baseUrl: string, clientOptions: HttpClientOptions = {}): HttpClient {
    const normalizedBaseUrl = (baseUrl || '').replace(/\/$/, '')

    async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
        const response = await fetch(`${normalizedBaseUrl}${path}`, {
            ...(clientOptions.credentials ? { credentials: clientOptions.credentials } : {}),
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        })

        if (response.status === 204) {
            return undefined as T
        }

        const contentType = response.headers.get('content-type') || ''
        const isJson = contentType.includes('application/json')
        const data: unknown = isJson ? await response.json() : await response.text()

        if (!response.ok) {
            const errorBody = typeof data === 'object' && data !== null ? (data as { error?: string }) : null
            const message = errorBody?.error || `Request failed with status ${response.status}`
            throw new HttpError(message, response.status)
        }

        return data as T
    }

    return {
        get: <T>(path: string) => request<T>(path, { method: 'GET' }),
        post: <T>(path: string, body?: unknown) =>
            request<T>(path, {
                method: 'POST',
                ...(body !== undefined ? { body: JSON.stringify(body) } : {})
            }),
        put: <T>(path: string, body: unknown) =>
            request<T>(path, { method: 'PUT', body: JSON.stringify(body) }),
        delete: <T>(path: string) => request<T>(path, { method: 'DELETE' })
    }
}
