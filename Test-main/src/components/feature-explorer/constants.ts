import type { AzureDevOpsConfig } from './types';

export const AZURE_DEVOPS_CONFIG: AzureDevOpsConfig = {
    organization: 'dwyergroup',
    projectName: 'Main'
};

export const API_ENDPOINTS = {
    AREA_PATHS: (org: string, project: string) => 
        `https://dev.azure.com/${org}/${project}/_apis/wit/classificationnodes/areas?$depth=2&api-version=7.1`,
    
    WIQL_QUERY: (org: string, project: string) => 
        `https://dev.azure.com/${org}/${project}/_apis/wit/wiql?api-version=7.1`,
    
    WORK_ITEMS: (org: string, project: string, ids: string) => 
        `https://dev.azure.com/${org}/${project}/_apis/wit/workitems?ids=${ids}&$expand=all&api-version=7.1`
};

export const WIQL_QUERIES = {
    FEATURES_BY_AREA_PATH: (areaPath: string) => `
        SELECT [System.Id], [System.Title], [System.Description], [System.State], [System.AssignedTo]
        FROM WorkItems 
        WHERE [System.WorkItemType] = 'Feature' 
        AND [System.AreaPath] UNDER '${areaPath}'
        ORDER BY [System.ChangedDate] DESC
    `,
    
    STORIES_BY_FEATURE: (featureId: string) => `
        SELECT [System.Id], [System.Title], [System.Description], [System.State], [System.AssignedTo], [Microsoft.VSTS.Scheduling.StoryPoints]
        FROM WorkItemLinks 
        WHERE ([Source].[System.Id] = ${featureId})
        AND ([System.Links.LinkType] = 'System.LinkTypes.Hierarchy-Forward')
        AND ([Target].[System.WorkItemType] = 'User Story')
        ORDER BY [Target].[System.Title]
    `
};

export const STATE_COLORS = {
    new: 'primary',
    active: 'info',
    resolved: 'success',
    closed: 'default'
} as const;

export const COMPONENT_LABELS = {
    TITLE: 'Feature Explorer',
    FILTERS_TITLE: 'Filters',
    AREA_PATH_LABEL: 'Area Path',
    FEATURE_LABEL: 'Feature',
    GENERATE_TEST_CASES_LABEL: 'Generate Test Cases',
    DESK_CHECK_LABEL: 'Desk Check',
    STORIES_SECTION_TITLE: 'Stories',
    SELECT_FEATURE_TITLE: 'Select a Feature',
    SELECT_FEATURE_SUBTITLE: 'Choose an area path and feature from the left panel to view details and stories.',
    NO_STORIES_TITLE: 'No Stories Found',
    NO_STORIES_SUBTITLE: 'This feature doesn\'t have any stories yet.',
    ERROR_AREA_PATHS: 'Failed to load area paths',
    ERROR_FEATURES: 'Failed to load features',
    ERROR_STORIES: 'Failed to load stories'
};
