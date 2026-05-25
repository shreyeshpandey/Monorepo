// Basic TestCaseGrid component
import React from 'react';
import type { TestCase } from '../types';

interface TestCaseGridProps {
    testCases: TestCase[];
    selectedIds: number[];
    testCaseLoader: boolean;
    onSelectionChange: (selectedIds: number[]) => void;
    onDeleteTestCase: (id: number) => void;
    onDeleteSelected: () => void;
    onTestCasesChange: (testCases: TestCase[]) => void;
    onPublishClick: () => void;
}

const TestCaseGrid: React.FC<TestCaseGridProps> = ({
    testCases,
    selectedIds,
    testCaseLoader,
    onSelectionChange,
    onDeleteTestCase,
    onDeleteSelected,
    onPublishClick
}) => {
    return (
        <div>
            <div style={{ marginBottom: '10px' }}>
                <button onClick={onPublishClick} disabled={selectedIds.length === 0}>
                    Publish Selected ({selectedIds.length})
                </button>
                <button onClick={onDeleteSelected} disabled={selectedIds.length === 0}>
                    Delete Selected
                </button>
            </div>
            
            {testCaseLoader ? (
                <p>Loading test cases...</p>
            ) : (
                <div>
                    {testCases.length === 0 ? (
                        <p>No test cases generated yet. Click "Generate Test Cases" to start.</p>
                    ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ backgroundColor: '#f5f5f5' }}>
                                    <th style={{ border: '1px solid #ddd', padding: '8px' }}>
                                        <input
                                            type="checkbox"
                                            checked={selectedIds.length === testCases.length && testCases.length > 0}
                                            onChange={(e) => {
                                                if (e.target.checked) {
                                                    onSelectionChange(testCases.map(tc => tc.id));
                                                } else {
                                                    onSelectionChange([]);
                                                }
                                            }}
                                        />
                                    </th>
                                    <th style={{ border: '1px solid #ddd', padding: '8px' }}>ID</th>
                                    <th style={{ border: '1px solid #ddd', padding: '8px' }}>Title</th>
                                    <th style={{ border: '1px solid #ddd', padding: '8px' }}>Steps</th>
                                    <th style={{ border: '1px solid #ddd', padding: '8px' }}>Expected Result</th>
                                    <th style={{ border: '1px solid #ddd', padding: '8px' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {testCases.map((testCase) => (
                                    <tr key={testCase.id}>
                                        <td style={{ border: '1px solid #ddd', padding: '8px' }}>
                                            <input
                                                type="checkbox"
                                                checked={selectedIds.includes(testCase.id)}
                                                onChange={(e) => {
                                                    if (e.target.checked) {
                                                        onSelectionChange([...selectedIds, testCase.id]);
                                                    } else {
                                                        onSelectionChange(selectedIds.filter(id => id !== testCase.id));
                                                    }
                                                }}
                                            />
                                        </td>
                                        <td style={{ border: '1px solid #ddd', padding: '8px' }}>{testCase.testCaseId}</td>
                                        <td style={{ border: '1px solid #ddd', padding: '8px' }}>{testCase.title}</td>
                                        <td style={{ border: '1px solid #ddd', padding: '8px', maxWidth: '200px' }}>
                                            <div style={{ maxHeight: '100px', overflow: 'auto' }}>
                                                {testCase.steps}
                                            </div>
                                        </td>
                                        <td style={{ border: '1px solid #ddd', padding: '8px', maxWidth: '200px' }}>
                                            <div style={{ maxHeight: '100px', overflow: 'auto' }}>
                                                {testCase.expectedResult}
                                            </div>
                                        </td>
                                        <td style={{ border: '1px solid #ddd', padding: '8px' }}>
                                            <button 
                                                onClick={() => onDeleteTestCase(testCase.id)}
                                                style={{ color: 'red' }}
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            )}
        </div>
    );
};

export default TestCaseGrid;
