import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'

export default defineConfig({
  plugins: [react()],
  appType: 'spa',
  configureServer(server) {
    server.middlewares.use((request, _response, next) => {
      if (request.url === '/' || request.url === '/index.html') request.url = '/site-app.html'
      next()
    })
    addAdminHistoryFallback(server)
  },
  configurePreviewServer: addAdminHistoryFallback,
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'site-app.html'),
        admin: resolve(__dirname, 'admin/admin-app.html'),
      },
      output: {
        entryFileNames: (chunk) => chunk.name === 'admin'
          ? 'admin/assets/[name]-[hash].js'
          : 'assets/[name]-[hash].js',
        chunkFileNames: (chunk) => {
          const entry = chunk.facadeModuleId?.replaceAll('\\', '/') ?? ''
          return entry.includes('/src/admin/') || entry.endsWith('/src/AdminApp.tsx')
            ? 'admin/assets/[name]-[hash].js'
            : 'assets/[name]-[hash].js'
        },
        assetFileNames: (asset) => asset.name === 'favicon.svg'
          ? 'admin/assets/[name]-[hash][extname]'
          : 'assets/[name]-[hash][extname]',
      },
    },
  },
})

function addAdminHistoryFallback(server: { middlewares: { use: (middleware: (request: { url?: string }, response: unknown, next: () => void) => void) => void } }) {
  server.middlewares.use((request, _response, next) => {
    if (!request.url) return next()
    const queryStart = request.url.indexOf('?')
    const pathname = queryStart >= 0 ? request.url.slice(0, queryStart) : request.url
    const query = queryStart >= 0 ? request.url.slice(queryStart) : ''
    const isAdminRoute = /^\/admin(?:\/|$)/.test(pathname)
    const isStaticFile = /\.[^/]+$/.test(pathname)
    if (isAdminRoute && !isStaticFile) request.url = `/admin/admin-app.html${query}`
    next()
  })
}
