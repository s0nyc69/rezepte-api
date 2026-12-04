import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": {
        target: "http://api:3000",              // Service-Name im Docker-Netz, NICHT localhost
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),  // /api abschneiden: /api/recipes -> /recipes
      },
    },
  },
})
