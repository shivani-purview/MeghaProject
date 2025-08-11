import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    host: true,
    proxy: {
      '/api': {
        target: 'http://35.154.77.37:8080',
        changeOrigin: true,
        secure: false,
      }
    }
  }
})