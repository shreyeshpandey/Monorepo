import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  base: '/testlensai/',  
  plugins: [react()],
  server: {
    proxy: {
      '/testlensai/cohere': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      }
    }
  }
})
