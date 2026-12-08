import path from "path"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

const productionRelease = process.env.RELEASE_MODE === 'production'
const siteOrigin = productionRelease ? 'https://legacymusicgroup.com' : 'https://legacy-music-group.netlify.app'
const backendOrigin = productionRelease ? process.env.LEGACY_BACKEND_ORIGIN : 'https://legacymusicgroup.com'

if (productionRelease && !backendOrigin) {
  throw new Error('Production builds require LEGACY_BACKEND_ORIGIN for the existing WordPress/Bookly intake.')
}

// https://vite.dev/config/
export default defineConfig({
  base: './',
  define: {
    'import.meta.env.VITE_RELEASE_MODE': JSON.stringify(productionRelease ? 'production' : 'preview'),
    'import.meta.env.VITE_SITE_ORIGIN': JSON.stringify(siteOrigin),
    'import.meta.env.VITE_LEGACY_BACKEND_ORIGIN': JSON.stringify(backendOrigin),
  },
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 52764,
    strictPort: true,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
