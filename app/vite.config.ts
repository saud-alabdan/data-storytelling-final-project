import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base نسبي حتى يعمل الموقع على GitHub Pages وفي أي مسار فرعي
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { outDir: 'dist', chunkSizeWarningLimit: 1200 },
})
