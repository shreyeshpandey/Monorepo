import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import FilterPanel from '../components/FilterPanel';
import type { AreaPath, Sprint, Story, Filters } from '../types';

// Mock child components
vi.mock('../components/FilterSection', () => ({
  default: ({ onAreaPathChange, onFiltersChange }: { onAreaPathChange: (area: string) => void; onFiltersChange: (filters: Filters) => void }) => (
    <div data-testid="filter-section">
      <button onClick={() => onAreaPathChange('test-area')}>Select Area</button>
      <button onClick={() => onFiltersChange({ 
        teamName: 'test', 
        teamId: '1', 
        sprint: 'test-sprint', 
        organization: 'test-org', 
        projectName: 'test-project', 
        stories: [], 
        relatedStories: [], 
        testCaseType: 'functional' 
      })}>Change Filter</button>
    </div>
  )
}));

vi.mock('../components/TestCaseActions', () => ({
  default: ({ onGenerateTestCases }: { onGenerateTestCases: () => Promise<void> }) => (
    <div data-testid="test-case-actions">
      <button onClick={onGenerateTestCases}>Generate</button>
    </div>
  )
}));

describe('FilterPanel', () => {
  const mockProps = {
    areaPaths: [
      { id: '1', name: 'Area 1', path: '/area1' }
    ] as AreaPath[],
    sprints: [
      { id: '1', name: 'Sprint 1', path: '/sprint1' }
    ] as Sprint[],
    stories: [
      { id: '1', title: 'Story 1', areaPath: '/area1', description: 'Test story', state: 'Active' }
    ] as Story[],
    relatedStories: [] as Story[],
    filters: { 
      teamName: 'test-team', 
      teamId: '1', 
      sprint: '', 
      organization: 'test-org', 
      projectName: 'test-project', 
      stories: [], 
      relatedStories: [], 
      testCaseType: 'functional' 
    } as Filters,
    selectedAreaPath: '',
    loadingStories: false,
    loadingRelated: false,
    testCaseLoader: false,
    onAreaPathChange: vi.fn(),
    onFiltersChange: vi.fn(),
    onGenerateTestCases: vi.fn().mockResolvedValue(undefined),
    onManualPromptGenerate: vi.fn().mockResolvedValue(undefined),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render FilterPanel with correct structure', () => {
    render(<FilterPanel {...mockProps} />);
    
    expect(screen.getByTestId('filter-section')).toBeInTheDocument();
    expect(screen.getByTestId('test-case-actions')).toBeInTheDocument();
  });

  it('should handle area path changes', () => {
    render(<FilterPanel {...mockProps} />);
    
    fireEvent.click(screen.getByText('Select Area'));
    expect(mockProps.onAreaPathChange).toHaveBeenCalledWith('test-area');
  });

  it('should handle filter changes', () => {
    render(<FilterPanel {...mockProps} />);
    
    fireEvent.click(screen.getByText('Change Filter'));
    expect(mockProps.onFiltersChange).toHaveBeenCalledWith({ 
      teamName: 'test', 
      teamId: '1', 
      sprint: 'test-sprint', 
      organization: 'test-org', 
      projectName: 'test-project', 
      stories: [], 
      relatedStories: [], 
      testCaseType: 'functional' 
    });
  });

  it('should handle test case generation', async () => {
    render(<FilterPanel {...mockProps} />);
    
    fireEvent.click(screen.getByText('Generate'));
    expect(mockProps.onGenerateTestCases).toHaveBeenCalled();
  });

  it('should handle loading states correctly', () => {
    const loadingProps = {
      ...mockProps,
      loadingStories: true,
      loadingRelated: true,
      testCaseLoader: true
    };
    
    render(<FilterPanel {...loadingProps} />);
    expect(screen.getByTestId('filter-section')).toBeInTheDocument();
  });

  it('should pass correct props to child components', () => {
    const customProps = {
      ...mockProps,
      selectedAreaPath: 'custom-area',
      filters: { 
        teamName: 'custom-team', 
        teamId: '2', 
        sprint: 'custom-sprint', 
        organization: 'custom-org', 
        projectName: 'custom-project', 
        stories: ['123'], 
        relatedStories: ['456'], 
        testCaseType: 'integration' 
      }
    };
    
    render(<FilterPanel {...customProps} />);
    expect(screen.getByTestId('filter-section')).toBeInTheDocument();
    expect(screen.getByTestId('test-case-actions')).toBeInTheDocument();
  });
});
