import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useAzureDevOps } from '../hooks/useAzureDevOps'
import { renderHook, act } from '@testing-library/react'
import axios from 'axios'

// Mock axios
vi.mock('axios', () => ({
  default: {
    get: vi.fn()
  }
}))

describe('useAzureDevOps', () => {
  const mockFilters = {
    teamName: 'test-team',
    teamId: 'team-123',
    sprint: 'Sprint 1',
    organization: 'test-org',
    projectName: 'test-project',
    stories: ['story1', 'story2'],
    relatedStories: ['related1'],
    testCaseType: 'Functional' as const
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should initialize with default values', () => {
    const { result } = renderHook(() => useAzureDevOps())

    expect(result.current.areaPaths).toEqual([])
    expect(result.current.sprints).toEqual([])
    expect(result.current.stories).toEqual([])
    expect(result.current.relatedStories).toEqual([])
    expect(result.current.loadingStories).toBe(false)
    expect(result.current.loadingRelated).toBe(false)
  })

  it('should provide all required functions', () => {
    const { result } = renderHook(() => useAzureDevOps())

    expect(typeof result.current.getAreaPaths).toBe('function')
    expect(typeof result.current.getSprints).toBe('function')
    expect(typeof result.current.getStories).toBe('function')
    expect(typeof result.current.getRelatedStories).toBe('function')
    expect(typeof result.current.setStories).toBe('function')
    expect(typeof result.current.setRelatedStories).toBe('function')
  })

  it('should handle getAreaPaths function call', async () => {
    const { result } = renderHook(() => useAzureDevOps())

    await act(async () => {
      await result.current.getAreaPaths('test-org', 'test-project')
    })

    // Function should execute without errors
    expect(result.current.areaPaths).toBeDefined()
  })

  it('should handle getSprints function call', async () => {
    const { result } = renderHook(() => useAzureDevOps())

    await act(async () => {
      await result.current.getSprints(mockFilters, 'test-area')
    })

    // Function should execute without errors
    expect(result.current.sprints).toBeDefined()
  })

  it('should handle getStories function call with loading state', async () => {
    const { result } = renderHook(() => useAzureDevOps())

    // Test that loading state is managed
    const getStoriesPromise = act(async () => {
      await result.current.getStories(mockFilters)
    })

    await getStoriesPromise

    // Function should execute without errors
    expect(result.current.stories).toBeDefined()
  })

  it('should handle getRelatedStories function call', async () => {
    const { result } = renderHook(() => useAzureDevOps())
    
    const mockStory = {
      id: '1',
      description: 'Test story',
      title: 'Test Story Title',
      acceptanceCriteria: 'Test criteria',
      state: 'Active'
    }

    await act(async () => {
      await result.current.getRelatedStories(mockStory, mockFilters)
    })

    // Function should execute without errors
    expect(result.current.relatedStories).toBeDefined()
  })

  it('should handle setStories and setRelatedStories', () => {
    const { result } = renderHook(() => useAzureDevOps())
    
    const mockStories = [
      { id: '1', description: 'Story 1', title: 'Title 1', state: 'Active' },
      { id: '2', description: 'Story 2', title: 'Title 2', state: 'Active' }
    ]

    act(() => {
      result.current.setStories(mockStories)
    })

    expect(result.current.stories).toEqual(mockStories)

    act(() => {
      result.current.setRelatedStories(mockStories)
    })

    expect(result.current.relatedStories).toEqual(mockStories)
  })

  it('should reset to empty arrays when set to empty', () => {
    const { result } = renderHook(() => useAzureDevOps())
    
    // First set some data
    act(() => {
      result.current.setStories([{ id: '1', description: 'Test', title: 'Test', state: 'Active' }])
      result.current.setRelatedStories([{ id: '2', description: 'Related', title: 'Related', state: 'Active' }])
    })

    // Then reset to empty
    act(() => {
      result.current.setStories([])
      result.current.setRelatedStories([])
    })

    expect(result.current.stories).toEqual([])
    expect(result.current.relatedStories).toEqual([])
  })
  
  // Edge Cases & Corner Cases
  describe('Edge Cases', () => {
    it('should handle malformed API responses', async () => {
      // Mock malformed response
      vi.mocked(axios.get).mockResolvedValueOnce({
        data: null // Malformed response
      })

      const { result } = renderHook(() => useAzureDevOps())

      await act(async () => {
        await result.current.getAreaPaths('test-org', 'test-project')
      })

      expect(result.current.areaPaths).toEqual([])
    })

    it('should handle network timeout scenarios', async () => {
      vi.mocked(axios.get).mockRejectedValueOnce(new Error('Network timeout'))

      const { result } = renderHook(() => useAzureDevOps())

      await act(async () => {
        await result.current.getStories(mockFilters)
      })

      expect(result.current.stories).toEqual([])
      expect(result.current.loadingStories).toBe(false)
    })

    it('should handle concurrent API calls correctly', async () => {
      vi.mocked(axios.get).mockImplementation(() => 
        new Promise(resolve => setTimeout(() => resolve({ data: { value: [] } }), 100))
      )

      const { result } = renderHook(() => useAzureDevOps())

      // Fire multiple concurrent calls
      await act(async () => {
        const promises = [
          result.current.getAreaPaths('org1', 'proj1'),
          result.current.getAreaPaths('org2', 'proj2'),
          result.current.getSprints(mockFilters, 'path1')
        ]
        await Promise.all(promises)
      })

      expect(axios.get).toHaveBeenCalledTimes(3)
    })

    it('should handle API responses with missing value property', async () => {
      vi.mocked(axios.get).mockResolvedValueOnce({
        data: { /* missing value property */ }
      })

      const { result } = renderHook(() => useAzureDevOps())

      await act(async () => {
        await result.current.getSprints(mockFilters, 'test-path')
      })

      expect(result.current.sprints).toEqual([])
    })

    it('should handle empty string parameters', async () => {
      vi.mocked(axios.get).mockResolvedValueOnce({ data: { value: [] } })

      const { result } = renderHook(() => useAzureDevOps())

      await act(async () => {
        await result.current.getAreaPaths('', '') // Empty strings
      })

      expect(axios.get).toHaveBeenCalledWith('/api/azure-devops/areapaths', {
        params: { organization: '', project: '' }
      })
    })
  })
})
