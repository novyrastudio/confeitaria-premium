import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'

export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: 'standalone-build',
    emptyOutDir: true,
    copyPublicDir: false,
    cssCodeSplit: false,
    rollupOptions: {
      input: resolve(__dirname, 'site-app.html'),
      output: {
        inlineDynamicImports: true,
        entryFileNames: 'standalone.js',
        assetFileNames: 'standalone[extname]',
      },
    },
  },
})
