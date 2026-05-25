/// <reference types="vitest" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: {
      modules: {
        classNameStrategy: 'non-scoped'
      }
    },
    // Handle CSS imports in tests
    server: {
      deps: {
        inline: ['@mui/x-data-grid', '@mui/material']
      }
    }
  },
  resolve: {
    alias: {
      '@': '/src',
    },
  },
  // Optimize dependencies for testing
  optimizeDeps: {
    include: ['@mui/x-data-grid', '@mui/material']
  },
  // Handle CSS files in testing
  assetsInclude: ['**/*.css']
})
