import { useState } from 'react';
import { Box, Typography, Chip, Tabs, Tab, CircularProgress, Accordion, AccordionSummary, AccordionDetails, Divider, Button } from '@mui/material';
import Tooltip from '@mui/material/Tooltip';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import type { Story } from '../types';
import styles from '../FeatureExplorer.module.scss';
import { useStoryTestCases } from '../hooks/useStoryTestCases';
import { parseTestSteps } from './parseTestSteps.ts';
import { decodeAndFormat } from './decodeAndFormat';

interface StoriesListProps {
    stories: Array<Story & { iterationPath?: string }>;
    sprint: string;
    onGenerateTestCases?: (data: { areaPath: string; sprint: string; stories: Array<{ id: string; title: string; description: string; iterationPath?: string }> }) => void;
}

const StoriesList = ({ stories, sprint, onGenerateTestCases }: StoriesListProps) => {
    const [expandedStoryId, setExpandedStoryId] = useState<string | null>(null);
    const [storyTabs, setStoryTabs] = useState<{ [storyId: string]: number }>({});
    const [expandedTestCase, setExpandedTestCase] = useState<{ [storyId: string]: string | null }>({});

    const handleExpand = (storyId: string) => {
        setExpandedStoryId(expandedStoryId === storyId ? null : storyId);
    };

    const handleTabChange = (storyId: string, tabIdx: number) => {
        setStoryTabs(prev => ({ ...prev, [storyId]: tabIdx }));
    };

    // Only fetch test cases for the expanded story
    const { testCases, loading, error } = useStoryTestCases(expandedStoryId ?? '');

    return (
        <Box sx={{ background: '#f5f5fa', borderRadius: 2, boxShadow: 1, p: 3, mb: 3 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#1976d2', fontSize: 18, mb: 2 }}>User Stories</Typography>
            {stories.length === 0 && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, background: '#fff8e1', p: 2, borderRadius: 2, boxShadow: 0, mb: 2 }}>
                    <Typography variant="body2" color="warning.main">
                        No user stories linked to this feature.
                    </Typography>
                </Box>
            )}
            {stories.map(story => {
                const isExpanded = expandedStoryId === story.id;
                const tabIdx = storyTabs[story.id] || 0;
                return (
                    <Accordion
                        key={story.id}
                        expanded={isExpanded}
                        onChange={() => handleExpand(story.id)}
                        sx={{
                            mb: 2,
                            borderRadius: 3,
                            boxShadow: isExpanded ? 6 : 2,
                            transition: 'box-shadow 0.3s',
                            '&:hover': { boxShadow: 8, borderColor: '#d1d1e0' },
                            border: isExpanded ? '2px solid #1976d2' : '1px solid #e0e0e0',
                            background: isExpanded ? '#f5f5fa' : '#fafafa',
                        }}
                    >
                        <AccordionSummary
                            expandIcon={<ExpandMoreIcon />}
                            sx={{
                                background: isExpanded ? '#e3e8ff' : '#f5f5fa',
                                borderRadius: 3,
                                position: 'sticky',
                                top: 0,
                                zIndex: 1,
                                minHeight: 64,
                                transition: 'background 0.2s',
                                '&:hover': { background: '#e0e7ff' },
                            }}
                        >
                            <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', justifyContent: 'space-between' }}>
                                <Box sx={{ minWidth: 0 }}>
                                    <Tooltip title={story.title} arrow>
                                        <Typography
                                            variant="body2"
                                            sx={{
                                                fontWeight: 600,
                                                fontSize: 15,
                                                maxWidth: 600,
                                                whiteSpace: 'normal',
                                                overflowWrap: 'break-word',
                                                wordBreak: 'break-word',
                                                lineHeight: 1.3,
                                                color: '#222',
                                                mb: 0.5,
                                                display: '-webkit-box',
                                                WebkitLineClamp: 2,
                                                WebkitBoxOrient: 'vertical',
                                                overflow: 'hidden',
                                            }}
                                        >
                                            {story.title}
                                        </Typography>
                                    </Tooltip>
                                    <Typography variant="caption" color="textSecondary">ID: {story.id}</Typography>
                                </Box>
                            </Box>
                        </AccordionSummary>
                        <AccordionDetails sx={{ background: '#fff', borderRadius: 3, boxShadow: 0, p: 3 }}>
                            <Tabs
                                value={tabIdx}
                                onChange={(_, v) => handleTabChange(story.id, v)}
                                aria-label="Story Tabs"
                                sx={{ mb: 2, minHeight: 48, '& .MuiTab-root': { fontWeight: 600, fontSize: 16 } }}
                                TabIndicatorProps={{ style: { height: 4, background: '#1976d2', borderRadius: 2 } }}
                            >
                                <Tab label={<span style={{ fontWeight: tabIdx === 0 ? 700 : 400 }}>Details</span>} />
                                <Tab 
                                    label={
                                        <span style={{ fontWeight: tabIdx === 1 ? 700 : 400 }}>
                                            Test Cases
                                            {isExpanded && loading && (
                                                <span style={{ display: 'inline-flex', alignItems: 'center', marginLeft: 8 }}>
                                                    <CircularProgress size={16} color="primary" />
                                                </span>
                                            )}
                                            {isExpanded && !loading ? ` (${testCases.length})` : ''}
                                        </span>
                                    }
                                />
                            </Tabs>
                            <Divider sx={{ mb: 2 }} />
                            {tabIdx === 0 && (
                                <Box sx={{ p: 2, background: '#f8fafd', borderRadius: 2, boxShadow: 1 }}>
                                    <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 700, fontSize: 17 }}>Story Details</Typography>
                                    <Divider sx={{ mb: 2 }} />
                                    <Box sx={{ fontSize: 15, color: '#222', lineHeight: 1.7 }}>
                                        {story.description ? (
                                            <span dangerouslySetInnerHTML={{ __html: story.description.replace(/\n/g, '<br />') }} />
                                        ) : (
                                            <Typography variant="body2" color="textSecondary">No description available.</Typography>
                                        )}
                                    </Box>
                                </Box>
                            )}
                            {tabIdx === 1 && (
                                <Box>
                                    {isExpanded && loading && (
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                            <CircularProgress size={24} />
                                            <Typography>Loading test cases...</Typography>
                                        </Box>
                                    )}
                                    {isExpanded && !loading && error && (
                                        <Typography color="error">{error}</Typography>
                                    )}
                                    {isExpanded && !loading && !error && testCases.length === 0 && (
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, background: '#fff8e1', p: 2, borderRadius: 2, boxShadow: 0, mb: 2 }}>
                                            <Typography variant="body2" color="warning.main" sx={{ mr: 2 }}>
                                                No test cases linked to this story
                                            </Typography>
                                            <Button
                                                size="small"
                                                variant="outlined"
                                                color="warning"
                                                onClick={() => {
                                                    if (typeof onGenerateTestCases === 'function') {
                                                        onGenerateTestCases({
                                                            areaPath: story.iterationPath || '',
                                                            sprint: story.iterationPath ? story.iterationPath : sprint,
                                                            stories: [{
                                                                id: story.id,
                                                                title: story.title,
                                                                description: story.description,
                                                                iterationPath: story.iterationPath
                                                            }]
                                                        });
                                                    } else {
                                                        alert('Test case generation not implemented.');
                                                    }
                                                }}
                                                startIcon={<CheckCircleIcon />}
                                                sx={{ textTransform: 'none', '&:hover': { backgroundColor: 'warning.light', color: 'warning.main' } }}
                                            >
                                                Generate Test Cases
                                            </Button>
                                        </Box>
                                    )}
                                    {isExpanded && !loading && !error && testCases.length > 0 && (
                                        <Box>
                                            {testCases.map(tc => {
                                                const tcExpanded = expandedTestCase[story.id] === tc.id;
                                                return (
                                                    <Accordion
                                                        key={tc.id}
                                                        expanded={tcExpanded}
                                                        onChange={() => setExpandedTestCase(prev => ({ ...prev, [story.id]: tcExpanded ? null : tc.id }))}
                                                        sx={{
                                                            mb: 2,
                                                            borderRadius: 2,
                                                            boxShadow: tcExpanded ? 4 : 1,
                                                            transition: 'box-shadow 0.3s',
                                                            '&:hover': { boxShadow: 6, borderColor: '#d1d1e0' },
                                                            border: tcExpanded ? '2px solid #1976d2' : '1px solid #e0e0e0',
                                                            background: tcExpanded ? '#f8fafd' : '#fff',
                                                        }}
                                                    >
                                                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                                                                    <Tooltip title={tc.title} arrow>
                                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                                            <Typography 
                                                                                variant="h6"
                                                                                sx={{ 
                                                                                    fontWeight: 700, 
                                                                                    fontSize: 16, 
                                                                                    color: '#1976d2', 
                                                                                    fontFamily: 'Inter, Segoe UI, Arial, sans-serif',
                                                                                    whiteSpace: 'normal', 
                                                                                    overflowWrap: 'break-word', 
                                                                                    wordBreak: 'break-word', 
                                                                                    maxWidth: '100%',
                                                                                    letterSpacing: 0.5,
                                                                                    lineHeight: 1.2,
                                                                                    minHeight: 22,
                                                                                    display: 'block'
                                                                                }}
                                                                            >
                                                                                {tc.title}
                                                                            </Typography>
                                                                            {tc.tags && tc.tags.includes('TestLensAIGenerated') && (
                                                                                <Chip 
                                                                                    label="TestLensAIGenerated" 
                                                                                    size="small" 
                                                                                    sx={{ 
                                                                                        background: 'linear-gradient(90deg, #1976d2 60%, #64b5f6 100%)', 
                                                                                        color: '#fff', 
                                                                                        fontWeight: 700, 
                                                                                        fontSize: 12, 
                                                                                        ml: 1, 
                                                                                        boxShadow: 1
                                                                                    }} 
                                                                                />
                                                                            )}
                                                                        </Box>
                                                                    </Tooltip>
                                                                </Box>
                                                                <Typography variant="caption" color="textSecondary">{tc.id}</Typography>
                                                            </Box>
                                                        </AccordionSummary>
                                                        <AccordionDetails>
                                                            {tc.steps && (
                                                                <Box sx={{ mt: 2 }}>
                                                                    <Typography variant="body2" fontWeight="bold" sx={{ mb: 0.5 }}>Test Steps</Typography>
                                                                    <table className={styles.testCaseTable} style={{ width: '100%', background: '#fff', borderRadius: 4, boxShadow: '0 1px 4px rgba(0,0,0,0.04)', marginTop: 0 }}>
                                                                        <thead>
                                                                            <tr style={{ background: '#f0f0f7' }}>
                                                                                <th style={{ padding: '8px', fontWeight: 600 }}>S.No</th>
                                                                                <th style={{ padding: '8px', fontWeight: 600 }}>Steps</th>
                                                                                <th style={{ padding: '8px', fontWeight: 600 }}>Expected Results</th>
                                                                            </tr>
                                                                        </thead>
                                                                        <tbody>
                                                                            {parseTestSteps(tc.steps, tc.expectedResults).map((row, idx) => (
                                                                                <tr key={idx}>
                                                                                    <td style={{ padding: '8px', verticalAlign: 'top' }}>{idx + 1}</td>
                                                                                    <td style={{ padding: '8px', verticalAlign: 'top' }}>
                                                                                        <span
                                                                                            dangerouslySetInnerHTML={{
                                                                                                __html: decodeAndFormat(row.step)
                                                                                            }}
                                                                                        />
                                                                                    </td>
                                                                                    <td style={{ padding: '8px', verticalAlign: 'top' }}>
                                                                                        <span
                                                                                            dangerouslySetInnerHTML={{
                                                                                                __html: decodeAndFormat(row.expected)
                                                                                            }}
                                                                                        />
                                                                                    </td>
                                                                                </tr>
                                                                            ))}
                                                                        </tbody>
                                                                    </table>
                                                                </Box>
                                                            )}
                                                        </AccordionDetails>
                                                    </Accordion>
                                                );
                                            })}
                                        </Box>
                                    )}
                                </Box>
                            )}
                        </AccordionDetails>
                    </Accordion>
                );
            })}
        </Box>
    );
};

export { StoriesList };
export default StoriesList;
