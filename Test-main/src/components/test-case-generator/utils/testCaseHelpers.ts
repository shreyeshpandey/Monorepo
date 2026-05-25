// Utility functions for test case operations
import type { TestCase } from '../types';

export const generateTestCaseId = (prefix: string = 'TC', index: number): string => {
    return `${prefix}-${String(index).padStart(3, '0')}`;
};

export const formatTestCaseSteps = (steps: string[]): string => {
    return steps.map((step, index) => `${index + 1}. ${step}`).join('\n');
};

export const parseTestCaseSteps = (stepsString: string): string[] => {
    return stepsString
        .split('\n')
        .map(step => step.replace(/^\d+\.\s*/, '').trim())
        .filter(step => step.length > 0);
};

export const validateTestCase = (testCase: Partial<TestCase>): string[] => {
    const errors: string[] = [];
    
    if (!testCase.title?.trim()) {
        errors.push('Title is required');
    }
    
    if (!testCase.steps?.trim()) {
        errors.push('Steps are required');
    }
    
    if (!testCase.expectedResult?.trim()) {
        errors.push('Expected result is required');
    }
    
    return errors;
};

export const duplicateTestCase = (testCase: TestCase, newId: number): TestCase => {
    return {
        ...testCase,
        id: newId,
        testCaseId: generateTestCaseId('TC', newId),
        title: `${testCase.title} (Copy)`
    };
};

export const exportTestCasesToCsv = (testCases: TestCase[]): string => {
    const headers = ['ID', 'Test Case ID', 'Title', 'Pre-Conditions', 'Steps', 'Expected Result', 'Priority', 'Category'];
    const rows = testCases.map(tc => [
        tc.id.toString(),
        tc.testCaseId,
        tc.title,
        tc.preConditions,
        tc.steps.replace(/\n/g, ' | '),
        tc.expectedResult,
        tc.priority || '',
        tc.category || ''
    ]);
    
    const csvContent = [headers, ...rows]
        .map(row => row.map(field => `"${field.replace(/"/g, '""')}"`).join(','))
        .join('\n');
    
    return csvContent;
};
