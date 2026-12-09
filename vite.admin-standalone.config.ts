import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'

export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: 'admin-standalone-build',
    emptyOutDir: true,
    copyPublicDir: false,
    cssCodeSplit: false,
    rollupOptions: {
      input: resolve(__dirname, 'admin/admin-app.html'),
      output: {
        inlineDynamicImports: true,
        entryFileNames: 'standalone.js',
        assetFileNames: 'standalone[extname]',
      },
    },
  },
})
