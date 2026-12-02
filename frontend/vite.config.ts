import { readFileSync } from 'node:fs'
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as {
    version: string
}

export default defineConfig({
    base: process.env.VITE_BASE_PATH || '/',
    define: {
        __APP_VERSION__: JSON.stringify(pkg.version)
    },
    plugins: [react()],
    test: {
        environment: 'jsdom',
        coverage: {
            provider: 'v8',
            include: ['src/**/*.{ts,tsx}'],
            exclude: ['src/**/*.test.{ts,tsx}']
        }
    }
})
