// NotificationSystem component - extracted from main component
import React from 'react';
import { Snackbar, Alert } from '@mui/material';
import PublishDialog from './PublishDialog';
import type { TestCase, Filters, PublishProgress } from '../types';

interface NotificationSystemProps {
  openPublishDialog: boolean;
  testCases: TestCase[];
  selectedIds: number[];
  filters: Filters;
  publishProgress: PublishProgress;
  snackbarOpen: boolean;
  snackbarSeverity: 'success' | 'error' | 'warning' | 'info';
  errorMessage: string;
  onClosePublishDialog: () => void;
  onPublish: (testPlanId: string, testSuiteId: string) => void;
  onCloseSnackbar: () => void;
}

const NotificationSystem: React.FC<NotificationSystemProps> = React.memo(({
  openPublishDialog,
  testCases,
  selectedIds,
  filters,
  publishProgress,
  snackbarOpen,
  snackbarSeverity,
  errorMessage,
  onClosePublishDialog,
  onPublish,
  onCloseSnackbar
}) => {
  return (
    <>
      {/* Publish Dialog */}
      <PublishDialog
        open={openPublishDialog}
        testCases={testCases}
        selectedIds={selectedIds}
        filters={filters}
        publishProgress={publishProgress}
        onClose={onClosePublishDialog}
        onPublish={onPublish}
      />
      
      {/* Notification Snackbar */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={snackbarSeverity === 'success' ? 4000 : 6000}
        onClose={onCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert 
          onClose={onCloseSnackbar} 
          severity={snackbarSeverity}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {errorMessage}
        </Alert>
      </Snackbar>
    </>
  );
});

export default NotificationSystem;
