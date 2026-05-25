import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import TestCaseHeader from '../components/TestCaseHeader'

describe('TestCaseHeader', () => {
  const mockOnClose = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should render the header with correct title', () => {
    render(<TestCaseHeader onClose={mockOnClose} />)
    
    expect(screen.getByText('Ask AI - Generate Test Cases')).toBeInTheDocument()
  })

  it('should render close button', () => {
    render(<TestCaseHeader onClose={mockOnClose} />)
    
    const closeButton = screen.getByTestId('CloseOutlinedIcon')
    expect(closeButton).toBeInTheDocument()
  })

  it('should call onClose when close button is clicked', () => {
    render(<TestCaseHeader onClose={mockOnClose} />)
    
    const closeButton = screen.getByTestId('CloseOutlinedIcon')
    fireEvent.click(closeButton)
    
    expect(mockOnClose).toHaveBeenCalledTimes(1)
  })

  it('should have proper styling for close button', () => {
    render(<TestCaseHeader onClose={mockOnClose} />)
    
    const closeButton = screen.getByTestId('CloseOutlinedIcon')
    expect(closeButton).toHaveStyle('cursor: pointer')
  })

  it('should render add icon', () => {
    render(<TestCaseHeader onClose={mockOnClose} />)
    
    const addIcon = screen.getByTestId('AddCircleOutlinedIcon')
    expect(addIcon).toBeInTheDocument()
  })
})
