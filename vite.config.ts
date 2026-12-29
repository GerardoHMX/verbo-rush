import { svelte } from '@sveltejs/vite-plugin-svelte'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  // Rutas relativas: sirve en cualquier subcarpeta, como la de GitHub Pages.
  base: './',
  plugins: [
    svelte(),
    VitePWA({
      // La actualización se aplica fuera de las partidas (ver App.svelte).
      registerType: 'prompt',
      includeAssets: ['icon.svg', 'apple-touch-icon.png', 'emoji/*.svg'],
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        // La presentación es independiente: ni se guarda ni la sustituye la app.
        globIgnores: ['conoce/**'],
        navigateFallbackDenylist: [/\/conoce(\/|$)/],
      },
      manifest: {
        name: 'Verbo Rush', short_name: 'Verbo Rush', lang: 'es',
        description: 'Aprende los verbos en inglés jugando partidas de un minuto.',
        display: 'standalone', start_url: './', scope: './', background_color: '#0B1413', theme_color: '#0B1413',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  test: { include: ['tests/**/*.test.ts'] },
})
