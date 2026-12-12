import path from "path"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

const productionRelease = process.env.RELEASE_MODE === 'production'
const siteOrigin = productionRelease ? 'https://legacymusicgroup.com' : 'https://legacy-music-group.netlify.app'

// https://vite.dev/config/
export default defineConfig({
  base: './',
  build: { target: 'es2022' },
  define: {
    'import.meta.env.VITE_RELEASE_MODE': JSON.stringify(productionRelease ? 'production' : 'preview'),
    'import.meta.env.VITE_SITE_ORIGIN': JSON.stringify(siteOrigin),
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
