import { readFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'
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
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./src', import.meta.url))
        }
    },
    plugins: [react()],
    build: {
        rollupOptions: {
            output: {
                manualChunks(id) {
                    if (!id.includes('node_modules')) return
                    if (
                        id.includes('/react/') ||
                        id.includes('/react-dom/') ||
                        id.includes('/react-router/') ||
                        id.includes('/scheduler/') ||
                        id.includes('\\react\\') ||
                        id.includes('\\react-dom\\') ||
                        id.includes('\\react-router\\') ||
                        id.includes('\\scheduler\\')
                    ) {
                        return 'vendor-react'
                    }
                    if (
                        id.includes('/@reduxjs/') ||
                        id.includes('/react-redux/') ||
                        id.includes('/redux/') ||
                        id.includes('/immer/') ||
                        id.includes('\\@reduxjs\\') ||
                        id.includes('\\react-redux\\') ||
                        id.includes('\\redux\\') ||
                        id.includes('\\immer\\')
                    ) {
                        return 'vendor-redux'
                    }
                    if (
                        id.includes('/motion') ||
                        id.includes('/framer-motion') ||
                        id.includes('\\motion') ||
                        id.includes('\\framer-motion')
                    ) {
                        return 'vendor-motion'
                    }
                    if (
                        id.includes('/firebase/') ||
                        id.includes('/@firebase/') ||
                        id.includes('\\firebase\\') ||
                        id.includes('\\@firebase\\')
                    ) {
                        return 'vendor-firebase'
                    }
                }
            }
        }
    },
    test: {
        environment: 'jsdom',
        setupFiles: ['src/test/setup.ts'],
        coverage: {
            provider: 'v8',
            include: ['src/**/*.{ts,tsx}'],
            exclude: ['src/**/*.test.{ts,tsx}']
        }
    }
})
