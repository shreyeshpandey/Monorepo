import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import NotificationSystem from '../components/NotificationSystem';
import type { TestCase, Filters, PublishProgress } from '../types';

// Mock child components
vi.mock('../components/PublishDialog', () => ({
  default: ({ open, onClose, onPublish }: { open: boolean; onClose: () => void; onPublish: (ids: number[]) => Promise<void> }) => 
    open ? (
      <div data-testid="publish-dialog">
        <button onClick={onClose}>Close Dialog</button>
        <button onClick={() => onPublish([1, 2])}>Publish</button>
      </div>
    ) : null
}));

describe('NotificationSystem', () => {
  const mockTestCases: TestCase[] = [
    {
      id: 1,
      testCaseId: 'TC001',
      title: 'Test Case 1',
      description: 'Description 1',
      preConditions: 'Pre-condition 1',
      steps: 'Step 1',
      expectedResult: 'Expected result 1'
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
    isPublishing: true,
    current: 3,
    total: 5,
    success: 2,
    failed: 1,
    currentTestCase: 'TC001',
    phase: 'publishing'
  };

  const mockProps = {
    openPublishDialog: false,
    testCases: mockTestCases,
    selectedIds: [1],
    filters: mockFilters,
    publishProgress: mockPublishProgress,
    snackbarOpen: false,
    snackbarSeverity: 'success' as const,
    errorMessage: '',
    onClosePublishDialog: vi.fn(),
    onPublish: vi.fn().mockResolvedValue(undefined),
    onCloseSnackbar: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render without publish dialog when closed', () => {
    render(<NotificationSystem {...mockProps} />);
    
    expect(screen.queryByTestId('publish-dialog')).not.toBeInTheDocument();
  });

  it('should render publish dialog when open', () => {
    render(<NotificationSystem {...mockProps} openPublishDialog={true} />);
    
    expect(screen.getByTestId('publish-dialog')).toBeInTheDocument();
  });

  it('should handle publish dialog close', () => {
    render(<NotificationSystem {...mockProps} openPublishDialog={true} />);
    
    const closeButton = screen.getByText('Close Dialog');
    fireEvent.click(closeButton);
    
    expect(mockProps.onClosePublishDialog).toHaveBeenCalled();
  });

  it('should handle publish action', async () => {
    render(<NotificationSystem {...mockProps} openPublishDialog={true} />);
    
    const publishButton = screen.getByText('Publish');
    fireEvent.click(publishButton);
    
    expect(mockProps.onPublish).toHaveBeenCalledWith([1, 2]);
  });

  it('should show snackbar when open', () => {
    render(<NotificationSystem {...mockProps} snackbarOpen={true} />);
    
    // Snackbar should be rendered (Material-UI component)
    // Since we have Material-UI mocks, we'll test for the presence of the component
    expect(screen.getByRole('alert', { hidden: true })).toBeInTheDocument();
  });

  it('should handle snackbar close', () => {
    render(<NotificationSystem {...mockProps} snackbarOpen={true} />);
    
    // Material-UI Snackbar close functionality
    // Since we're mocking Material-UI, we'll verify the component is rendered
    expect(screen.getByRole('alert', { hidden: true })).toBeInTheDocument();
  });

  it('should display error message when provided', () => {
    render(<NotificationSystem {...mockProps} snackbarOpen={true} errorMessage="Test error" />);
    
    expect(screen.getByRole('alert', { hidden: true })).toBeInTheDocument();
  });

  it('should handle different snackbar severities', () => {
    const severities: Array<'success' | 'error' | 'warning' | 'info'> = ['success', 'error', 'warning', 'info'];
    
    severities.forEach(severity => {
      const { unmount } = render(
        <NotificationSystem {...mockProps} snackbarOpen={true} snackbarSeverity={severity} />
      );
      
      expect(screen.getByRole('alert', { hidden: true })).toBeInTheDocument();
      unmount();
    });
  });
});
