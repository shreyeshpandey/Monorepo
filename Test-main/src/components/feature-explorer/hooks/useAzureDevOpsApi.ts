import { useCallback, useMemo } from 'react';
import axios from 'axios';
import type { Feature, Story, AreaNode } from '../types';
import { AZURE_DEVOPS_CONFIG, API_ENDPOINTS, WIQL_QUERIES } from '../constants';
import { 
    extractAreaPaths, 
    sortPathsAlphabetically, 
    transformWorkItemToFeature, 
    transformWorkItemToStory,
    extractWorkItemIds,
    createApiHeaders 
} from '../utils';

export const useAzureDevOpsApi = () => {
    const config = useMemo(() => AZURE_DEVOPS_CONFIG, []);

    const loadAreaPaths = useCallback(async (): Promise<string[]> => {
        try {
            const url = API_ENDPOINTS.AREA_PATHS(config.organization, config.projectName);
            const response = await axios.get(url, {
                headers: createApiHeaders(),
            });

            const paths: string[] = [];
            const traverse = (node: AreaNode) => {
                paths.push(...extractAreaPaths(node));
            };

            traverse(response.data);
            return sortPathsAlphabetically(paths);
        } catch (error) {
            console.error('Error loading area paths:', error);
            throw new Error('Failed to load area paths');
        }
    }, [config]);

    const loadStories = useCallback(async (featureId: string): Promise<Story[]> => {
        try {
            console.log('🔍 Loading stories for feature:', featureId);
            
            // Get feature relations using the direct approach like DeskCheck
            const featureUrl = `https://dev.azure.com/${config.organization}/${config.projectName}/_apis/wit/workitems/${featureId}?$expand=relations&api-version=7.1`;
            
            const relationsResponse = await axios.get(featureUrl, {
                headers: createApiHeaders(),
            });

            console.log('🔍 Relations response:', relationsResponse.data.relations);

            interface Relation {
                rel: string;
                url: string;
            }

            interface WorkItemData {
                id: string;
                fields: {
                    [key: string]: unknown;
                    'System.WorkItemType': string;
                    'System.Title': string;
                    'System.Description'?: string;
                    'System.State': string;
                    'System.AssignedTo'?: { displayName: string };
                    'Microsoft.VSTS.Scheduling.StoryPoints'?: number;
                };
            }

            const relations = relationsResponse.data.relations || [];
            const childStoryIds = relations
                .filter((rel: Relation) => {
                    console.log('🔍 Relation type:', rel.rel);
                    return rel.rel === 'System.LinkTypes.Hierarchy-Forward';
                })
                .map((rel: Relation) => {
                    const match = rel.url.match(/(\d+)$/);
                    console.log('🔍 Extracted ID:', match ? match[1] : null);
                    return match ? match[1] : null;
                })
                .filter(Boolean);

            console.log('🔍 Child story IDs:', childStoryIds);

            if (childStoryIds.length === 0) {
                console.log('🔍 No child stories found');
                return [];
            }

            // Get story details
            const detailsUrl = `https://dev.azure.com/${config.organization}/${config.projectName}/_apis/wit/workitems?ids=${childStoryIds.join(',')}&$expand=fields&api-version=7.1`;
            
            const detailsResponse = await axios.get(detailsUrl, {
                headers: createApiHeaders(),
            });

            console.log('🔍 Story details response:', detailsResponse.data);

            const stories = detailsResponse.data.value
                ?.filter((item: WorkItemData) => {
                    const type = item.fields?.['System.WorkItemType'];
                    return type && type.toLowerCase() === 'user story';
                })
                .map(transformWorkItemToStory) || [];

            // Sort stories by ID
            const sortedStories = stories.sort((a: Story, b: Story) => parseInt(a.id) - parseInt(b.id));
            
            console.log('🔍 Final stories:', sortedStories);
            return sortedStories;
        } catch (error) {
            console.error('Error loading stories:', error);
            throw new Error('Failed to load stories');
        }
    }, [config]);

    const loadFeatures = useCallback(async (areaPath: string): Promise<Feature[]> => {
        try {
            const queryUrl = API_ENDPOINTS.WIQL_QUERY(config.organization, config.projectName);
            const wiqlQuery = WIQL_QUERIES.FEATURES_BY_AREA_PATH(areaPath);

            const queryResponse = await axios.post(queryUrl, { query: wiqlQuery }, {
                headers: createApiHeaders(true),
            });

            const workItemIds = extractWorkItemIds(queryResponse.data);
            if (workItemIds.length === 0) {
                return [];
            }

            const detailsUrl = API_ENDPOINTS.WORK_ITEMS(
                config.organization,
                config.projectName,
                workItemIds.join(',')
            );
            const detailsResponse = await axios.get(detailsUrl, {
                headers: createApiHeaders(),
            });

            return detailsResponse.data.value?.map(transformWorkItemToFeature) || [];
        } catch (error) {
            console.error('Error loading features:', error);
            throw new Error('Failed to load features');
        }
    }, [config]);

    return {
        loadAreaPaths,
        loadFeatures,
        loadStories
    };
};
