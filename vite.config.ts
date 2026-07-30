import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { contentApiPlugin } from './vite-plugin-content-api'

export default defineConfig({
    plugins: [
        react(),
        tailwindcss(),
        contentApiPlugin(),
    ],
    server: {
        port: 3000,
    },
})
