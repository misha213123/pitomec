import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['favicon-brand.svg'],
      manifest: {
        name: 'SHMOT. — одежда Беларуси',
        short_name: 'SHMOT.',
        description: 'Социальная fashion-платформа Беларуси',
        lang: 'ru',
        start_url: '/',
        display: 'standalone',
        background_color: '#151513',
        theme_color: '#151513',
        icons: [
          {
            src: '/favicon-brand.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        navigateFallbackDenylist: [/^\/api\//, /^\/admin(?:\/|$)/],
        runtimeCaching: [],
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  server: {
    host: true,
    port: 5173,
  },
  preview: {
    host: true,
    port: 4173,
  },
  build: {
    rolldownOptions: {
      output: {
        manualChunks: (id) => id.includes('/@supabase/') ? 'supabase' : undefined,
      },
    },
  },
})
