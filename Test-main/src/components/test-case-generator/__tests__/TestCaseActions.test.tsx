import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import TestCaseActions from '../components/TestCaseActions';
import type { Filters } from '../types';

describe('TestCaseActions', () => {
  const mockFilters: Filters = {
    teamName: 'test-team',
    teamId: '1',
    sprint: 'sprint-1',
    organization: 'test-org',
    projectName: 'test-project',
    stories: ['story-1'],
    relatedStories: ['story-2'],
    testCaseType: 'functional'
  };

  const mockProps = {
    filters: mockFilters,
    testCaseLoader: false,
    onFiltersChange: vi.fn(),
    onGenerateTestCases: vi.fn(),
    onManualPromptGenerate: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render TestCaseActions with correct title', () => {
    render(<TestCaseActions {...mockProps} />);
    
    expect(screen.getByText('Test Case Actions')).toBeInTheDocument();
  });

  it('should display loading state correctly', () => {
    render(<TestCaseActions {...mockProps} testCaseLoader={true} />);
    
    expect(screen.getByText('Loading: true')).toBeInTheDocument();
    expect(screen.getByText('Generate Test Cases')).toBeDisabled();
    expect(screen.getByText('Manual Prompt')).toBeDisabled();
  });

  it('should display non-loading state correctly', () => {
    render(<TestCaseActions {...mockProps} testCaseLoader={false} />);
    
    expect(screen.getByText('Loading: false')).toBeInTheDocument();
    expect(screen.getByText('Generate Test Cases')).not.toBeDisabled();
    expect(screen.getByText('Manual Prompt')).not.toBeDisabled();
  });

  it('should handle generate test cases click', () => {
    render(<TestCaseActions {...mockProps} />);
    
    const generateButton = screen.getByText('Generate Test Cases');
    fireEvent.click(generateButton);
    
    expect(mockProps.onGenerateTestCases).toHaveBeenCalledOnce();
  });

  it('should handle manual prompt click', () => {
    render(<TestCaseActions {...mockProps} />);
    
    const manualButton = screen.getByText('Manual Prompt');
    fireEvent.click(manualButton);
    
    expect(mockProps.onManualPromptGenerate).toHaveBeenCalledWith('Sample prompt');
  });

  it('should not call functions when loading', () => {
    render(<TestCaseActions {...mockProps} testCaseLoader={true} />);
    
    const generateButton = screen.getByText('Generate Test Cases');
    const manualButton = screen.getByText('Manual Prompt');
    
    fireEvent.click(generateButton);
    fireEvent.click(manualButton);
    
    expect(mockProps.onGenerateTestCases).not.toHaveBeenCalled();
    expect(mockProps.onManualPromptGenerate).not.toHaveBeenCalled();
  });

  it('should render with all required props', () => {
    render(<TestCaseActions {...mockProps} />);
    
    // Verify component renders without errors with all props
    expect(screen.getByText('Test Case Actions')).toBeInTheDocument();
    expect(screen.getByText('Generate Test Cases')).toBeInTheDocument();
    expect(screen.getByText('Manual Prompt')).toBeInTheDocument();
  });
});
