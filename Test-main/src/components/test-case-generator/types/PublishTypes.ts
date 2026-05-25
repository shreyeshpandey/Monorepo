// Publishing-related types and interfaces

// Publish dialog props
export interface PublishDialogProps {
    open: boolean;
    testCases: unknown[];
    selectedIds: number[];
    filters: unknown;
    publishProgress: unknown;
    onClose: () => void;
    onPublish: (testPlanId: string, testSuiteId: string) => void;
}

// Publishing service configuration
export interface PublishConfig {
    organization: string;
    project: string;
    personalAccessToken: string;
    baseUrl: string;
}

// Publishing request payload
export interface PublishRequest {
    testCases: unknown[];
    testPlanId: string;
    testSuiteId: string;
    areaPath?: string;
    iterationPath?: string;
}

// Publishing response
export interface PublishResponse {
    success: boolean;
    testCaseId?: string;
    azureTestCaseId?: number;
    error?: string;
}

// Test plan and suite selection
export interface TestPlanSuite {
    testPlanId: string;
    testSuiteId: string;
    testPlanName?: string;
    testSuiteName?: string;
}
