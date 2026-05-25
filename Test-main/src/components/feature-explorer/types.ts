export interface Story {
    id: string;
    title: string;
    description: string;
    iterationPath?: string;
    state?: string;
    assignedTo?: string;
    storyPoints?: number;
}

export interface Feature {
    id: string;
    title: string;
    description: string;
    state: string;
    areaPath?: string;
    assignedTo?: string;
    storyCount?: number;
    storyList?: Story[];
}

export interface FeatureExplorerProps {
    handleClose: () => void;
    onGenerateTestCases?: (data: {
        areaPath: string;
        sprint: string;
        feature: Feature;
        stories: Story[];
    }) => void;
    onDeskCheck?: (data: {
        areaPath: string;
        feature: Feature;
        stories: Story[];
    }) => void;
}

export interface AzureDevOpsConfig {
    organization: string;
    projectName: string;
}

export interface AreaNode {
    name: string;
    children?: AreaNode[];
}

export interface WorkItem {
    id: number;
    fields: { [key: string]: unknown };
}

export interface WorkItemLink {
    target: { id: number };
}

export interface FeatureExplorerState {
    areaPaths: string[];
    features: Feature[];
    stories: Story[];
    selectedAreaPath: string;
    selectedFeature: Feature | null;
    loading: boolean;
    error: string | null;
}
