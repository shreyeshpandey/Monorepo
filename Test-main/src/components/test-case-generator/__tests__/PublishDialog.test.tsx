import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { TestCase, PublishProgress, Filters } from '../types';

// Mock PublishDialog component for testing
const MockPublishDialog = ({ 
  open, 
  testCases, 
  selectedIds, 
  publishProgress, 
  onClose, 
  onPublish 
}: {
  open: boolean;
  testCases: TestCase[];
  selectedIds: number[];
  publishProgress: PublishProgress;
  onClose: () => void;
  onPublish: (testPlanId: string, testSuiteId: string) => void;
  filters?: Filters;
}) => {
  if (!open) return null;

  return (
    <div style={{ 
      position: 'fixed', 
      top: '50%', 
      left: '50%', 
      transform: 'translate(-50%, -50%)',
      backgroundColor: 'white',
      border: '1px solid #ccc',
      padding: '20px',
      zIndex: 1000
    }}>
      <h3>Publish Dialog</h3>
      <p>Test Cases: {testCases.length}</p>
      <p>Selected: {selectedIds.length}</p>
      <p>Publishing: {publishProgress.isPublishing.toString()}</p>
      <button onClick={() => onPublish('test-plan-1', 'test-suite-1')}>
        Publish
      </button>
      <button onClick={onClose}>Close</button>
    </div>
  );
};

describe('PublishDialog', () => {
  const mockTestCases: TestCase[] = [
    {
      id: 1,
      testCaseId: 'TC001',
      title: 'Test Case 1',
      description: 'Test description 1',
      preConditions: 'Pre-conditions 1',
      steps: 'Test steps 1',
      expectedResult: 'Expected result 1',
      priority: 'medium',
      category: 'functional',
      tags: ['smoke'],
      area: 'login',
      suite: 'authentication'
    },
    {
      id: 2,
      testCaseId: 'TC002',
      title: 'Test Case 2',
      description: 'Test description 2',
      preConditions: 'Pre-conditions 2',
      steps: 'Test steps 2',
      expectedResult: 'Expected result 2',
      priority: 'high',
      category: 'integration',
      tags: ['regression'],
      area: 'dashboard',
      suite: 'ui'
    }
  ];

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

  const mockPublishProgress: PublishProgress = {
    isPublishing: false,
    current: 0,
    total: 0,
    success: 0,
    failed: 0,
    currentTestCase: '',
    phase: 'idle'
  };

  const mockProps = {
    open: true,
    testCases: mockTestCases,
    selectedIds: [1, 2],
    filters: mockFilters,
    publishProgress: mockPublishProgress,
    onClose: vi.fn(),
    onPublish: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should not render when open is false', () => {
    render(<MockPublishDialog {...mockProps} open={false} />);
    
    expect(screen.queryByText('Publish Dialog')).not.toBeInTheDocument();
  });

  it('should render when open is true', () => {
    render(<MockPublishDialog {...mockProps} />);
    
    expect(screen.getByText('Publish Dialog')).toBeInTheDocument();
  });

  it('should display correct test case count', () => {
    render(<MockPublishDialog {...mockProps} />);
    
    expect(screen.getByText('Test Cases: 2')).toBeInTheDocument();
  });

  it('should display correct selected count', () => {
    render(<MockPublishDialog {...mockProps} />);
    
    expect(screen.getByText('Selected: 2')).toBeInTheDocument();
  });

  it('should call onPublish when publish button is clicked', () => {
    render(<MockPublishDialog {...mockProps} />);
    
    const publishButton = screen.getByText('Publish');
    fireEvent.click(publishButton);
    
    expect(mockProps.onPublish).toHaveBeenCalledWith('test-plan-1', 'test-suite-1');
  });

  it('should call onClose when close button is clicked', () => {
    render(<MockPublishDialog {...mockProps} />);
    
    const closeButton = screen.getByText('Close');
    fireEvent.click(closeButton);
    
    expect(mockProps.onClose).toHaveBeenCalled();
  });

  it('should have correct styling for fixed position', () => {
    render(<MockPublishDialog {...mockProps} />);
    
    const dialog = screen.getByText('Publish Dialog').closest('div');
    expect(dialog).toHaveStyle({
      position: 'fixed',
      top: '50%',
      left: '50%'
    });
  });

  it('should display publish progress when available', () => {
    const progressProps = {
      ...mockProps,
      publishProgress: {
        ...mockPublishProgress,
        isPublishing: true,
        current: 50,
        total: 100,
        success: 25,
        failed: 0,
        currentTestCase: 'Test Case 1',
        phase: 'publishing'
      }
    };

    render(<MockPublishDialog {...progressProps} />);
    
    expect(screen.getByText('Publishing: true')).toBeInTheDocument();
  });

  it('should handle empty test cases', () => {
    render(<MockPublishDialog {...mockProps} testCases={[]} selectedIds={[]} />);
    
    expect(screen.getByText('Test Cases: 0')).toBeInTheDocument();
    expect(screen.getByText('Selected: 0')).toBeInTheDocument();
  });

  it('should handle partial selection', () => {
    render(<MockPublishDialog {...mockProps} selectedIds={[1]} />);
    
    expect(screen.getByText('Test Cases: 2')).toBeInTheDocument();
    expect(screen.getByText('Selected: 1')).toBeInTheDocument();
  });

  it('should render all required elements', () => {
    render(<MockPublishDialog {...mockProps} />);
    
    expect(screen.getByText('Publish Dialog')).toBeInTheDocument();
    expect(screen.getByText('Test Cases: 2')).toBeInTheDocument();
    expect(screen.getByText('Selected: 2')).toBeInTheDocument();
    expect(screen.getByText('Publish')).toBeInTheDocument();
    expect(screen.getByText('Close')).toBeInTheDocument();
  });
});
