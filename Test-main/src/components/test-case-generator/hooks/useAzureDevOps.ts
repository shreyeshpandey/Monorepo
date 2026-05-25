// Azure DevOps integration hook
import { useState, useCallback } from 'react';
import axios from 'axios';
import type { AreaPath, Sprint, Story, Filters } from '../types';

export interface UseAzureDevOpsReturn {
    areaPaths: AreaPath[];
    sprints: Sprint[];
    stories: Story[];
    relatedStories: Story[];
    loadingStories: boolean;
    loadingRelated: boolean;
    getAreaPaths: (organization: string, projectName: string) => Promise<void>;
    getSprints: (filters: Filters, areaPath: string) => Promise<void>;
    getStories: (filters: Filters) => Promise<void>;
    getRelatedStories: (story: Story, filters: Filters) => Promise<void>;
    setRelatedStories: (stories: Story[]) => void;
    setStories: (stories: Story[]) => void;
}

export const useAzureDevOps = (): UseAzureDevOpsReturn => {
    const [areaPaths, setAreaPaths] = useState<AreaPath[]>([]);
    const [sprints, setSprints] = useState<Sprint[]>([]);
    const [stories, setStories] = useState<Story[]>([]);
    const [relatedStories, setRelatedStories] = useState<Story[]>([]);
    const [loadingStories, setLoadingStories] = useState(false);
    const [loadingRelated, setLoadingRelated] = useState(false);

    const getAreaPaths = useCallback(async (organization: string, projectName: string) => {
        try {
            const response = await axios.get('/api/azure-devops/areapaths', {
                params: { organization, project: projectName }
            });
            setAreaPaths(response.data.value || []);
        } catch (error) {
            console.error('Error fetching area paths:', error);
            setAreaPaths([]);
        }
    }, []);

    const getSprints = useCallback(async (filters: Filters, areaPath: string) => {
        try {
            const response = await axios.get('/api/azure-devops/sprints', {
                params: {
                    organization: filters.organization,
                    project: filters.projectName,
                    team: areaPath
                }
            });
            setSprints(response.data.value || []);
        } catch (error) {
            console.error('Error fetching sprints:', error);
            setSprints([]);
        }
    }, []);

        const getStories = useCallback(async (filters: Filters) => {
        try {
            setLoadingStories(true);
            const response = await axios.get('/api/azure-devops/stories', {
                params: {
                    organization: filters.organization,
                    project: filters.projectName,
                    team: filters.teamName,
                    sprint: filters.sprint
                }
            });
            setStories(response.data.value || []);
        } catch (error) {
            console.error('Error fetching stories:', error);
            setStories([]);
        } finally {
            setLoadingStories(false);
        }
    }, []);

    const getRelatedStories = useCallback(async (story: Story, filters: Filters) => {
        try {
            setLoadingRelated(true);
            const response = await axios.get('/api/azure-devops/related-stories', {
                params: {
                    organization: filters.organization,
                    project: filters.projectName,
                    storyId: story.id
                }
            });
            setRelatedStories(response.data.value || []);
        } catch (error) {
            console.error('Error fetching related stories:', error);
            setRelatedStories([]);
        } finally {
            setLoadingRelated(false);
        }
    }, []);

    return {
        areaPaths, sprints, stories, relatedStories, loadingStories, loadingRelated,
        getAreaPaths, getSprints, getStories, getRelatedStories, setRelatedStories, setStories
    };
};
