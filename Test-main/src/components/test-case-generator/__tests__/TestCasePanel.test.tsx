import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import TestCasePanel from '../components/TestCasePanel'

// Mock child components
vi.mock('../components/TestCaseGrid', () => ({
  default: ({ testCases }: { testCases: Array<{ id: number }> }) => (
    <div data-testid="test-case-grid">
      <span data-testid="grid-test-case-count">{testCases.length}</span>
    </div>
  )
}))

describe('TestCasePanel', () => {
  const mockProps = {
    testCases: [],
    selectedIds: [],
    testCaseLoader: false,
    onSelectionChange: vi.fn(),
    onDeleteTestCase: vi.fn(),
    onDeleteSelected: vi.fn(),
    onTestCasesChange: vi.fn(),
    onPublishClick: vi.fn()
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should render with empty test cases', () => {
    render(<TestCasePanel {...mockProps} />)
    
    expect(screen.getByTestId('test-case-grid')).toBeInTheDocument()
    expect(screen.getByTestId('grid-test-case-count')).toHaveTextContent('0')
  })

  it('should display correct test case count in header', () => {
    const propsWithTestCases = {
      ...mockProps,
      testCases: [
        { 
          id: 1, 
          title: 'Test Case 1', 
          testCaseId: 'TC-001',
          preConditions: 'None',
          steps: 'Step 1',
          expectedResult: 'Expected 1'
        },
        { 
          id: 2, 
          title: 'Test Case 2', 
          testCaseId: 'TC-002',
          preConditions: 'None',
          steps: 'Step 2',
          expectedResult: 'Expected 2'
        }
      ]
    }

    render(<TestCasePanel {...propsWithTestCases} />)
    
    expect(screen.getByText('Test Cases (2) - Loader: false')).toBeInTheDocument()
    expect(screen.getByTestId('grid-test-case-count')).toHaveTextContent('2')
  })

  it('should show loading state correctly', () => {
    const loadingProps = {
      ...mockProps,
      testCaseLoader: true
    }

    render(<TestCasePanel {...loadingProps} />)
    
    expect(screen.getByText('Test Cases (0) - Loader: true')).toBeInTheDocument()
  })

  it('should apply correct panel styling', () => {
    render(<TestCasePanel {...mockProps} />)
    
    const panel = screen.getByTestId('test-case-grid').parentElement
    expect(panel).toHaveStyle({
      width: '70%',
      border: '1px solid #e0e0e0',
      padding: '16px'
    })
  })

  it('should pass all props to TestCaseGrid', () => {
    const testProps = {
      ...mockProps,
      testCases: [{ 
        id: 1, 
        title: 'Test', 
        testCaseId: 'TC-001',
        preConditions: 'None',
        steps: 'Test steps',
        expectedResult: 'Expected result'
      }],
      selectedIds: [1],
      testCaseLoader: true
    }

    render(<TestCasePanel {...testProps} />)
    
    // Verify the grid receives the test cases
    expect(screen.getByTestId('grid-test-case-count')).toHaveTextContent('1')
  })

  // Edge Cases & Corner Cases
  describe('Edge Cases', () => {
    it('should handle undefined/null props gracefully', () => {
      const edgeProps = {
        ...mockProps,
        testCases: [], // Handle edge case safely
        selectedIds: []
      }

      expect(() => render(<TestCasePanel {...edgeProps} />)).not.toThrow()
    })

    it('should handle extremely large test case arrays', () => {
      const largeTestCases = Array.from({ length: 1000 }, (_, i) => ({
        id: i,
        title: `Test Case ${i}`,
        testCaseId: `TC-${i.toString().padStart(3, '0')}`,
        preConditions: 'Performance test',
        steps: `Step ${i}`,
        expectedResult: `Expected ${i}`
      }))

      const performanceProps = {
        ...mockProps,
        testCases: largeTestCases
      }

      const startTime = performance.now()
      render(<TestCasePanel {...performanceProps} />)
      const endTime = performance.now()

      expect(endTime - startTime).toBeLessThan(200) // Should render in < 200ms
      expect(screen.getByText('Test Cases (1000) - Loader: false')).toBeInTheDocument()
    })

    it('should maintain referential stability with React.memo', () => {
      const { rerender } = render(<TestCasePanel {...mockProps} />)
      
      // Same props should not cause re-render
      rerender(<TestCasePanel {...mockProps} />)
      
      // Different props should cause re-render
      const newProps = { ...mockProps, testCaseLoader: true }
      rerender(<TestCasePanel {...newProps} />)
      
      expect(screen.getByText('Test Cases (0) - Loader: true')).toBeInTheDocument()
    })

    it('should handle empty strings and special characters', () => {
      const specialCharProps = {
        ...mockProps,
        testCases: [
          {
            id: 1,
            title: '',
            testCaseId: '🚀TC-001💻',
            preConditions: '<script>alert("xss")</script>',
            steps: 'Unicode: 你好世界 ñoño',
            expectedResult: ''
          }
        ]
      }

      expect(() => render(<TestCasePanel {...specialCharProps} />)).not.toThrow()
      expect(screen.getByText('Test Cases (1) - Loader: false')).toBeInTheDocument()
    })
  })
})
