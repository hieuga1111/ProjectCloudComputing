import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [react()],
    server: {
        proxy: {
            '/health': {
                target: 'http://localhost:3000',
                changeOrigin: true
            },
            '/order': {
                target: 'http://localhost:3000',
                changeOrigin: true
            },
            '/metrics': {
                target: 'http://localhost:3000',
                changeOrigin: true
            }
        }
    }
})
