// TestCasePanel component - extracted from main component (right 70% panel)
import React from 'react';
import { Typography } from '@mui/material';
import TestCaseGrid from './TestCaseGrid';
import type { TestCase } from '../types';
import { LAYOUT_CONSTANTS } from '../constants';

interface TestCasePanelProps {
  testCases: TestCase[];
  selectedIds: number[];
  testCaseLoader: boolean;
  onSelectionChange: (ids: number[]) => void;
  onDeleteTestCase: (id: number) => void;
  onDeleteSelected: () => void;
  onTestCasesChange: (testCases: TestCase[]) => void;
  onPublishClick: () => void;
}

const TestCasePanel: React.FC<TestCasePanelProps> = React.memo(({
  testCases,
  selectedIds,
  testCaseLoader,
  onSelectionChange,
  onDeleteTestCase,
  onDeleteSelected,
  onTestCasesChange,
  onPublishClick
}) => {
  return (
    <div style={{ 
      width: LAYOUT_CONSTANTS.TEST_CASE_PANEL_WIDTH, 
      border: LAYOUT_CONSTANTS.BORDER, 
      padding: LAYOUT_CONSTANTS.PADDING 
    }}>
      <div style={{ marginBottom: '10px' }}>
        <Typography variant="subtitle1">
          Test Cases ({testCases.length}) - Loader: {testCaseLoader.toString()}
        </Typography>
      </div>
      <TestCaseGrid
        testCases={testCases}
        selectedIds={selectedIds}
        testCaseLoader={testCaseLoader}
        onSelectionChange={onSelectionChange}
        onDeleteTestCase={onDeleteTestCase}
        onDeleteSelected={onDeleteSelected}
        onTestCasesChange={onTestCasesChange}
        onPublishClick={onPublishClick}
      />
    </div>
  );
});

export default TestCasePanel;
