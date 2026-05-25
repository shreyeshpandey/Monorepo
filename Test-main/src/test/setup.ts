import '@testing-library/jest-dom'
import { beforeAll, vi } from 'vitest'
import React from 'react'

// Mock window.env for Cohere API key
beforeAll(() => {
  Object.defineProperty(window, 'env', {
    value: {
      VITE_COHERE_API_KEY: 'test-api-key',
      COHERE_API_KEY: 'test-api-key',
      ADO_PAT: 'test-ado-pat'
    },
    writable: true
  })
})

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(() => 'test-api-key'),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
}

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
  writable: true
})

// Mock axios globally
vi.mock('axios', () => ({
  default: {
    post: vi.fn(),
    get: vi.fn(),
    patch: vi.fn(),
  },
}))

// Mock CSS imports
vi.mock('*.css', () => ({}))
vi.mock('*.scss', () => ({}))

// Mock Material-UI CSS imports specifically
vi.mock('@mui/x-data-grid/styles', () => ({}))

// Comprehensive Material-UI mock
vi.mock('@mui/material/styles', () => ({
  createTheme: vi.fn(() => ({})),
  ThemeProvider: ({ children }: { children: React.ReactNode }) => children,
  styled: vi.fn(() => vi.fn(() => 'div')),
  useTheme: vi.fn(() => ({})),
  makeStyles: vi.fn(() => () => ({}))
}))

// Mock Material-UI components that cause issues
vi.mock('@mui/material/Grid', () => ({
  default: ({ children, ...props }: { children?: React.ReactNode; [key: string]: unknown }) => 
    React.createElement('div', props, children)
}))

vi.mock('@mui/x-data-grid', () => ({
  DataGrid: ({ children, ...props }: { children?: React.ReactNode; [key: string]: unknown }) => 
    React.createElement('div', { ...props, 'data-testid': 'data-grid' }, children)
}))
