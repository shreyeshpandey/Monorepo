// Constants for TestCaseGenerator component
export const LAYOUT_CONSTANTS = {
  CONTAINER_WIDTH: '90vw',
  CONTAINER_HEIGHT: '90vh',
  CONTENT_HEIGHT: '70vh',
  FILTER_PANEL_WIDTH: '30%',
  TEST_CASE_PANEL_WIDTH: '70%',
  GAP: '16px',
  PADDING: '16px',
  BORDER: '1px solid #e0e0e0'
} as const;

export const SNACKBAR_DURATIONS = {
  SUCCESS: 4000,
  ERROR: 6000,
  WARNING: 6000,
  INFO: 6000
} as const;

export const DEFAULT_FILTERS = {
  teamName: '',
  teamId: '',
  sprint: '',
  organization: 'dwyergroup',
  projectName: 'Main',
  stories: [] as string[],
  relatedStories: [] as string[],
  testCaseType: 'Functional'
};

export const MESSAGES = {
  GENERATE_SUCCESS: '✅ Test cases generated successfully!',
  GENERATE_ERROR: '❌ Failed to generate test cases',
  PUBLISH_SUCCESS: '✅ Test cases published successfully!',
  PUBLISH_ERROR: '❌ Publishing failed',
  MANUAL_PROMPT_ERROR: '❌ Failed to generate test cases from manual prompt'
} as const;

export const COMPONENT_TITLES = {
  MAIN_TITLE: 'Ask AI - Generate Test Cases',
  TEST_CASES_PANEL: 'Test Cases'
} as const;
