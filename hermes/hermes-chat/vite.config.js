import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'path';
export default defineConfig({
    plugins: [react(), tailwindcss()],
    define: {
        // Defines 'global' as 'globalThis' (which maps to window in browsers)
        global: 'globalThis',
    },
    resolve: {
        alias: {
            '@': resolve(__dirname, './src'),
        },
    },
    server: {
        port: 5173,
        proxy: {
            '/api': {
                target: 'http://localhost:8080',
                changeOrigin: true,
                rewrite: (path) => path.replace(/^\/api/, ''),
            },
        },
    },
    build: {
        rollupOptions: {
            output: {
                manualChunks(id) {
                    if (id.includes('react') ||
                        id.includes('react-dom') ||
                        id.includes('react-router-dom')) {
                        return 'react-vendor';
                    }
                    if (id.includes('framer-motion') ||
                        id.includes('gsap')) {
                        return 'animation-vendor';
                    }
                    if (id.includes('zustand')) {
                        return 'state-vendor';
                    }
                    if (id.includes('@stomp/stompjs') ||
                        id.includes('sockjs-client')) {
                        return 'stomp-vendor';
                    }
                },
            },
        },
    },
});
