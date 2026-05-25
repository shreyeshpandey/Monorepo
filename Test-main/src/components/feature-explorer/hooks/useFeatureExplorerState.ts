import { useState, useEffect } from 'react';
import type { FeatureExplorerState, Feature } from '../types';
import { useAzureDevOpsApi } from './useAzureDevOpsApi';

export const useFeatureExplorerState = () => {
    const [state, setState] = useState<FeatureExplorerState>({
        areaPaths: [],
        features: [],
        stories: [],
        selectedAreaPath: '',
        selectedFeature: null,
        loading: false,
        error: null,
    });

    const { loadAreaPaths, loadFeatures, loadStories } = useAzureDevOpsApi();

    // Load area paths on component mount
    useEffect(() => {
        const initializeAreaPaths = async () => {
            try {
                setState(prev => ({ ...prev, loading: true, error: null }));
                const areaPaths = await loadAreaPaths();
                setState(prev => ({ ...prev, areaPaths, loading: false }));
            } catch (error) {
                setState(prev => ({ 
                    ...prev, 
                    loading: false, 
                    error: error instanceof Error ? error.message : 'Unknown error' 
                }));
            }
        };

        initializeAreaPaths();
    }, [loadAreaPaths]);

    // Load features when area path changes
    useEffect(() => {
        if (state.selectedAreaPath) {
            const loadAreaFeatures = async () => {
                try {
                    setState(prev => ({ ...prev, loading: true, error: null }));
                    const features = await loadFeatures(state.selectedAreaPath);
                    setState(prev => ({ 
                        ...prev, 
                        features, 
                        selectedFeature: null,
                        stories: [],
                        loading: false 
                    }));
                } catch (error) {
                    setState(prev => ({ 
                        ...prev, 
                        loading: false, 
                        error: error instanceof Error ? error.message : 'Unknown error' 
                    }));
                }
            };

            loadAreaFeatures();
        } else {
            setState(prev => ({ 
                ...prev, 
                features: [], 
                selectedFeature: null, 
                stories: [] 
            }));
        }
    }, [state.selectedAreaPath, loadFeatures]);

    // Load stories when feature changes
    useEffect(() => {
        if (state.selectedFeature) {
            const loadFeatureStories = async () => {
                try {
                    setState(prev => ({ ...prev, loading: true, error: null }));
                    const stories = await loadStories(state.selectedFeature!.id);
                    setState(prev => ({ ...prev, stories, loading: false }));
                } catch (error) {
                    setState(prev => ({ 
                        ...prev, 
                        loading: false, 
                        error: error instanceof Error ? error.message : 'Unknown error' 
                    }));
                }
            };

            loadFeatureStories();
        } else {
            setState(prev => ({ ...prev, stories: [] }));
        }
    }, [state.selectedFeature, loadStories]);

    const setSelectedAreaPath = (areaPath: string) => {
        setState(prev => ({ ...prev, selectedAreaPath: areaPath }));
    };

    const setSelectedFeature = (feature: Feature | null) => {
        setState(prev => ({ ...prev, selectedFeature: feature }));
    };

    const clearError = () => {
        setState(prev => ({ ...prev, error: null }));
    };

    return {
        ...state,
        setSelectedAreaPath,
        setSelectedFeature,
        clearError
    };
};
