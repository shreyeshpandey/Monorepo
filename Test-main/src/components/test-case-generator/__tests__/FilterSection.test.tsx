import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import FilterSection from '../components/FilterSection';
import type { AreaPath, Sprint, Story, Filters } from '../types';

describe('FilterSection', () => {
  const mockProps = {
    areaPaths: [
      { id: '1', name: 'Area 1', path: '/area1' },
      { id: '2', name: 'Area 2', path: '/area2' }
    ] as AreaPath[],
    sprints: [
      { id: '1', name: 'Sprint 1', path: '/sprint1' },
      { id: '2', name: 'Sprint 2', path: '/sprint2' }
    ] as Sprint[],
    stories: [
      { id: '1', title: 'Story 1', description: 'Test story 1', state: 'Active' },
      { id: '2', title: 'Story 2', description: 'Test story 2', state: 'Active' }
    ] as Story[],
    relatedStories: [
      { id: '3', title: 'Related Story 1', description: 'Related test story', state: 'Active' }
    ] as Story[],
    filters: {
      teamName: 'test-team',
      teamId: '1',
      sprint: 'sprint-1',
      organization: 'test-org',
      projectName: 'test-project',
      stories: ['story-1'],
      relatedStories: ['story-2'],
      testCaseType: 'functional'
    } as Filters,
    selectedAreaPath: 'area-1',
    loadingStories: false,
    loadingRelated: false,
    onAreaPathChange: vi.fn(),
    onFiltersChange: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render FilterSection with correct title', () => {
    render(<FilterSection {...mockProps} />);
    
    expect(screen.getByText('Filter Section')).toBeInTheDocument();
  });

  it('should display area paths count', () => {
    render(<FilterSection {...mockProps} />);
    
    expect(screen.getByText(/Area Paths: 2/)).toBeInTheDocument();
  });

  it('should display sprints count', () => {
    render(<FilterSection {...mockProps} />);
    
    expect(screen.getByText(/Sprints: 2/)).toBeInTheDocument();
  });

  it('should display stories count', () => {
    render(<FilterSection {...mockProps} />);
    
    expect(screen.getByText(/Stories: 2/)).toBeInTheDocument();
  });

  it('should display related stories count', () => {
    render(<FilterSection {...mockProps} />);
    
    expect(screen.getByText(/Related Stories: 1/)).toBeInTheDocument();
  });

  it('should display selected area path', () => {
    render(<FilterSection {...mockProps} selectedAreaPath="test-area" />);
    
    expect(screen.getByText(/Selected Area: test-area/)).toBeInTheDocument();
  });

  it('should display loading states correctly', () => {
    render(<FilterSection {...mockProps} loadingStories={true} loadingRelated={true} />);
    
    expect(screen.getByText(/Loading Stories: true/)).toBeInTheDocument();
    expect(screen.getByText(/Loading Related: true/)).toBeInTheDocument();
  });

  it('should display non-loading states correctly', () => {
    render(<FilterSection {...mockProps} loadingStories={false} loadingRelated={false} />);
    
    expect(screen.getByText(/Loading Stories: false/)).toBeInTheDocument();
    expect(screen.getByText(/Loading Related: false/)).toBeInTheDocument();
  });

  it('should handle empty arrays gracefully', () => {
    const mockFilters = {
      teamName: 'test-team',
      teamId: '1',
      sprint: 'sprint-1',
      organization: 'test-org',
      projectName: 'test-project',
      stories: [],
      relatedStories: [],
      testCaseType: 'functional'
    };

    render(<FilterSection 
      areaPaths={[]}
      sprints={[]}
      stories={[]}
      relatedStories={[]}
      filters={mockFilters}
      selectedAreaPath="area-1"
      loadingStories={false}
      loadingRelated={false}
      onAreaPathChange={vi.fn()}
      onFiltersChange={vi.fn()}
    />);
    
    expect(screen.getByText('Area Paths: 0')).toBeInTheDocument();
    expect(screen.getByText('Sprints: 0')).toBeInTheDocument();
    expect(screen.getByText('Stories: 0')).toBeInTheDocument();
    expect(screen.getByText('Related Stories: 0')).toBeInTheDocument();
  });

  it('should render with all required props', () => {
    render(<FilterSection {...mockProps} />);
    
    expect(screen.getByText('Filter Section')).toBeInTheDocument();
    expect(screen.getByText('Area Paths: 2')).toBeInTheDocument();
    expect(screen.getByText('Sprints: 2')).toBeInTheDocument();
    expect(screen.getByText('Stories: 2')).toBeInTheDocument();
    expect(screen.getByText('Related Stories: 1')).toBeInTheDocument();
  });

  it('should render with all required props', () => {
    render(<FilterSection {...mockProps} />);
    
    // Verify component renders without errors with all props
    expect(screen.getByText('Filter Section')).toBeInTheDocument();
  });
});
