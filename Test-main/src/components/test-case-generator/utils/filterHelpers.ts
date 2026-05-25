// Filter helper utilities
import type { Filters, Story } from '../types';

export const createDefaultFilters = (): Filters => ({
    teamName: '',
    teamId: '',
    sprint: '',
    organization: 'dwyergroup',
    projectName: 'Main',
    stories: [],
    relatedStories: [],
    testCaseType: 'Functional'
});

export const validateFilters = (filters: Filters): string[] => {
    const errors: string[] = [];
    
    if (!filters.organization?.trim()) {
        errors.push('Organization is required');
    }
    
    if (!filters.projectName?.trim()) {
        errors.push('Project name is required');
    }
    
    return errors;
};

export const filterStories = (stories: Story[], searchTerm: string): Story[] => {
    if (!searchTerm.trim()) return stories;
    
    const term = searchTerm.toLowerCase();
    return stories.filter(story => 
        story.title.toLowerCase().includes(term) ||
        story.description.toLowerCase().includes(term)
    );
};

export const sortStoriesByPriority = (stories: Story[]): Story[] => {
    const priorityOrder = ['Critical', 'High', 'Medium', 'Low'];
    
    return [...stories].sort((a, b) => {
        const aPriority = priorityOrder.indexOf(a.state) !== -1 ? priorityOrder.indexOf(a.state) : 999;
        const bPriority = priorityOrder.indexOf(b.state) !== -1 ? priorityOrder.indexOf(b.state) : 999;
        
        return aPriority - bPriority;
    });
};

export const getSelectedStoryNames = (filters: Filters, stories: Story[]): string[] => {
    return filters.stories
        .map((storyDesc: string) => stories.find(s => s.description === storyDesc)?.title)
        .filter(Boolean) as string[];
};

export const updateFiltersForAreaPath = (
    currentFilters: Filters, 
    areaPath: string
): Filters => ({
    ...currentFilters,
    teamName: areaPath,
    teamId: areaPath,
    sprint: '',
    stories: [],
    relatedStories: []
});
