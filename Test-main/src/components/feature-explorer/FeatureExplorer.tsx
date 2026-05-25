import { Box, Card, CardContent, CardHeader, IconButton, Typography, Alert } from '@mui/material';
import { CloseOutlined, FolderOpenOutlined } from '@mui/icons-material';
import type { FeatureExplorerProps } from './types';
import { useFeatureExplorerState } from './hooks/useFeatureExplorerState';
import { FiltersPanel, FeatureDetails, StoriesList, EmptyState } from './components';
import { COMPONENT_LABELS } from './constants';
import { useState } from 'react';
import { PaneResizer } from './components/PaneResizer';
// Add missing label for feature details section
import styles from './FeatureExplorer.module.scss';

export const FeatureExplorer = ({ handleClose, onGenerateTestCases, onDeskCheck }: FeatureExplorerProps) => {
    const {
        areaPaths,
        features,
        stories,
        selectedAreaPath,
        selectedFeature,
        loading,
        error,
        setSelectedAreaPath,
        setSelectedFeature,
        clearError
    } = useFeatureExplorerState();

    const handleGenerateTestCases = () => {
        if (selectedFeature && onGenerateTestCases) {
            onGenerateTestCases({
                areaPath: selectedAreaPath,
                sprint: selectedAreaPath, // Use selectedAreaPath as sprint value
                feature: selectedFeature,
                stories: stories
            });
        }
    };

    const handleDeskCheck = () => {
        if (selectedFeature && onDeskCheck) {
            onDeskCheck({
                areaPath: selectedAreaPath,
                feature: selectedFeature,
                stories: stories
            });
        }
    };

    // Resizable pane state
    const [leftPaneWidth, setLeftPaneWidth] = useState(25); // percent
    const handleResize = (delta: number) => {
        setLeftPaneWidth((prev) => {
            let next = prev + (delta / window.innerWidth) * 100;
            next = Math.max(15, Math.min(next, 50)); // clamp between 15% and 50%
            return next;
        });
    };

    return (
        <Card className={styles.pageTitleCard}>
            <CardHeader
                className={styles.pageTitle}
                title={
                    <div className={styles.pageHeader}>
                        <div className={styles.title}>
                            <FolderOpenOutlined />
                            <span className={styles.headerText}>{COMPONENT_LABELS.TITLE}</span>
                        </div>
                        <IconButton className={styles.closeBtn} onClick={handleClose} size="small">
                            <CloseOutlined />
                        </IconButton>
                    </div>
                }
            />

            <CardContent className={styles.pageContent}>
                <div style={{ display: 'flex', height: '100%' }}>
                    <div
                        className={styles.leftPane}
                        style={{ width: `${leftPaneWidth}%`, minWidth: 150, maxWidth: 500, position: 'relative' }}
                    >
                        <FiltersPanel
                            areaPaths={areaPaths}
                            features={features}
                            selectedAreaPath={selectedAreaPath}
                            selectedFeature={selectedFeature}
                            loading={loading}
                            onAreaPathChange={setSelectedAreaPath}
                            onFeatureSelect={setSelectedFeature}
                            onGenerateTestCases={handleGenerateTestCases}
                            onDeskCheck={handleDeskCheck}
                            storiesCount={stories.length}
                            stories={stories}
                        />
                        <PaneResizer onResize={handleResize} />
                    </div>
                    <div
                        className={styles.rightPane}
                        style={{ width: `${100 - leftPaneWidth}%`, minWidth: 300 }}
                    >
                        <>
                            {error && (
                                <Alert severity="error" sx={{ mb: 2 }} onClose={clearError}>
                                    {error}
                                </Alert>
                            )}
                            {selectedFeature ? (
                                <>
                                    <FeatureDetails feature={selectedFeature} />
                                    <StoriesList
                                        stories={stories}
                                        sprint={selectedAreaPath}
                                        onGenerateTestCases={(data) => {
                                            if (onGenerateTestCases) {
                                                let sprintValue = data.sprint;
                                                if (sprintValue && /^\d+$/.test(sprintValue)) {
                                                    sprintValue = selectedAreaPath;
                                                }
                                                if (!sprintValue) sprintValue = selectedAreaPath;
                                                onGenerateTestCases({
                                                    areaPath: selectedAreaPath,
                                                    sprint: sprintValue,
                                                    feature: selectedFeature,
                                                    stories: data.stories
                                                });
                                            }
                                        }}
                                    />
                                </>
                            ) : (
                                <EmptyState title={COMPONENT_LABELS.SELECT_FEATURE_TITLE} subtitle={COMPONENT_LABELS.SELECT_FEATURE_SUBTITLE} />
                            )}
                        </>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

export default FeatureExplorer;
