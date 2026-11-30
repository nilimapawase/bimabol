import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { execSync } from 'node:child_process'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

function gitShort() {
  try {
    return execSync('git rev-parse --short HEAD', { encoding: 'utf8' }).trim()
  } catch {
    return 'dev'
  }
}

const buildId = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? gitShort()
const buildTime = new Date().toISOString()

export default defineConfig({
  define: {
    __BIMABOL_BUILD_ID__: JSON.stringify(buildId),
    __BIMABOL_BUILD_TIME__: JSON.stringify(buildTime),
  },
  server: {
    port: 5173,
    strictPort: true,
    proxy: { '/api': 'http://127.0.0.1:8787' },
  },
  preview: {
    port: 5173,
    strictPort: false,
    allowedHosts: true,
    proxy: { '/api': 'http://127.0.0.1:8787' },
  },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/*.png'],
      manifest: {
        name: 'BimaBol (७२ तास)',
        short_name: 'BimaBol',
        description: 'Marathi voice PMFBY 72-hour reporting aid',
        theme_color: '#0f172a',
        background_color: '#0f172a',
        display: 'standalone',
        icons: [
          {
            src: '/icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2,webmanifest,json}'],
        skipWaiting: true,
        clientsClaim: true,
        cacheId: `bimabol-${buildId}`,
      },
    }),
  ],
})