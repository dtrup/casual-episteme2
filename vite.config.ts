import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { contentApiPlugin } from './vite-plugin-content-api';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '');
    return {
        plugins: [
            react(),
            tailwindcss(),
            contentApiPlugin({
                geminiApiKey: env.GEMINI_API_KEY,
                geminiModel: env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
            }),
        ],
        server: { port: 3000 },
    };
});
