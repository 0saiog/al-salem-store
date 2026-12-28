import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// `VITE_BASE_PATH` lets the same source deploy under a sub-path
// (GitHub Pages project site: /strata-materials/) or at the domain root.
// Development uses "/"; production builds and `vite preview` default to the
// repository sub-path so previews match what GitHub Pages will serve.
const DEFAULT_BUILD_BASE = '/strata-materials/'

export default defineConfig(({ command, isPreview }) => {
  const fallback = command === 'build' || isPreview ? DEFAULT_BUILD_BASE : '/'
  const base = process.env.VITE_BASE_PATH ?? fallback
  return {
    base,
    plugins: [react()],
    server: { port: 5173 },
    preview: { port: 4173 },
  }
})
