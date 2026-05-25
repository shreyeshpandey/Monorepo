// FilterPanel component - extracted from main component (left 30% panel)
import React from 'react';
import FilterSection from './FilterSection';
import TestCaseActions from './TestCaseActions';
import type { AreaPath, Sprint, Story, Filters } from '../types';
import { LAYOUT_CONSTANTS } from '../constants';

interface FilterPanelProps {
  areaPaths: AreaPath[];
  sprints: Sprint[];
  stories: Story[];
  relatedStories: Story[];
  filters: Filters;
  selectedAreaPath: string;
  loadingStories: boolean;
  loadingRelated: boolean;
  testCaseLoader: boolean;
  onAreaPathChange: (areaPath: string) => void;
  onFiltersChange: (filters: Filters) => void;
  onGenerateTestCases: () => Promise<void>;
  onManualPromptGenerate: (prompt: string) => Promise<void>;
}

const FilterPanel: React.FC<FilterPanelProps> = React.memo(({
  areaPaths,
  sprints,
  stories,
  relatedStories,
  filters,
  selectedAreaPath,
  loadingStories,
  loadingRelated,
  testCaseLoader,
  onAreaPathChange,
  onFiltersChange,
  onGenerateTestCases,
  onManualPromptGenerate
}) => {
  return (
    <div style={{ 
      width: LAYOUT_CONSTANTS.FILTER_PANEL_WIDTH, 
      border: LAYOUT_CONSTANTS.BORDER, 
      padding: LAYOUT_CONSTANTS.PADDING 
    }}>
      <FilterSection
        areaPaths={areaPaths}
        sprints={sprints}
        stories={stories}
        relatedStories={relatedStories}
        filters={filters}
        selectedAreaPath={selectedAreaPath}
        loadingStories={loadingStories}
        loadingRelated={loadingRelated}
        onAreaPathChange={onAreaPathChange}
        onFiltersChange={onFiltersChange}
      />
      
      <TestCaseActions
        filters={filters}
        testCaseLoader={testCaseLoader}
        onFiltersChange={onFiltersChange}
        onGenerateTestCases={onGenerateTestCases}
        onManualPromptGenerate={onManualPromptGenerate}
      />
    </div>
  );
});

export default FilterPanel;
