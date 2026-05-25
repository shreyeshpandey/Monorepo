// Filter-related types for Azure DevOps integration

export interface FilterSection {
    areaPaths: string[];
    sprints: string[];
    stories: string[];
    relatedStories: string[];
}

// Filter actions and handlers
export interface FilterHandlers {
    onAreaPathChange: (areaPath: string) => void;
    onFiltersChange: (filters: unknown) => void;
    onSprintChange: (sprint: string) => void;
    onStoriesChange: (stories: string[]) => void;
}

// Filter section props  
export interface FilterSectionProps {
    areaPaths: unknown[];
    sprints: unknown[];
    stories: unknown[];
    relatedStories: unknown[];
    filters: unknown;
    selectedAreaPath: string;
    loadingStories: boolean;
    loadingRelated: boolean;
    onAreaPathChange: (areaPath: string) => void;
    onFiltersChange: (filters: unknown) => void;
}

// Test case action props
export interface TestCaseActionsProps {
    filters: unknown;
    testCaseLoader: boolean;
    onFiltersChange: (filters: unknown) => void;
    onGenerateTestCases: () => void;
    onManualPromptGenerate: (prompt: string) => void;
}
