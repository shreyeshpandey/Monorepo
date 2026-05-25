// Placeholder FilterSection component
import React from 'react';
import type { FilterSectionProps } from '../types/FilterTypes';

const FilterSection: React.FC<FilterSectionProps> = ({
    areaPaths,
    sprints,
    stories,
    relatedStories,
    selectedAreaPath,
    loadingStories,
    loadingRelated,
}) => {
    return (
        <div>
            <h3>Filter Section</h3>
            <p>Area Paths: {areaPaths.length}</p>
            <p>Sprints: {sprints.length}</p>
            <p>Stories: {stories.length}</p>
            <p>Related Stories: {relatedStories.length}</p>
            <p>Selected Area: {selectedAreaPath}</p>
            <p>Loading Stories: {loadingStories.toString()}</p>
            <p>Loading Related: {loadingRelated.toString()}</p>
            {/* TODO: Implement actual filter UI */}
        </div>
    );
};

export default FilterSection;
