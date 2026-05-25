import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import type { Filters, Story } from '../types'

// Mock axios at the top level
vi.mock('axios', () => ({
  default: {
    post: vi.fn(),
    get: vi.fn(),
    patch: vi.fn(),
  },
}))

// Now import the hook
import { useTestCaseGenerator } from '../hooks/useTestCaseGenerator'
import axios from 'axios'

// Get the mocked function
const mockAxiosPost = vi.mocked(axios.post)

describe('useTestCaseGenerator', () => {
  const mockFilters: Filters = {
    teamName: 'Test Team',
    teamId: 'test-team-id',
    sprint: 'Sprint 1',
    organization: 'test-org',
    projectName: 'Test Project',
    stories: ['Test story description'],
    relatedStories: [],
    testCaseType: 'functional'
  }

  const mockStories: Story[] = [
    {
      id: '1',
      title: 'User Login',
      description: 'As a user, I want to login to the system',
      state: 'Active'
    }
  ]



  beforeEach(() => {
    vi.clearAllMocks()
    
    // Mock successful API response
    mockAxiosPost.mockResolvedValue({
      data: {
        generations: [
          {
            text: `**Test Case ID:** TC-001
**Title:** To verify user login with valid credentials
**Pre-conditions:** User has valid account
**Steps to Execute:**
1. Navigate to login page
2. Enter valid username
3. Enter valid password
4. Click login button
**Expected Result:** User is successfully logged in and redirected to dashboard

---`
          }
        ]
      }
    })

    // Mock environment variables
    vi.stubGlobal('process', {
      env: {
        VITE_COHERE_API_KEY: 'test-api-key'
      }
    })

    // Mock localStorage
    const localStorageMock = {
      getItem: vi.fn(),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
    }
    vi.stubGlobal('localStorage', localStorageMock)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('Hook initialization', () => {
    it('should initialize with correct default values', () => {
      const { result } = renderHook(() => useTestCaseGenerator())

      expect(result.current.testCaseLoader).toBe(false)
      expect(typeof result.current.generateTestCases).toBe('function')
    })
  })

  describe('generateTestCases functionality', () => {
    it('should handle test case generation', async () => {
      const { result } = renderHook(() => useTestCaseGenerator())

      const testCases = await result.current.generateTestCases(mockFilters, mockStories, [])

      expect(mockAxiosPost).toHaveBeenCalledWith('/api/cohere', expect.objectContaining({
        prompt: expect.stringContaining('You are a Senior QA Engineer'),
        max_tokens: 3000,
        temperature: 0.3,
        model: 'command-r-plus'
      }))

      expect(testCases).toHaveLength(1)
      expect(testCases[0]).toEqual(expect.objectContaining({
        testCaseId: 'TC-001',
        title: 'To verify user login with valid credentials'
      }))
    })

    it('should handle multiple stories', async () => {
      const { result } = renderHook(() => useTestCaseGenerator())
      
      const multipleStories = [
        ...mockStories,
        {
          id: '2',
          title: 'User Registration',
          description: 'As a new user, I want to register for an account',
          state: 'Active'
        }
      ]

      const testCases = await result.current.generateTestCases(mockFilters, multipleStories, [])

      expect(mockAxiosPost).toHaveBeenCalled()
      expect(testCases).toBeDefined()
    })

    it('should handle single story with related stories', async () => {
      const { result } = renderHook(() => useTestCaseGenerator())
      
      const relatedStories = [
        {
          id: '3',
          title: 'Password Reset',
          description: 'As a user, I want to reset my password',
          state: 'Active'
        }
      ]

      await result.current.generateTestCases(mockFilters, mockStories, relatedStories)

      expect(mockAxiosPost).toHaveBeenCalled()
      const callArgs = mockAxiosPost.mock.calls[0][1] as { prompt: string }
      expect(callArgs.prompt).toContain('Primary User Story')
      expect(callArgs.prompt).toContain('Related User Stories for Context')
    })
  })

  describe('Loading state management', () => {
    it('should manage loading state correctly', async () => {
      const { result } = renderHook(() => useTestCaseGenerator())

      // Initial state should be false
      expect(result.current.testCaseLoader).toBe(false)

      // Generate test cases and verify final state
      await result.current.generateTestCases(mockFilters, mockStories, [])

      // Final state should be false after completion
      expect(result.current.testCaseLoader).toBe(false)
    })
  })

  describe('Test case structure validation', () => {
    it('should return test cases with correct structure', async () => {
      const { result } = renderHook(() => useTestCaseGenerator())

      const testCases = await result.current.generateTestCases(mockFilters, mockStories, [])

      expect(testCases).toHaveLength(1)
      expect(testCases[0]).toMatchObject({
        id: expect.any(Number),
        testCaseId: expect.any(String),
        title: expect.any(String),
        preConditions: expect.any(String),
        steps: expect.any(String),
        expectedResult: expect.any(String)
      })
    })

    it('should include different test case types in filter', async () => {
      const { result } = renderHook(() => useTestCaseGenerator())
      
      const customFilters = { ...mockFilters, testCaseType: 'integration' }
      
      await result.current.generateTestCases(customFilters, mockStories, [])

      expect(mockAxiosPost).toHaveBeenCalled()
      const callArgs = mockAxiosPost.mock.calls[0][1] as { prompt: string }
      expect(callArgs.prompt).toContain('integration testing scenarios')
    })
  })

  describe('Error handling', () => {
    it('should handle API errors gracefully', async () => {
      mockAxiosPost.mockRejectedValueOnce(new Error('API Error'))
      
      const { result } = renderHook(() => useTestCaseGenerator())

      const testCases = await result.current.generateTestCases(mockFilters, mockStories, [])

      expect(testCases).toEqual([])
      expect(result.current.testCaseLoader).toBe(false)
    })

    it('should handle empty stories array', async () => {
      const { result } = renderHook(() => useTestCaseGenerator())

      const testCases = await result.current.generateTestCases(mockFilters, [], [])

      expect(testCases).toEqual([])
      expect(mockAxiosPost).not.toHaveBeenCalled()
    })
  })
})
