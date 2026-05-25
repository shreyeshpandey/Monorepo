import { Dialog, DialogActions, DialogContent, DialogTitle, Box, Button, Card, CardContent, CardHeader, CircularProgress, FormControl, Grid, IconButton, InputLabel, LinearProgress, MenuItem, Paper, Select, Snackbar, TextField, Typography, Alert, Autocomplete } from '@mui/material';

import { Checkbox, ListItemText, Chip } from '@mui/material';
import {
    DataGrid,
    Toolbar,
    ExportCsv,
    ExportPrint,
    ToolbarButton,
} from '@mui/x-data-grid';
import type { GridRenderCellParams } from '@mui/x-data-grid';
import styles from './TestCaseGenerator.module.scss';
import { AddCircleOutlined, CloseOutlined, DeleteOutline, UploadRounded, AssignmentOutlined } from '@mui/icons-material';
import Tooltip from '@mui/material/Tooltip';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import SendIcon from '@mui/icons-material/Send';
import PrintIcon from '@mui/icons-material/Print';
import { useEffect, useState } from 'react';
import axios from 'axios';
import moment from 'moment';
import { FolderOpenOutlined } from '@mui/icons-material';

interface TestCaseGeneratorProps {
    handleClose: () => void;
    initialData?: {
        areaPath?: string;
        sprint?: string;
        stories?: Array<{
            id: string;
            title: string;
            description: string;
        }>;
    };
}

// Helper function to get a valid iteration path for Azure DevOps
const getValidIterationPath = (sprintValue: string, areaPath: string): string => {
    // If sprintValue looks like a Feature ID (numeric), use area path as iteration path
    if (sprintValue && /^\d+$/.test(sprintValue)) {
        // console.log('🔧 Converting Feature ID to iteration path:', sprintValue, '→', areaPath);
        return areaPath; // Use area path as iteration path for Feature-based test cases
    }
    
    // If sprintValue looks like a proper iteration path, use it
    if (sprintValue && sprintValue.includes('\\')) {
        return sprintValue;
    }
    
    // Default fallback to area path
    return areaPath || 'Main';
};

const TestCaseGenerator = ({ handleClose, initialData }: TestCaseGeneratorProps) => {
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarSeverity, setSnackbarSeverity] = useState<'success' | 'warning' | 'error' | 'info'>('info');
    const [testCaseLoader, setTestCaseLoader] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [testPlanUrl, setTestPlanUrl] = useState<string>("");
    const [manualPrompt, setManualPrompt] = useState("");
    const [areaPaths, setAreaPaths] = useState<string[]>([]);
    const [sessionMessages, setSessionMessages] = useState<any[]>([]);
    
    interface Sprint {
        id: string;
        name: string;
        path: string;
        attributes: {
            startDate?: string;
            finishDate?: string;
        };
        isCurrent?: boolean;
    }
    const [sprints, setSprints] = useState<Sprint[]>([]);
    type Story = { id: number; title: string; description: string; acceptanceCriteria?: string };
    const [stories, setStories] = useState<Story[]>([]);
    const [relatedStories, setRelatedStories] = useState<Story[]>([]);
    interface TestCase {
    id: number;
    testCaseId: string;
    title: string;
    priority: number;
    steps: string;
    expectedResult: string;
    }
    const [testCases, setTestCases] = useState<TestCase[]>([]);
    const [filters, setFilters] = useState({
        teamName: '',
        teamId: '',
        sprint: '',
        organization: 'dwyergroup',
        projectName: 'Main',
        stories: [] as string[], // Properly typed array
        relatedStories: [] as string[],
        testCaseType: 'Functional'
    });
    const [selectedAreaPath, setSelectedAreaPath] = useState('');
    const [selectedIds, setSelectedIds] = useState<number[] | Set<number> | { ids?: number[] | Set<number> } | string | number | null>([]);
    const [openPublishDialog, setOpenPublishDialog] = useState(false);
    const [loadingRelated, setLoadingRelated] = useState(false);
    const [loadingStories, setLoadingStories] = useState(false);
    const [testPlanId, setTestPlanId] = useState('');
    const [testSuiteId, setTestSuiteId] = useState('');
    const [publishProgress, setPublishProgress] = useState({ 
        isPublishing: false, 
        current: 0, 
        total: 0, 
        success: 0, 
        failed: 0,
        currentTestCase: '',
        phase: '' // 'creating', 'adding-to-suite', 'linking-story'
    });

    // Initialize with data from DeskCheck if provided
    useEffect(() => {
        if (initialData) {
            // Set area path (replaces teamName)
            if (initialData.areaPath) {
                setSelectedAreaPath(initialData.areaPath);
                setFilters(prev => ({ ...prev, teamName: initialData.areaPath || '' }));
            }
            
            // Set sprint and populate sprints dropdown (using iteration path from DeskCheck)
            if (initialData.sprint) {
                setFilters(prev => ({ ...prev, sprint: initialData.sprint || '' }));
                
                // Create a sprint entry for the dropdown to show the selected iteration path
                const sprintEntry = {
                    id: 'deskcheck-sprint',
                    name: initialData.sprint.split('\\').pop() || initialData.sprint, // Use last part of path as name
                    path: initialData.sprint,
                    attributes: {},
                    isCurrent: false
                };
                setSprints([sprintEntry]);
                // console.log('📋 Populated sprint dropdown with iteration path from DeskCheck:', sprintEntry);
            }
            
            // Convert and set stories
            if (initialData.stories && initialData.stories.length > 0) {
                const convertedStories: Story[] = initialData.stories.map(story => ({
                    id: parseInt(story.id),
                    title: story.title,
                    description: story.description,
                    acceptanceCriteria: ''
                }));
                
                setStories(convertedStories);
                
                // Auto-select the stories
                const storyDescriptions = convertedStories.map(story => story.description);
                setFilters(prev => ({ ...prev, stories: storyDescriptions }));
            }
        }
    }, [initialData]);

    // Auto-generate test cases when navigated from DeskCheck
    useEffect(() => {
        if (initialData && initialData.stories && initialData.stories.length > 0 && 
            stories.length > 0 && filters.stories.length > 0 && !testCaseLoader && testCases.length === 0) {
            // console.log('🚀 Auto-generating test cases from DeskCheck navigation...');
            setTimeout(() => {
                generateTestCase();
            }, 500); // Small delay to ensure state is updated
        }
    }, [initialData, stories, filters.stories, testCaseLoader, testCases.length]); // eslint-disable-line react-hooks/exhaustive-deps

    // Helper function to get the count of selected items
    const getSelectedCount = () => {
        // Handle null/undefined
        if (!selectedIds) {
            return 0;
        }
        
        // Handle array case (most common for DataGrid)
        if (Array.isArray(selectedIds)) {
            return selectedIds.length;
        }
        
        // Handle Set objects (some DataGrid versions use Set)
        if (selectedIds instanceof Set) {
            return selectedIds.size;
        }
        
        // Handle object-like selection models
        if (typeof selectedIds === 'object') {
            // Check if it has an 'ids' property with a Set (MUI DataGrid selection model)
            if (selectedIds.ids && selectedIds.ids instanceof Set) {
                return selectedIds.ids.size;
            }
            
            // Check if it has an 'ids' property with length
            if (selectedIds.ids && typeof selectedIds.ids.length === 'number') {
                return selectedIds.ids.length;
            }
            
            // Check if it's a Set-like object with size property
            if ('size' in selectedIds && typeof (selectedIds as { size: number }).size === 'number') {
                return (selectedIds as { size: number }).size;
            }
            
            // Check if it has a length property (array-like)
            if (Array.isArray(selectedIds)) {
                return selectedIds.length;
            }
            
            // Check if it has values() method (Map-like or Set-like)
            if (
                selectedIds &&
                typeof (selectedIds as { values: () => IterableIterator<unknown> }).values === 'function'
            ) {
                const valuesArray = Array.from((selectedIds as unknown as { values: () => IterableIterator<unknown> }).values());
                return valuesArray.length;
            }
        }
        
        // Handle primitive values
        if (typeof selectedIds === 'string' || typeof selectedIds === 'number') {
            return 1;
        }
        
        return 0;
    };

    // Get related stories using ADO relations API - automatically when single story is selected
    const getRelatedStories = async (selectedStory: Story) => {
        setLoadingRelated(true);
        const base64Pat = btoa(`:${window.env?.ADO_PAT || localStorage.getItem("pat") || ""}`);

        try {
            const response = await axios.get(`https://dev.azure.com/${filters.organization}/${filters.projectName}/_apis/wit/workitems/${selectedStory.id}?$expand=relations&api-version=7.1`, {
                headers: { Authorization: `Basic ${base64Pat}` }
            });

            const relatedIds = (response.data.relations || [])
                .filter((rel: any) => rel.rel === 'System.LinkTypes.Related')
                .map((rel: any) => rel.url.split('/').pop());

            if (relatedIds.length > 0) {
                const relatedDetails = await axios.get(
                    `https://dev.azure.com/${filters.organization}/${filters.projectName}/_apis/wit/workitems?ids=${relatedIds.join(',')}&$expand=all&api-version=7.1`,
                    { headers: { Authorization: `Basic ${base64Pat}` } }
                );

                const related = relatedDetails.data.value.map((item: any) => ({
                    id: item.id,
                    title: item.fields['System.Title'],
                    description: item.fields['System.Description'],
                    acceptanceCriteria: item.fields['Microsoft.VSTS.Common.AcceptanceCriteria'] || ''
                }));

                setRelatedStories(related);
            } else {
                setRelatedStories([]);
            }
            setLoadingRelated(false);

        } catch (err: unknown) {
            if (err && typeof err === 'object' && 'message' in err) {
                console.log((err as { message?: string }).message);
            } else {
                console.log(err);
            }
            setRelatedStories([]);
            setLoadingRelated(false);
        }
    };

    // Auto-fetch related stories when exactly one story is selected
    useEffect(() => {
        if (filters.stories.length === 1 && stories.length > 0) {
            const selectedStoryDescription = filters.stories[0];
            const selectedStory = stories.find(s => s.description === selectedStoryDescription);
            if (selectedStory) {
                getRelatedStories(selectedStory);
            }
        } else {
            // Clear related stories when not exactly one story selected
            setRelatedStories([]);
            setFilters(prev => ({ ...prev, relatedStories: [] }));
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [filters.stories, stories]);

    // Auto-fetch stories when sprint is selected (but skip if we have initialData)
    useEffect(() => {
        // Skip auto-fetching if we have initialData with stories
        if (initialData && initialData.stories && initialData.stories.length > 0) {
            // console.log('🚫 Skipping story fetch - using initialData stories');
            return;
        }
        
        if (filters.sprint && filters.teamName) {
            // console.log('📡 Auto-fetching stories for sprint:', filters.sprint);
            getStories();
        } else {
            // Clear stories when no sprint selected
            setStories([]);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [filters.sprint, filters.teamName, initialData]);

    // Helper to render chips for selected stories
    const renderChips = (selected: string[], options: Story[]) => (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, maxHeight: '100px', overflowY: 'auto', width: '100%' }}>
            {selected.map((desc, idx) => {
                const match = options.find((story) => story.description === desc);
                return (
                    <Chip
                        key={idx}
                        label={match ? `Story ${match.id}: ${match.title}` : `Story ${idx + 1}`}
                        size="small"
                        sx={{
                            backgroundColor: '#e3f2fd',
                            color: '#1976d2',
                            fontSize: '0.75rem',
                            maxWidth: '200px',
                            '& .MuiChip-label': {
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                            }
                        }}
                        onDelete={() => {
                            const newStories = selected.filter(s => s !== desc);
                            setFilters({ ...filters, stories: newStories });
                        }}
                    />
                );
            })}
        </Box>
    );

    const columns: any = [
                { field: 'testCaseId', headerName: 'Test Case Id', width: 140, editable: true, align: 'left', headerAlign: 'left', cellClassName: 'centered-cell' },
                { field: 'title', headerName: 'Test Case Name', width: 250, editable: true, align: 'left', headerAlign: 'left', cellClassName: 'centered-cell' },
                {
                    field: 'priority',
                    headerName: 'Priority',
                    width: 140,
                    editable: true,
                    align: 'left',
                    headerAlign: 'left',
                    cellClassName: 'centered-cell',
                    type: 'singleSelect',
                    valueOptions: [
                        { value: 1, label: 'Critical' },
                        { value: 2, label: 'High' },
                        { value: 3, label: 'Medium' },
                        { value: 4, label: 'Low' }
                    ],
                    renderCell: (params: GridRenderCellParams) => {
                        const priorityMap = {
                            1: { label: 'Critical', color: '#d32f2f', bg: '#ffebee' },
                            2: { label: 'High', color: '#f57c00', bg: '#fff3e0' },
                            3: { label: 'Medium', color: '#1976d2', bg: '#e3f2fd' },
                            4: { label: 'Low', color: '#388e3c', bg: '#e8f5e9' }
                        };
                        const priorityKey = Number(params.value) as 1 | 2 | 3 | 4;
                        const p = priorityMap[priorityKey] || { label: String(params.value), color: '#757575', bg: '#f5f5f5' };
                        return (
                            <Chip
                                label={p.label}
                                size="small"
                                sx={{
                                    backgroundColor: p.bg,
                                    color: p.color,
                                    fontWeight: 700,
                                    width: '100%',
                                    justifyContent: 'center',
                                    fontSize: '0.85rem',
                                }}
                            />
                        );
                    }
                },
        {
            field: 'steps',
            headerName: 'Steps',
            width: 250,
            editable: true,
            align: 'left',
            headerAlign: 'left',
            cellClassName: 'centered-cell',
            renderCell: (params: GridRenderCellParams) => (
                <Box
                    sx={{
                        whiteSpace: 'pre-line',
                        wordBreak: 'break-word',
                        lineHeight: 1.6,
                        overflowWrap: 'anywhere',
                        display: 'flex',
                        justifyContent: 'flex-start',
                        alignItems: 'center',
                        height: '100%',
                        width: '100%',
                        textAlign: 'left'
                    }}
                >
                    {params.value}
                </Box>
            )
        },
        { field: 'expectedResult', headerName: 'Expected Result', width: 270, editable: true, align: 'left', headerAlign: 'left', cellClassName: 'centered-cell' },
        {
            field: 'action', headerName: 'Action', width: 60, editable: true, align: 'left', headerAlign: 'left', cellClassName: 'centered-cell',
            renderCell: (params: GridRenderCellParams) => (
                <Button onClick={() => deleteTestCase(params.id)}><DeleteOutline /></Button>
            )
        }
    ];
    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 6 });
    
    useEffect(() => {
        const getAreaPathsAsync = async () => {
            const base64Pat = btoa(`:${window.env?.ADO_PAT || localStorage.getItem("pat") || ""}`);
            const url = `https://dev.azure.com/${filters.organization}/${filters.projectName}/_apis/wit/classificationnodes/areas?$depth=2&api-version=7.1`;

            try {
                const response = await axios.get(url, {
                    headers: { Authorization: `Basic ${base64Pat}` },
                });

                const paths: string[] = [];
                const traverse = (node: any, prefix = '') => {
                    const fullPath = prefix ? `${prefix}\\${node.name}` : node.name;
                    paths.push(fullPath);
                    if (node.children?.length) {
                        node.children.forEach((child: any) => traverse(child, fullPath));
                    }
                };

                traverse(response.data);
                
                // Sort paths alphabetically, case-insensitive
                const sortedPaths = paths.sort((a, b) => 
                    a.toLowerCase().localeCompare(b.toLowerCase())
                );
                
                setAreaPaths(sortedPaths);
            } catch (error) {
                console.error('Error fetching area paths:', error);
                setAreaPaths([]);
            }
        };
        
        getAreaPathsAsync();
    }, [filters.organization, filters.projectName]);

    // Auto-close publish dialog when publishing completes
    useEffect(() => {
        if (!publishProgress.isPublishing && publishProgress.total > 0 && openPublishDialog) {
            const isCompleteSuccess = publishProgress.success > 0 && publishProgress.failed === 0;
            const delayTime = isCompleteSuccess ? 8000 : 12000; // 8s for success, 12s for partial/errors
            
            const timer = setTimeout(() => {
                setOpenPublishDialog(false);
                setPublishProgress({ isPublishing: false, current: 0, total: 0, success: 0, failed: 0, currentTestCase: '', phase: '' });
            }, delayTime);
            return () => clearTimeout(timer);
        }
    }, [publishProgress.isPublishing, publishProgress.total, publishProgress.success, publishProgress.failed, openPublishDialog]);

    const deleteTestCase = (id: any) => {
        setTestCases(testCases.filter((row: any) => row.id !== id));
    }

    const deleteSelectedTestCase = () => {
        let idsArray: any[] = [];
        
        // Handle null/undefined
        if (!selectedIds) {
            return;
        }
        
        // Handle array case
        if (Array.isArray(selectedIds)) {
            idsArray = selectedIds;
        } 
        // Handle Set objects
        else if (selectedIds instanceof Set) {
            idsArray = Array.from(selectedIds);
        }
        // Handle object-like selection models
        else if (typeof selectedIds === 'object') {
            // Check if it has 'ids' property with a Set (MUI DataGrid selection model)
            if (selectedIds.ids && selectedIds.ids instanceof Set) {
                idsArray = Array.from(selectedIds.ids);
            }
            // Check if it has 'ids' property with an array
            else if (selectedIds.ids && Array.isArray(selectedIds.ids)) {
                idsArray = selectedIds.ids;
            }
            // Check if it has 'ids' property with length
            else if (selectedIds.ids && typeof selectedIds.ids.length === 'number') {
                idsArray = Array.from(selectedIds.ids);
            }
            // Check if it has values() method (Map-like or Set-like)
            else if (typeof selectedIds.values === 'function') {
                idsArray = Array.from(selectedIds.values());
            }
            // Check if it has a length property (array-like)
            else if (typeof selectedIds.length === 'number') {
                idsArray = Array.from(selectedIds);
            }
            // Fallback to object values
            else {
                idsArray = Object.values(selectedIds);
            }
        }
        // Handle primitive values
        else {
            idsArray = [selectedIds];
        }
        
        const remaining = testCases.filter(tc => !idsArray.includes(tc.id));
        setTestCases(remaining);
        setSelectedIds([]); // Clear selection after deletion
    }

    const getSprint = async (areaPath: any) => {
        try {
            const base64Pat = btoa(`:${window.env?.ADO_PAT || localStorage.getItem("pat") || ""}`);
            
            // Extract team name from area path (last part after the last backslash)
            const teamName = areaPath.split('\\').pop() || areaPath;
            
            const url = `https://dev.azure.com/${filters.organization}/${filters.projectName}/${teamName}/_apis/work/teamsettings/iterations?api-version=6.0`;

            const response = await axios.get(url, {
                headers: { Authorization: `Basic ${base64Pat}` }
            });

            const iterations = response.data.value;
            const currentDate = moment();

            // Filter by current year and determine current sprint
            const currentYear = moment().year();

            const filtered = iterations.filter((it: any) => {
                if (!it.attributes || !it.attributes.startDate) return false;

                const startDate = moment(it.attributes.startDate);
                return startDate.year() === currentYear;
            }).map((it: any) => {
                // Determine if this sprint is current
                const startDate = moment(it.attributes.startDate);
                const finishDate = moment(it.attributes.finishDate);
                const isCurrent = currentDate.isBetween(startDate, finishDate, 'day', '[]'); // inclusive of both dates
                
                return {
                    ...it,
                    isCurrent
                };
            });

            // Sort sprints by start date (chronological order)
            filtered.sort((a: any, b: any) => {
                return moment(a.attributes.startDate).diff(moment(b.attributes.startDate));
            });

            setSprints(filtered);

            // Auto-select current sprint if not already selected and current sprint exists
            // const currentSprint = filtered.find((sprint: any) => sprint.isCurrent);
            // if (currentSprint && !filters.sprint) {
            //     setFilters(prev => ({ ...prev, sprint: currentSprint.path }));
            // }
        } catch (err: any) {
            console.log(err?.message)
            setErrorMessage("❌ Failed to get sprint");
            setSnackbarSeverity('error');
            setSnackbarOpen(true)
        }

    }

    const getStories = async () => {
        setLoadingStories(true);
        const base64Pat = btoa(`:${window.env?.ADO_PAT || localStorage.getItem("pat") || ""}`);

        try {
            // console.log('🔍 Fetching stories with filters:', {
            //     organization: filters.organization,
            //     projectName: filters.projectName,
            //     sprint: filters.sprint,
            //     areaPath: filters.teamName
            // });

            const wiqlQuery = `
            SELECT [System.Id], [System.Title], [System.Description]
            FROM WorkItems
            WHERE 
                [System.WorkItemType] = 'User Story'
                AND [System.TeamProject] = '${filters.projectName}'
                AND [System.IterationPath] UNDER '${filters.sprint}'
                AND [System.AreaPath] UNDER '${filters.teamName}'
            ORDER BY [System.ChangedDate] DESC
            `;

            // console.log('📝 WIQL Query:', wiqlQuery);

            const wiqlResponse = await axios.post(`https://dev.azure.com/${filters.organization}/${filters.projectName}/_apis/wit/wiql?api-version=7.1`, {
                query: wiqlQuery
            }, {
                headers: {
                    Authorization: `Basic ${base64Pat}`,
                    'Content-Type': 'application/json'
                }
            });

            // console.log('📊 WIQL Response:', wiqlResponse.data);
            
            if (!wiqlResponse.data.workItems || wiqlResponse.data.workItems.length === 0) {
                // console.log('⚠️ No work items found matching the query');
                setStories([]);
                setLoadingStories(false);
                setErrorMessage("No stories found for the selected area path and sprint. Please verify the area path and sprint selection.");
                setSnackbarSeverity('warning');
                setSnackbarOpen(true);
                return;
            }

            const ids = wiqlResponse.data.workItems.map((item: any) => item.id).slice(0, 50); // Increased limit to 50
            // console.log('🔢 Found story IDs:', ids);

            if (ids.length === 0) {
                setStories([]);
                setLoadingStories(false);
                return;
            }

            const detailsResponse = await axios.get(`https://dev.azure.com/${filters.organization}/${filters.projectName}/_apis/wit/workitems?ids=${ids.join(',')}&$expand=all&api-version=7.1`, {
                headers: { 'Authorization': `Basic ${base64Pat}` }
            });

            const stories = detailsResponse.data.value.map((item: any) => ({
                id: item.id,
                title: item.fields['System.Title'],
                description: item.fields['System.Description'] || item.fields['System.Title'], // Fallback to title if no description
                acceptanceCriteria: item.fields['Microsoft.VSTS.Common.AcceptanceCriteria'] || ''
            }));
            
            // console.log('✅ Processed stories:', stories);
            setStories(stories);
            setLoadingStories(false);
        } catch (err: any) {
            setErrorMessage(`❌ Failed to get stories: ${err.response?.data?.message || err.message}`);
            setSnackbarSeverity('error');
            setSnackbarOpen(true);
            setLoadingStories(false);
        }
    }

    const generateTestCase = () => {
        setSessionMessages([]);
        setTestCases([]);
                const prompt = `
You are a Senior QA Engineer with 25+ years of experience in writing comprehensive test cases for web applications, mobile applications, APIs, and backend services.

Your task is to generate at least 8-9 detailed and comprehensive test cases based on the given User Story, Requirement, or API Description. Cover all major scenarios described.

Instructions:
- Start Test Case IDs from TC-001 and increment sequentially.
- For each Test Case, provide:
    - Test Case ID
    - Title (must start with "To verify" followed by a concise description, under 15 words)
    - Priority (integer value: 1 for critical, 2 for high, 3 for medium, 4 for low)
    - Steps to Execute (3 to 7 clear, numbered steps; each starting with an action verb)
    - Expected Result (precise, measurable system behavior)

Additional Guidelines:
- Focus ONLY on the information provided. Do not assume functionality not described.
- Avoid vague phrases like "should work" or "successfully".
- Use representative sample data if applicable (e.g., valid name, email, API endpoints, request payloads).
- Ensure grammar, spelling, and formatting are correct and professional.
- Keep steps in plain English and easy to follow.
- Generate test cases specific to the type: {test case type}. Tailor each test case to match its category (e.g., Functional, Boundary Value, Validation, etc.)

For API/Backend Stories:
- Include API endpoint testing, request/response validation, error handling, and data integrity checks
- Test different HTTP methods (GET, POST, PUT, DELETE) as applicable
- Validate status codes, response formats, and error messages
- Include authentication/authorization testing where relevant
- Test with valid and invalid payloads, edge cases, and boundary conditions
- Focus on data validation, security testing, performance edge cases
- Include database transaction testing and rollback scenarios where applicable
- Test API versioning, backward compatibility, and deprecation scenarios

IMPORTANT OUTPUT FORMAT:
Return the result in plain text with exactly 5 fields separated by "|" symbol:
Test Case ID | Title | Priority | Steps | Expected Result

One test case per line, no markdown formatting, no extra explanation text.
Ensure each line follows this exact format with 5 fields separated by "|".
`;

        // Handle multiple stories (main + related)
        let allStoryContent = '';
        const allStories = [...filters.stories, ...filters.relatedStories];
        
        allStories.forEach((storyDescription, index) => {
            const selectedStory = stories.find(story => story.description === storyDescription) ||
                                   relatedStories.find(story => story.description === storyDescription);
            const acceptance = selectedStory?.acceptanceCriteria?.trim() || '';
            
            allStoryContent += `\n\n--- User Story ${index + 1} ---\n`;
            allStoryContent += storyDescription;
            if (acceptance) {
                allStoryContent += `\n\nAcceptance Criteria:\n${acceptance}`;
            }
        });

        const completePrompt = prompt
            + `\n\nTest Case Type: ${filters.testCaseType || 'Functional'}`
            + allStoryContent;
        
        // setManualPrompt(completePrompt)
        handleGenerateTestCase(completePrompt)
    }
    const handleGenerateTestCase = async (prompt: any) => {
        let finalPrompt = prompt;

        // If the prompt is likely from the manual chatbox (and not already pre-formatted by generateTestCase)
        // we wrap it with the necessary instructions.
        if (!prompt.includes("IMPORTANT OUTPUT FORMAT")) {
            finalPrompt = `
Generate high-quality test cases based on the following requirement/story:

REQUIREMENT:
${prompt}

IMPORTANT OUTPUT FORMAT:
Return the result in plain text with exactly 5 fields separated by "|" symbol:
Test Case ID | Title | Priority | Steps | Expected Result

Each test case should be on a new line. 
Start with Test Case ID "TC-001".
Fields description:
1. Test Case ID: TC- followed by a number
2. Title: A concise title
3. Priority: High, Medium, or Low
4. Steps: Numbered steps (1. ..., 2. ...)
5. Expected Result: What happens when steps are followed

Example output line:
TC-001 | Verify Login | High | 1. Open login page 2. Enter credentials | User should be logged in
`;
        }

        try {
            setTestCaseLoader(true);
            const result = await generateTestCaseUsingNlp(finalPrompt);
            setTestCaseLoader(false);
            setTestCases((old) => [...old, ...result]);
        } catch (err: any) {
            console.log(err?.message)
            setErrorMessage("❌ Failed to generate test cases");
            setSnackbarSeverity('error');
            setSnackbarOpen(true);
            setTestCaseLoader(false);
        }
    }


    const generateTestCaseUsingNlp = async (prompt: any) => {
        const apiKey = window.env?.COHERE_API_KEY || localStorage.getItem("apiKey") || "";  // Ensure this key is set in your .env
        const bodyData = {
            model: "command-r",
            messages: [
                { role: "user", content: prompt },
            ],
            max_tokens: 4000,
            temperature: 0.3
        };

        try {

            const response = await axios.post('/testlensai/cohere',
                { apiKey, bodyData },
                {
                    headers: {
                        'Content-Type': 'application/json'
                    }
                });

            // Log the full API response for debugging
            console.log('Cohere Response:', response.data);

            const testCaseText = response.data?.message?.content?.map((part: any) => part.text || '').join('\n');

            if (!testCaseText) {
                setErrorMessage('⚠️ No test case text received from Cohere');
                setSnackbarSeverity('warning');
                setSnackbarOpen(true)
            }

            // Parse the received text and return structured data
            const testCases = parseTestCases(testCaseText);
            return testCases; // Send structured data to frontend

        } catch (error: any) {
            console.error('Error with Cohere:', error.message);
            throw new Error('Cohere API error');
        }
    }

    // AI Generation logic now uses Cohere via server proxy.

    // Parse the response from Cohere into structured test case objects
    const parseTestCases = (testCaseText: any) => {
        const testCases: any[] = [];
        if (!testCaseText || typeof testCaseText !== 'string') {
            console.error('❌ Invalid test case text received:', testCaseText);
            return testCases;
        }
        // Split by newlines and filter for rows containing exactly 5 fields separated by '|'
        const lines = testCaseText.split('\n').filter((line: any) => {
            const fields = line.split('|');
            return line.trim() && fields.length === 5 && fields[0].trim().startsWith('TC-');
        });
        lines.forEach((line: any, idx: number) => {
            const fields = line.split('|').map((field: any) => field.trim());
            if (fields.length === 5 && fields[0].startsWith('TC-')) {
                const [testCaseId, title, priority, steps, expectedResult] = fields;
                let priorityNum = 2;
                if (priority && !isNaN(Number(priority))) {
                    priorityNum = Math.max(1, Math.min(4, Number(priority)));
                }
                testCases.push({
                    id: idx,
                    testCaseId: testCaseId || `TC-${String(idx + 1).padStart(3, '0')}`,
                    title: title || 'Test Case Title',
                    priority: priorityNum,
                    steps: (steps || '').replace(/\s*(\d+)\.\s*/g, '\n$1.').trim(),
                    expectedResult: expectedResult || 'Expected result'
                });
            }
        });
        return testCases;
    };

    const handlePublishToADO = async () => {
        const base64Pat = btoa(`:${localStorage.getItem("pat") || window.env?.ADO_PAT || ""}`);
        
        // Handle different types of selectedIds (array, GridRowSelectionModel, etc.)
        let idsArray: any[] = [];
        
        // Handle null/undefined
        if (!selectedIds) {
            idsArray = [];
        }
        // Handle array case
        else if (Array.isArray(selectedIds)) {
            idsArray = selectedIds;
        } 
        // Handle Set objects
        else if (selectedIds instanceof Set) {
            idsArray = Array.from(selectedIds);
        }
        // Handle object-like selection models
        else if (typeof selectedIds === 'object') {
            // Check if it has 'ids' property with a Set (MUI DataGrid selection model)
            if (selectedIds.ids && selectedIds.ids instanceof Set) {
                idsArray = Array.from(selectedIds.ids);
            }
            // Check if it has 'ids' property with an array
            else if (selectedIds.ids && Array.isArray(selectedIds.ids)) {
                idsArray = selectedIds.ids;
            }
            // Check if it has 'ids' property with length
            else if (selectedIds.ids && typeof selectedIds.ids.length === 'number') {
                idsArray = Array.from(selectedIds.ids);
            }
            // Check if it has values() method (Map-like or Set-like)
            else if (typeof selectedIds.values === 'function') {
                idsArray = Array.from(selectedIds.values());
            }
            // Check if it has a length property (array-like)
            else if (typeof selectedIds.length === 'number') {
                idsArray = Array.from(selectedIds);
            }
            // Fallback to object values
            else {
                idsArray = Object.values(selectedIds);
            }
        }
        // Handle primitive values
        else {
            idsArray = [selectedIds];
        }

        // console.log('Publishing test cases with IDs:', idsArray);
        // console.log('Test Plan ID:', testPlanId);
        // console.log('Test Suite ID:', testSuiteId);

        // Validate required data
        if (!testPlanId || !testSuiteId) {
            setErrorMessage('⚠️ Test Plan ID and Test Suite ID are required');
            setSnackbarSeverity('warning');
            setSnackbarOpen(true);
            return;
        }

        if (idsArray.length === 0) {
            setErrorMessage('⚠️ Please select test cases to publish');
            setSnackbarSeverity('warning');
            setSnackbarOpen(true);
            return;
        }

        // Always get the latest state from testCases (including inline edits)
        const updatedTestCases = testCases.filter(tc => idsArray.includes(tc.id));

        if (updatedTestCases.length === 0) {
            setErrorMessage('⚠️ No valid test cases found to publish');
            setSnackbarSeverity('warning');
            setSnackbarOpen(true);
            return;
        }
        
        // Initialize progress tracking
        setPublishProgress({ 
            isPublishing: true, 
            current: 0, 
            total: updatedTestCases.length, 
            success: 0, 
            failed: 0,
            currentTestCase: '',
            phase: 'initializing'
        });

        let successCount = 0;
        let errorCount = 0;

        for (const testCase of updatedTestCases) {
            // console.log("🔁 Publishing test case:", testCase);
            
            // Construct area path safely - use the selected area path directly
            let areaPath = 'Main';
            try {
                if (filters.teamName) {
                    // Use the area path directly as it's already the full path
                    areaPath = filters.teamName;
                    // console.log('Using area path:', areaPath);
                }
            } catch (pathError) {
                console.warn('Using default area path due to error:', pathError);
                areaPath = 'Main';
            }
            
            // Update current test case details (without incrementing current yet)
            setPublishProgress(prev => ({ 
                ...prev, 
                currentTestCase: testCase.title || 'Unknown Test Case',
                phase: 'validating'
            }));

            try {
                // Validate test case data
                if (!testCase.title || !testCase.steps || !testCase.expectedResult) {
                    console.error('Missing required test case data:', testCase);
                    setErrorMessage(`❌ Test case "${testCase.title || 'Unknown'}" is missing required fields`);
                    setSnackbarSeverity('error');
                    setSnackbarOpen(true);
                    errorCount++;
                    setPublishProgress(prev => ({ ...prev, current: prev.current + 1, failed: prev.failed + 1 }));
                    continue;
                }

                // Update phase to creating
                setPublishProgress(prev => ({ ...prev, phase: 'creating' }));

                // 1. Create Test Case Work Item
                const createUrl = `https://dev.azure.com/${filters.organization}/${filters.projectName}/_apis/wit/workitems/$Test%20Case?api-version=7.1-preview.3`;
                
                // Clean and validate the data - handle various data types
                const titleValue = String(testCase.title || '').trim();
                const stepsValue = String(testCase.steps || '').trim();
                const expectedResultValue = String(testCase.expectedResult || '').trim();

                // Validate cleaned data
                if (!titleValue || !stepsValue || !expectedResultValue) {
                    console.error('Empty required fields after cleaning:', { titleValue, stepsValue, expectedResultValue });
                    errorCount++;
                    setPublishProgress(prev => ({ ...prev, current: prev.current + 1, failed: prev.failed + 1 }));
                    continue;
                }

                // Escape HTML/XML entities properly
                const escapeXml = (str: string) => {
                    return str
                        .replace(/&/g, '&amp;')
                        .replace(/</g, '&lt;')
                        .replace(/>/g, '&gt;')
                        .replace(/"/g, '&quot;')
                        .replace(/'/g, '&#39;');
                };

                // Build the test case steps in the correct ADO format
                // Split the steps string into individual steps and create separate ActionStep nodes
                const stepsArray = stepsValue
                    .split(/\r?\n/)
                    // Strip leading numbering like: "1.", "1)", "1 -", "1:", with optional whitespace
                    .map(s => s.replace(/^\s*\d+[.)\-:]?\s*/, '').trim())
                    .filter(Boolean);

                const stepNodes = stepsArray.map((action, idx) => {
                    // Put expected result on the FIRST step only, others blank
                    const expectedForStep = idx === 0 ? expectedResultValue : '';
                    return `  <step id="${idx + 1}" type="ActionStep">\n` +
                           `    <parameterizedString isformatted="true">${escapeXml(action)}</parameterizedString>\n` +
                           `    <parameterizedString isformatted="true">${escapeXml(expectedForStep)}</parameterizedString>\n` +
                           `  </step>`;
                }).join('\n');

                const stepsXml = `<steps id="0" last="${Math.max(stepsArray.length, 1)}">\n` +
                                 (stepNodes || `  <step id="1" type="ActionStep">\n    <parameterizedString isformatted="true">${escapeXml(stepsValue)}</parameterizedString>\n    <parameterizedString isformatted="true">${escapeXml(expectedResultValue)}</parameterizedString>\n  </step>`) +
                                 `\n</steps>`;

                // Build the payload with proper error handling
                const payload = [
                    { 
                        op: 'add', 
                        path: '/fields/System.Title', 
                        value: titleValue 
                    },
                    {
                        op: 'add',
                        path: '/fields/System.AreaPath',
                        value: areaPath
                    },
                    {
                        op: 'add',
                        path: '/fields/System.IterationPath',
                        value: getValidIterationPath(filters.sprint, areaPath)
                    },
                    {
                        op: 'add',
                        path: '/fields/Microsoft.VSTS.TCM.Steps',
                        value: stepsXml
                    },
                    {
                        op: 'add',
                        path: '/fields/Microsoft.VSTS.Common.Priority',
                        value: typeof testCase.priority === 'number' ? testCase.priority : 3
                    }
                ];

                // Add tags only if they're supported
                try {
                    payload.push({
                        op: 'add',
                        path: '/fields/System.Tags',
                        value: 'TestLensAIGenerated'
                    });
                } catch {
                    console.warn('Skipping tags due to potential field restrictions');
                }

                // console.log('Payload for test case creation:', JSON.stringify(payload, null, 2));
                // console.log('Area path being used:', areaPath);
                // console.log('Sprint being used:', filters.sprint);

                const createRes = await axios.post(createUrl, payload, {
                    headers: {
                        Authorization: `Basic ${base64Pat}`,
                        'Content-Type': 'application/json-patch+json',
                    },
                    timeout: 30000 // 30 second timeout
                });

                const newTestCaseId = createRes.data.id;
                // console.log('✅ Created test case with ID:', newTestCaseId);

                // 2. Add to Test Suite (try-catch for graceful failure)
                setPublishProgress(prev => ({ ...prev, phase: 'adding-to-suite' }));
                try {
                    const addToSuiteUrl = `https://dev.azure.com/${filters.organization}/${filters.projectName}/_apis/test/Plans/${testPlanId}/suites/${testSuiteId}/testcases/${newTestCaseId}?api-version=7.1-preview.3`;

                    await axios.post(addToSuiteUrl, {}, {
                        headers: {
                            Authorization: `Basic ${base64Pat}`,
                            'Content-Type': 'application/json'
                        },
                        timeout: 30000
                    });

                    // console.log('✅ Added test case to test suite successfully');
                } catch (suiteError: any) {
                    console.error('⚠️ Failed to add to test suite:', suiteError?.response?.data || suiteError.message);
                    // Continue - test case was created successfully
                }

                // 3. Link test case to user story (try-catch for graceful failure)
                setPublishProgress(prev => ({ ...prev, phase: 'linking-story' }));
                try {
                    if (filters.stories && filters.stories.length > 0) {
                        const selectedStory = stories.find(story => 
                            filters.stories.includes(story.description)
                        );
                        
                        if (selectedStory) {
                            const relationUrl = `https://dev.azure.com/${filters.organization}/${filters.projectName}/_apis/wit/workitems/${selectedStory.id}?api-version=7.1`;
                            const relationPayload = [
                                {
                                    op: "add",
                                    path: "/relations/-",
                                    value: {
                                        rel: "Microsoft.VSTS.Common.TestedBy-Forward",
                                        url: `https://dev.azure.com/${filters.organization}/${filters.projectName}/_apis/wit/workitems/${newTestCaseId}`,
                                        attributes: {
                                            comment: "This User Story is tested by the linked Test Case"
                                        }
                                    }
                                }
                            ];

                            await axios.patch(relationUrl, relationPayload, {
                                headers: {
                                    Authorization: `Basic ${base64Pat}`,
                                    'Content-Type': 'application/json-patch+json'
                                },
                                timeout: 30000
                            });

                            // console.log('✅ Linked test case to user story successfully');
                        }
                    }
                } catch (linkError: any) {
                    console.error('⚠️ Failed to link to user story:', linkError?.response?.data || linkError.message);
                    // Continue - test case was created successfully
                }

                successCount++;
                setPublishProgress(prev => ({ ...prev, current: prev.current + 1, success: prev.success + 1, phase: 'completed' }));
                // console.log(`✅ Successfully published test case #${newTestCaseId}: ${titleValue}`);

            } catch (err: any) {
                console.error('❌ Failed to publish test case:', testCase.title, err);
                console.error('Full error object:', err);
                console.error('Error response:', err?.response?.data);
                console.error('Error status:', err?.response?.status);
                console.error('Error headers:', err?.response?.headers);
                console.error('Used area path:', areaPath);
                console.error('Used sprint:', filters.sprint);
                
                errorCount++;
                setPublishProgress(prev => ({ ...prev, current: prev.current + 1, failed: prev.failed + 1 }));
                
                let errorDetail = 'Unknown error';
                if (err?.response?.data) {
                    if (err.response.data.message) {
                        errorDetail = err.response.data.message;
                    } else if (err.response.data.value?.Message) {
                        errorDetail = err.response.data.value.Message;
                    } else if (typeof err.response.data === 'string') {
                        errorDetail = err.response.data;
                    } else {
                        errorDetail = JSON.stringify(err.response.data);
                    }
                } else if (err.message) {
                    errorDetail = err.message;
                }
                
                console.error('Processed error detail:', errorDetail);
                
                // Don't break the loop - continue with next test case
                continue;
            }
        }

        // Complete publishing and show final results
        setPublishProgress(prev => ({ 
            ...prev, 
            isPublishing: false, 
            phase: 'completed',
            currentTestCase: ''
        }));
        
        // Generate Test Plan URL for successful publishes (for dialog integration)
        const testPlanUrl = successCount > 0 ? 
            `https://dev.azure.com/${filters.organization}/${filters.projectName}/_testPlans/define?planId=${testPlanId}&suiteId=${testSuiteId}` : 
            '';
        
        // Store Test Plan URL for dialog integration
        if (successCount > 0 && testPlanUrl) {
            // console.log('🔗 Test Plan URL:', testPlanUrl);
            setTestPlanUrl(testPlanUrl);
        }
        
        // Close dialog with appropriate timing based on results
        if (successCount > 0 || errorCount > 0) {
            const isCompleteSuccess = successCount > 0 && errorCount === 0;
            const delayTime = isCompleteSuccess ? 8000 : 12000; // 8s for success, 12s for partial/errors
            
            setTimeout(() => {
                setOpenPublishDialog(false);
                // Reset progress after dialog closes
                setTimeout(() => {
                    setPublishProgress({ 
                        isPublishing: false, 
                        current: 0, 
                        total: 0, 
                        success: 0, 
                        failed: 0,
                        currentTestCase: '',
                        phase: ''
                    });
                }, 500);
            }, delayTime);
        }
    };

    const CustomToolbar = () => {

        return (
            <Toolbar style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography>{testCaseLoader ? "Generating Test Case using AI" : "Generated AI Powered Test Cases"}</Typography>
                <Paper>
                    <Tooltip title="Delete">
                        <Button
                            variant="contained"
                            size="small"
                            color="primary"
                            disabled={getSelectedCount() === 0}
                            onClick={() => deleteSelectedTestCase()}
                            startIcon={<DeleteOutline />}
                            style={{ marginRight: 10 }}
                        >
                            Delete
                        </Button>
                    </Tooltip>
                    <Tooltip title="Publish to ADO">
                        <Button
                            variant="contained"
                            size="small"
                            color="primary"
                            disabled={getSelectedCount() === 0 || publishProgress.isPublishing}
                            onClick={() => setOpenPublishDialog(true)}
                            startIcon={publishProgress.isPublishing ? <CircularProgress size="16px" /> : <UploadRounded />}
                            style={{ marginRight: 10 }}
                        >
                            {publishProgress.isPublishing 
                                ? `Publishing ${publishProgress.current}/${publishProgress.total}...` 
                                : `Publish (${getSelectedCount()})`}
                        </Button>
                    </Tooltip>
                    <Tooltip title="Download as CSV">
                        <ExportCsv render={<ToolbarButton />}>
                            <FileDownloadIcon fontSize="small" />
                        </ExportCsv>
                    </Tooltip>
                    <Tooltip title="Print">
                        <ExportPrint render={<ToolbarButton />}>
                            <PrintIcon fontSize="small" />
                        </ExportPrint>
                    </Tooltip>
                </Paper>
            </Toolbar>
        );
    }

    // Updated test case types dropdown options
    const testCaseTypes = [
        'All',
        'Functional',
        'Boundary Value',
        'Positive',
        'Negative',
        'Error Handling',
        'Edge Case',
        'Exploratory',
        'UI/UX',
    ];

        // Handler to clear all filters and related state
        const handleClearFilters = () => {
            setFilters({
                teamName: '',
                teamId: '',
                sprint: '',
                organization: 'dwyergroup',
                projectName: 'Main',
                stories: [],
                relatedStories: [],
                testCaseType: 'Functional'
            });
            setSelectedAreaPath('');
            setStories([]);
            setRelatedStories([]);
        };

    return (
        <Box className={styles.container}>
            <Grid container spacing={2}>
                <Grid size={{ xs: 12 }}>
                    <Card className={styles.pageTitleCard}>
                        <CardHeader
                            className={styles.pageTitle}
                            title={
                                <div className={styles.pageHeader}>
                                    <div className={styles.title}>
                                        <AddCircleOutlined />
                                        <span className={styles.headerText}>Ask AI - Generate Test Cases</span>
                                    </div>
                                    <IconButton className={styles.closeBtn} onClick={handleClose} size="small">
                                        <CloseOutlined />
                                    </IconButton>
                                </div>
                            }
                        />
                        <CardContent className={styles.pageContent}>
                            <Grid container spacing={2} height={'100%'}>
                                <Grid size={{ xs: 3 }} className={styles.querySection}>
                                    {/* <FormControl fullWidth size='small' className={styles.formControl}>
                                        <TextField disabled label="Organization" size='small' id='organizationName' placeholder='NBLY' value={filters.organization} onChange={(e) => setFilters({ ...filters, organization: e.target.value })} />
                                    </FormControl>
                                    <FormControl fullWidth size='small' className={styles.formControl}>
                                        <TextField disabled label="Project" size='small' id='projectName' placeholder='QATeam' value={filters.projectName} onChange={(e) => setFilters({ ...filters, projectName: e.target.value })} />
                                    </FormControl> */}
                                    {areaPaths?.length > 0 ? (
                                        <FormControl fullWidth size='small' className={styles.formControl}>
                                            <Autocomplete
                                                options={areaPaths}
                                                value={selectedAreaPath || null}
                                                onChange={(_, value) => {
                                                    setSelectedAreaPath(value || '');
                                                    setFilters({ ...filters, teamName: value || '', teamId: value || '', sprint: '', stories: [], relatedStories: [] });
                                                    setStories([]);
                                                    setRelatedStories([]);
                                                    getSprint(value || '');
                                                }}
                                                renderInput={(params) => {
                                                    const isSelected = Boolean(selectedAreaPath);
                                                    return (
                                                        <TextField
                                                            {...params}
                                                            label="Area Path"
                                                            variant="outlined"
                                                            InputProps={{
                                                                ...params.InputProps,
                                                                startAdornment: (
                                                                    <FolderOpenOutlined color={isSelected ? 'primary' : 'disabled'} fontSize="small" style={{ marginRight: 8 }} />
                                                                ),
                                                                endAdornment: (
                                                                    <>
                                                                        {isSelected && <span style={{ marginLeft: 6, color: '#1976d2', fontWeight: 700 }}>●</span>}
                                                                        {params.InputProps.endAdornment}
                                                                    </>
                                                                ),
                                                                style: isSelected ? { color: '#1976d2', fontWeight: 700, fontSize: '0.85rem', fontFamily: 'Roboto, Arial, sans-serif' } : { fontSize: '0.85rem', fontFamily: 'Roboto, Arial, sans-serif' },
                                                            }}
                                                        />
                                                    );
                                                }}
                                                renderOption={(props, option, { selected }) => (
                                                    <li {...props} style={{
                                                        background: selected ? '#f0f7ff' : '#fff',
                                                        borderLeft: selected ? '4px solid #1976d2' : '4px solid transparent',
                                                        minHeight: 44,
                                                        paddingTop: 6,
                                                        paddingBottom: 6,
                                                        width: '100%',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: 8,
                                                        minWidth: 0,
                                                    }}>
                                                        <FolderOpenOutlined color={selected ? 'primary' : 'disabled'} fontSize="small" style={{ marginRight: 8 }} />
                                                        <Typography variant="body2" noWrap sx={{ fontWeight: selected ? 700 : 400, color: selected ? '#1976d2' : 'inherit', flex: 1, minWidth: 0, width: '100%', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', display: 'block' }}>{option}</Typography>
                                                        {selected && <span style={{ marginLeft: 6, color: '#1976d2', fontWeight: 700 }}>●</span>}
                                                    </li>
                                                )}
                                                getOptionLabel={(option) => option}
                                                isOptionEqualToValue={(option, value) => option === value}
                                                disableClearable
                                            />
                                        </FormControl>
                                    ) : <></>}
                                    {sprints?.length > 0 ? (
                                        <FormControl fullWidth size='small' className={styles.formControl}>
                                            <Autocomplete
                                                options={sprints}
                                                value={sprints.find(sp => sp.path === filters.sprint) || null}
                                                onChange={(_, value) => {
                                                    setFilters({ ...filters, sprint: value?.path || '', stories: [], relatedStories: [] });
                                                    setRelatedStories([]);
                                                }}
                                                getOptionLabel={(option) => option.name}
                                                renderInput={(params) => {
                                                    const selectedSprint = sprints.find(sp => sp.path === filters.sprint);
                                                    const isSelected = Boolean(selectedSprint);
                                                    return (
                                                        <TextField
                                                            {...params}
                                                            label="Sprint"
                                                            variant="outlined"
                                                            InputProps={{
                                                                ...params.InputProps,
                                                                startAdornment: (
                                                                    <AssignmentOutlined color={isSelected ? 'primary' : 'disabled'} fontSize="small" style={{ marginRight: 8 }} />
                                                                ),
                                                                endAdornment: (
                                                                    <>
                                                                        {isSelected && <span style={{ marginLeft: 6, color: '#1976d2', fontWeight: 700 }}>●</span>}
                                                                        {selectedSprint?.isCurrent && (
                                                                            <Chip 
                                                                                label="Current" 
                                                                                size="small"
                                                                                sx={{
                                                                                    backgroundColor: '#4caf50',
                                                                                    color: 'white',
                                                                                    fontWeight: 'bold',
                                                                                    fontSize: '0.65rem',
                                                                                    height: '18px',
                                                                                    marginLeft: 6,
                                                                                    '& .MuiChip-label': {
                                                                                        padding: '0 4px'
                                                                                    }
                                                                                }}
                                                                            />
                                                                        )}
                                                                        {params.InputProps.endAdornment}
                                                                    </>
                                                                ),
                                                                style: isSelected ? { color: '#1976d2', fontWeight: 700, fontSize: '0.85rem', fontFamily: 'Roboto, Arial, sans-serif' } : { fontSize: '0.85rem', fontFamily: 'Roboto, Arial, sans-serif' },
                                                            }}
                                                        />
                                                    );
                                                }}
                                                renderOption={(props, option, { selected }) => (
                                                    <li {...props} style={{
                                                        background: selected ? '#f0f7ff' : '#fff',
                                                        borderLeft: selected ? '4px solid #1976d2' : '4px solid transparent',
                                                        minHeight: 44,
                                                        paddingTop: 6,
                                                        paddingBottom: 6,
                                                        width: '100%',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: 8,
                                                        minWidth: 0,
                                                    }}>
                                                        <AssignmentOutlined color={selected ? 'primary' : 'disabled'} fontSize="small" style={{ marginRight: 8 }} />
                                                        <Typography variant="body2" noWrap sx={{ fontWeight: selected ? 700 : 400, color: selected ? '#1976d2' : 'inherit', flex: 1, minWidth: 0, width: '100%', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', display: 'block' }}>{option.name}</Typography>
                                                        {option.isCurrent && (
                                                            <Chip 
                                                                label="Current" 
                                                                size="small"
                                                                sx={{
                                                                    backgroundColor: '#4caf50',
                                                                    color: 'white',
                                                                    fontWeight: 'bold',
                                                                    fontSize: '0.7rem',
                                                                    height: '20px',
                                                                    marginLeft: 6,
                                                                    '& .MuiChip-label': {
                                                                        padding: '0 6px'
                                                                    }
                                                                }}
                                                            />
                                                        )}
                                                        {selected && <span style={{ marginLeft: 6, color: '#1976d2', fontWeight: 700 }}>●</span>}
                                                    </li>
                                                )}
                                                disableClearable
                                            />
                                        </FormControl>
                                    ) : <></>}
                                    {loadingStories && (
                                        <Box sx={{ 
                                            display: 'flex', 
                                            alignItems: 'center', 
                                            gap: 1, 
                                            py: 1,
                                            justifyContent: 'center'
                                        }}>
                                            <CircularProgress size={16} />
                                            <Typography variant="body2" color="text.secondary">
                                                Fetching stories...
                                            </Typography>
                                        </Box>
                                    )}
                                    {stories?.length > 0 ? (
                                        <>
                                            <FormControl fullWidth size='small' className={styles.formControl}>
                                                <InputLabel id="selectStoryLabel" shrink={true} sx={{ fontSize: '0.85rem', fontFamily: 'Roboto, Arial, sans-serif', color: filters.stories.length > 0 ? '#1976d2' : undefined }}>
                                                    Stories (Multiple)
                                                </InputLabel>
                                                <Select
                                                    labelId="select-story"
                                                    id="storySelect"
                                                    multiple
                                                    value={filters.stories}
                                                    label="Stories (Multiple)"
                                                    onChange={(e) => setFilters({ ...filters, stories: typeof e.target.value === 'string' ? [e.target.value] : e.target.value })}
                                                    renderValue={(selected) => {
                                                        if (selected.length === 0) {
                                                            return <span style={{ fontSize: '0.85rem', fontFamily: 'Roboto, Arial, sans-serif' }}>Select one or more stories...</span>;
                                                        }
                                                        return (
                                                            <span style={{ fontSize: '0.85rem', fontFamily: 'Roboto, Arial, sans-serif', color: '#1976d2', fontWeight: 700, display: 'flex', alignItems: 'center' }}>
                                                                {`${selected.length} stor${selected.length === 1 ? 'y' : 'ies'} selected`}
                                                                <span style={{ marginLeft: 6, color: '#1976d2', fontWeight: 700, alignSelf: 'center' }}>●</span>
                                                            </span>
                                                        );
                                                    }}
                                                    displayEmpty
                                                    MenuProps={{
                                                        PaperProps: {
                                                            style: {
                                                                maxHeight: 300,
                                                            },
                                                        },
                                                    }}
                                                    sx={{ fontSize: '0.85rem', fontFamily: 'Roboto, Arial, sans-serif', color: filters.stories.length > 0 ? '#1976d2' : undefined, fontWeight: filters.stories.length > 0 ? 700 : 400 }}
                                                >
                                                    {stories.map((story: any) => (
                                                        <MenuItem key={story.id} value={story.description}>
                                                            <Checkbox 
                                                                checked={filters.stories.includes(story.description)}
                                                                size="small"
                                                            />
                                                            <ListItemText 
                                                                primary={`User Story ${story.id}: ${story.title}`}
                                                                sx={{ 
                                                                    '& .MuiListItemText-primary': { fontSize: '0.85rem', fontFamily: 'Roboto, Arial, sans-serif', color: filters.stories.includes(story.description) ? '#1976d2' : undefined, fontWeight: filters.stories.includes(story.description) ? 700 : 400 }
                                                                }}
                                                            />
                                                            {filters.stories.includes(story.description) && <span style={{ marginLeft: 'auto', color: '#1976d2', fontWeight: 700 }}>●</span>}
                                                        </MenuItem>
                                                    ))}
                                                </Select>
                                            </FormControl>

                                            {/* Render selected stories as chips */}
                                            {filters.stories.length > 0 && (
                                                <Box sx={{ mt: 1, mb: 1 }}>
                                                    <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
                                                        Selected Stories ({filters.stories.length}):
                                                    </Typography>
                                                    {renderChips(filters.stories, stories)}
                                                </Box>
                                            )}
                                            
                                            {/* Related Stories Dropdown - Only show when exactly one story is selected */}
                                            {filters.stories.length === 1 && relatedStories.length > 0 && (
                                                <FormControl fullWidth size='small' className={styles.formControl}>
                                                    <InputLabel id="selectRelatedStoryLabel" shrink={true} sx={{ fontSize: '0.85rem', fontFamily: 'Roboto, Arial, sans-serif', color: filters.relatedStories.length > 0 ? '#1976d2' : undefined }}>
                                                        Related Stories (Optional)
                                                    </InputLabel>
                                                    <Select
                                                        labelId="select-related-story"
                                                        id="relatedStorySelect"
                                                        multiple
                                                        value={filters.relatedStories}
                                                        label="Related Stories (Optional)"
                                                        onChange={(e) => setFilters({ ...filters, relatedStories: typeof e.target.value === 'string' ? [e.target.value] : e.target.value })}
                                                        renderValue={(selected) => {
                                                            if (selected.length === 0) {
                                                                return <span style={{ fontSize: '0.85rem', fontFamily: 'Roboto, Arial, sans-serif' }}>Select related stories (optional)...</span>;
                                                            }
                                                            return (
                                                                <span style={{ fontSize: '0.85rem', fontFamily: 'Roboto, Arial, sans-serif', color: '#1976d2', fontWeight: 700, display: 'flex', alignItems: 'center' }}>
                                                                    {`${selected.length} related stories selected`}
                                                                    <span style={{ marginLeft: 6, color: '#1976d2', fontWeight: 700, alignSelf: 'center' }}>●</span>
                                                                </span>
                                                            );
                                                        }}
                                                        displayEmpty
                                                        MenuProps={{
                                                            PaperProps: {
                                                                style: {
                                                                    maxHeight: 300,
                                                                },
                                                            },
                                                        }}
                                                        disabled={loadingRelated}
                                                        sx={{ fontSize: '0.85rem', fontFamily: 'Roboto, Arial, sans-serif', color: filters.relatedStories.length > 0 ? '#1976d2' : undefined, fontWeight: filters.relatedStories.length > 0 ? 700 : 400 }}
                                                    >
                                                        {relatedStories.map((story: any) => (
                                                            <MenuItem key={story.id} value={story.description}>
                                                                <Checkbox 
                                                                    checked={filters.relatedStories.includes(story.description)}
                                                                    size="small"
                                                                />
                                                                <ListItemText 
                                                                    primary={`User Story ${story.id}: ${story.title}`}
                                                                    sx={{ 
                                                                        '& .MuiListItemText-primary': { fontSize: '0.85rem', fontFamily: 'Roboto, Arial, sans-serif', color: filters.relatedStories.includes(story.description) ? '#1976d2' : undefined, fontWeight: filters.relatedStories.includes(story.description) ? 700 : 400 }
                                                                    }}
                                                                />
                                                                {filters.relatedStories.includes(story.description) && <span style={{ marginLeft: 'auto', color: '#1976d2', fontWeight: 700 }}>●</span>}
                                                            </MenuItem>
                                                        ))}
                                                    </Select>
                                                </FormControl>
                                            )}

                                            {/* Render selected related stories as chips */}
                                            {filters.relatedStories.length > 0 && (
                                                <Box sx={{ mt: 1, mb: 1 }}>
                                                    <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
                                                        Selected Related Stories ({filters.relatedStories.length}):
                                                    </Typography>
                                                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, maxHeight: '100px', overflowY: 'auto', width: '100%' }}>
                                                        {filters.relatedStories.map((desc, idx) => {
                                                            const match = relatedStories.find((story) => story.description === desc);
                                                            return (
                                                                <Chip
                                                                    key={idx}
                                                                    label={match ? `Related Story ${match.id}: ${match.title}` : `Related Story ${idx + 1}`}
                                                                    size="small"
                                                                    sx={{
                                                                        backgroundColor: '#f3e5f5',
                                                                        color: '#7b1fa2',
                                                                        fontSize: '0.75rem',
                                                                        maxWidth: '200px',
                                                                        '& .MuiChip-label': {
                                                                            whiteSpace: 'nowrap',
                                                                            overflow: 'hidden',
                                                                            textOverflow: 'ellipsis',
                                                                        }
                                                                    }}
                                                                    onDelete={() => {
                                                                        const newRelatedStories = filters.relatedStories.filter(s => s !== desc);
                                                                        setFilters({ ...filters, relatedStories: newRelatedStories });
                                                                    }}
                                                                />
                                                            );
                                                        })}
                                                    </Box>
                                                </Box>
                                            )}

                                            {/* Loading indicator for related stories */}
                                            {filters.stories.length === 1 && loadingRelated && (
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                                    <CircularProgress size="16px" />
                                                    <Typography variant="caption" color="text.secondary">
                                                        Loading related stories...
                                                    </Typography>
                                                </Box>
                                            )}

                                            {/* Test Case Type Dropdown */}
                                            <FormControl fullWidth size='small' className={styles.formControl}>
                                                <InputLabel id="selectTestCaseTypeLabel" sx={{ fontSize: '0.85rem', fontFamily: 'Roboto, Arial, sans-serif', color: filters.testCaseType && filters.testCaseType !== 'Functional' ? '#1976d2' : undefined }}>
                                                    Test Case Type
                                                </InputLabel>
                                                <Select
                                                    labelId="select-test-case-type"
                                                    id="testCaseTypeSelect"
                                                    value={filters.testCaseType}
                                                    label="Test Case Type"
                                                    onChange={(e) => setFilters({ ...filters, testCaseType: e.target.value })}
                                                    renderValue={(selected) => {
                                                        if (!selected || selected === 'Functional') {
                                                            return (
                                                                <span style={{ fontSize: '0.85rem', fontFamily: 'Roboto, Arial, sans-serif', color: '#1976d2', fontWeight: 700, display: 'flex', alignItems: 'center' }}>
                                                                    Functional
                                                                    <span style={{ marginLeft: 6, color: '#1976d2', fontWeight: 700, alignSelf: 'center' }}>●</span>
                                                                </span>
                                                            );
                                                        }
                                                        return (
                                                            <span style={{ fontSize: '0.85rem', fontFamily: 'Roboto, Arial, sans-serif', color: '#1976d2', fontWeight: 700, display: 'flex', alignItems: 'center' }}>
                                                                {selected}
                                                                <span style={{ marginLeft: 6, color: '#1976d2', fontWeight: 700, alignSelf: 'center' }}>●</span>
                                                            </span>
                                                        );
                                                    }}
                                                    sx={{ fontSize: '0.85rem', fontFamily: 'Roboto, Arial, sans-serif', color: filters.testCaseType && filters.testCaseType !== 'Functional' ? '#1976d2' : undefined, fontWeight: filters.testCaseType && filters.testCaseType !== 'Functional' ? 700 : 400 }}
                                                >
                                                    {testCaseTypes.map((type) => (
                                                        <MenuItem key={type} value={type} sx={{ fontSize: '0.85rem', fontFamily: 'Roboto, Arial, sans-serif', color: filters.testCaseType === type ? '#1976d2' : undefined, fontWeight: filters.testCaseType === type ? 700 : 400, display: 'flex', alignItems: 'center' }}>
                                                            {type}
                                                            {filters.testCaseType === type && <span style={{ marginLeft: 'auto', color: '#1976d2', fontWeight: 700 }}>●</span>}
                                                        </MenuItem>
                                                    ))}
                                                </Select>
                                            </FormControl>
                                        </>
                                    ) : filters.sprint && !loadingStories ? (
                                        <Box sx={{ 
                                            display: 'flex', 
                                            alignItems: 'center', 
                                            gap: 1, 
                                            py: 2,
                                            justifyContent: 'center'
                                        }}>
                                            <Typography variant="body2" color="text.secondary">
                                                No stories found for the selected sprint
                                            </Typography>
                                        </Box>
                                    ) : <></>}
                                    <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mt: 2 }}>
                                        <Button
                                            disabled={filters.stories.length === 0}
                                            onClick={() => generateTestCase()}
                                            variant="contained"
                                            color="primary"
                                            size="medium"
                                            sx={{ fontSize: '0.85rem', fontFamily: 'Roboto, Arial, sans-serif', fontWeight: 500 }}
                                        >
                                            {testCaseLoader ? <CircularProgress size={"24px"} style={{ marginRight: 5 }} /> : <></>}
                                            Generate Test Cases
                                        </Button>
                                        {(
                                            selectedAreaPath ||
                                            filters.sprint ||
                                            filters.stories.length > 0 ||
                                            filters.relatedStories.length > 0 ||
                                            (filters.testCaseType && filters.testCaseType !== 'Functional')
                                        ) && (
                                            <Button
                                                variant="outlined"
                                                color="secondary"
                                                size="medium"
                                                onClick={handleClearFilters}
                                                sx={{ fontSize: '0.85rem', fontFamily: 'Roboto, Arial, sans-serif', fontWeight: 500, transition: 'opacity 0.3s' }}
                                            >
                                                Clear Filters
                                            </Button>
                                        )}
                                    </Box>
                                    <Paper
                                        elevation={3}
                                        sx={{
                                            position: 'absolute',
                                            height: 200,
                                            bottom: 10,
                                            left: 0,
                                            right: 0,
                                            padding: 2,
                                            borderTop: '1px solid #ddd',
                                            display: 'flex',
                                            alignItems: 'center',
                                            backgroundColor: 'background.paper',
                                        }}
                                    >
                                        <TextField
                                            fullWidth
                                            multiline
                                            minRows={6}
                                            maxRows={6}
                                            placeholder="Type your message..."
                                            variant="outlined"
                                            value={manualPrompt}
                                            onChange={(e) => setManualPrompt(e.target.value)}
                                            sx={{ marginRight: 1 }}
                                        />
                                        <IconButton
                                            color="primary"
                                            onClick={() => handleGenerateTestCase(manualPrompt)}
                                            disabled={!manualPrompt.trim()}
                                            sx={{ height: 'fit-content' }}
                                        >
                                            <SendIcon />
                                        </IconButton>
                                    </Paper>
                                </Grid>
                                <Grid size={{ xs: 9 }} className={styles.testCaseSection}>
                                    <Paper sx={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
                                        {testCaseLoader ? <LinearProgress /> : <></>}
                                        <DataGrid
                                            rows={testCases}
                                            columns={columns}
                                            checkboxSelection
                                            onRowSelectionModelChange={(newSelection) => setSelectedIds(newSelection)}
                                            sx={{
                                                flex: 1,
                                                border: 0,
                                                fontFamily: 'Roboto, Arial, sans-serif',
                                                fontSize: '0.85rem',
                                                '& .MuiDataGrid-cell': {
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'flex-start',
                                                    textAlign: 'left',
                                                    fontFamily: 'Roboto, Arial, sans-serif',
                                                    fontSize: '0.85rem',
                                                },
                                                '& .MuiDataGrid-columnHeader': {
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'flex-start',
                                                    textAlign: 'left',
                                                    fontFamily: 'Roboto, Arial, sans-serif',
                                                    fontSize: '0.85rem',
                                                }
                                            }}
                                            loading={testCaseLoader}
                                            slots={{ toolbar: CustomToolbar }}
                                            showToolbar
                                            getRowHeight={() => 'auto'}
                                            processRowUpdate={(updatedRow) => {
                                                setTestCases(prev => prev.map(row => row.id === updatedRow.id ? updatedRow : row));
                                                return updatedRow;
                                            }}
                                            autoHeight={false}
                                            pageSizeOptions={[6]}
                                            paginationModel={paginationModel}
                                            onPaginationModelChange={setPaginationModel}
                                        />
                                    </Paper>
                                </Grid>
                            </Grid>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
            <Snackbar
                open={snackbarOpen}
                autoHideDuration={testPlanUrl && snackbarSeverity === 'success' ? 8000 : 6000}
                onClose={() => {
                    setSnackbarOpen(false);
                    setTestPlanUrl(''); // Clear URL when snackbar closes
                }}
                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
                <Alert 
                    onClose={() => {
                        setSnackbarOpen(false);
                        setTestPlanUrl(''); // Clear URL when manually closed
                    }} 
                    severity={snackbarSeverity}
                    variant="filled"
                    sx={{ 
                        width: '100%',
                        position: 'relative',
                        overflow: 'visible',
                        '& .MuiAlert-action': {
                            alignItems: 'center',
                            gap: 1
                        }
                    }}
                    action={
                        testPlanUrl && snackbarSeverity === 'success' ? (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Button 
                                    variant="outlined"
                                    size="small"
                                    onClick={() => {
                                        window.open(testPlanUrl, '_blank');
                                        setTestPlanUrl(''); // Clear the URL after use
                                        setSnackbarOpen(false); // Close snackbar after clicking
                                    }}
                                    sx={{ 
                                        color: 'white',
                                        borderColor: 'white',
                                        backgroundColor: 'rgba(255, 255, 255, 0.1)',
                                        fontWeight: 600,
                                        textTransform: 'none',
                                        minWidth: '120px',
                                        '&:hover': {
                                            backgroundColor: 'rgba(255, 255, 255, 0.2)',
                                            borderColor: 'white',
                                            color: 'white'
                                        },
                                        '&:focus': {
                                            backgroundColor: 'rgba(255, 255, 255, 0.2)',
                                            borderColor: 'white'
                                        }
                                    }}
                                >
                                    🔗 View Test Plan
                                </Button>
                                <IconButton
                                    size="small"
                                    aria-label="close"
                                    color="inherit"
                                    onClick={() => {
                                        setSnackbarOpen(false);
                                        setTestPlanUrl(''); // Clear URL when manually closed
                                    }}
                                    sx={{
                                        color: 'white',
                                        '&:hover': {
                                            backgroundColor: 'rgba(255, 255, 255, 0.1)'
                                        }
                                    }}
                                >
                                    <CloseOutlined fontSize="small" />
                                </IconButton>
                            </Box>
                        ) : undefined
                    }
                >
                    {errorMessage}
                    {/* Visual countdown indicator for Test Plan links */}
                    {testPlanUrl && snackbarSeverity === 'success' && (
                        <LinearProgress
                            variant="determinate"
                            value={0}
                            sx={{
                                position: 'absolute',
                                bottom: 0,
                                left: 0,
                                right: 0,
                                height: '3px',
                                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                                '& .MuiLinearProgress-bar': {
                                    backgroundColor: 'rgba(255, 255, 255, 0.8)',
                                    animation: 'countdown 8s linear forwards'
                                },
                                '@keyframes countdown': {
                                    from: { transform: 'translateX(-100%)' },
                                    to: { transform: 'translateX(0%)' }
                                }
                            }}
                        />
                    )}
                </Alert>
            </Snackbar>
            <Dialog 
                open={openPublishDialog} 
                onClose={() => !publishProgress.isPublishing && setOpenPublishDialog(false)}
                disableEscapeKeyDown={publishProgress.isPublishing}
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
                    <Typography variant="h6">
                        {publishProgress.isPublishing 
                            ? `Publishing Test Cases (${publishProgress.current}/${publishProgress.total})` 
                            : publishProgress.total > 0 
                                ? 'Publishing Complete'
                                : 'Publish Selected Test Cases'}
                    </Typography>
                    <IconButton
                        onClick={() => setOpenPublishDialog(false)}
                        disabled={publishProgress.isPublishing}
                        size="small"
                        sx={{ 
                            color: 'grey.500',
                            '&:hover': { 
                                color: 'grey.700',
                                bgcolor: 'grey.100' 
                            }
                        }}
                    >
                        <CloseOutlined fontSize="small" />
                    </IconButton>
                </DialogTitle>
                <DialogContent>
                    {publishProgress.isPublishing && (
                        <Box sx={{ mb: 3 }}>
                            {/* Overall Progress */}
                            <Box sx={{ mb: 2 }}>
                                <Typography variant="body2" color="text.secondary" gutterBottom>
                                    Overall Progress
                                </Typography>
                                <LinearProgress 
                                    variant="determinate" 
                                    value={(publishProgress.current / publishProgress.total) * 100} 
                                    sx={{ height: 8, borderRadius: 4 }}
                                />
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                                    <Typography variant="caption" color="text.secondary">
                                        {publishProgress.current} of {publishProgress.total} test cases
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        {Math.round((publishProgress.current / publishProgress.total) * 100)}%
                                    </Typography>
                                </Box>
                            </Box>

                            {/* Current Status */}
                            <Box sx={{ mb: 2 }}>
                                <Typography variant="body2" color="text.secondary" gutterBottom>
                                    Current Status
                                </Typography>
                                <Box sx={{ 
                                    p: 2, 
                                    bgcolor: 'primary.50', 
                                    borderRadius: 1, 
                                    border: '1px solid',
                                    borderColor: 'primary.200'
                                }}>
                                    <Typography variant="body2" fontWeight="medium">
                                        {publishProgress.currentTestCase && `Publishing: ${publishProgress.currentTestCase}`}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        {publishProgress.phase === 'validating' && '🔍 Validating test case data...'}
                                        {publishProgress.phase === 'creating' && '⚡ Creating test case in Azure DevOps...'}
                                        {publishProgress.phase === 'adding-to-suite' && '📋 Adding to test suite...'}
                                        {publishProgress.phase === 'linking-story' && '🔗 Linking to user story...'}
                                        {publishProgress.phase === 'completed' && '✅ Test case published successfully!'}
                                        {publishProgress.phase === 'initializing' && '🚀 Initializing publishing process...'}
                                    </Typography>
                                </Box>
                            </Box>

                            {/* Results Summary */}
                            <Box sx={{ display: 'flex', gap: 2 }}>
                                <Box sx={{ 
                                    flex: 1, 
                                    p: 1.5, 
                                    bgcolor: 'success.50', 
                                    borderRadius: 1,
                                    textAlign: 'center'
                                }}>
                                    <Typography variant="h6" color="success.main">
                                        {publishProgress.success}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        Successful
                                    </Typography>
                                </Box>
                                <Box sx={{ 
                                    flex: 1, 
                                    p: 1.5, 
                                    bgcolor: 'error.50', 
                                    borderRadius: 1,
                                    textAlign: 'center'
                                }}>
                                    <Typography variant="h6" color="error.main">
                                        {publishProgress.failed}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        Failed
                                    </Typography>
                                </Box>
                            </Box>
                        </Box>
                    )}
                    
                    {!publishProgress.isPublishing && publishProgress.total === 0 && (
                        <>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                Enter the Test Plan ID and Test Suite ID to publish the selected test cases to Azure DevOps.
                            </Typography>
                            <TextField
                                label="Test Plan ID"
                                fullWidth
                                margin="dense"
                                value={testPlanId}
                                onChange={(e) => setTestPlanId(e.target.value)}
                                disabled={publishProgress.isPublishing}
                                placeholder="e.g., 12345"
                                helperText="The ID of the test plan where test cases will be published"
                            />
                            <TextField
                                label="Test Suite ID"
                                fullWidth
                                margin="dense"
                                value={testSuiteId}
                                onChange={(e) => setTestSuiteId(e.target.value)}
                                disabled={publishProgress.isPublishing}
                                placeholder="e.g., 67890"
                                helperText="The ID of the test suite within the test plan"
                            />
                        </>
                    )}
                    
                    {!publishProgress.isPublishing && publishProgress.total > 0 && (
                        <Box sx={{ textAlign: 'center', py: 3 }}>
                            <Typography variant="h6" color="success.main" gutterBottom>
                                🎉 Publishing Complete!
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                                {publishProgress.success > 0 && publishProgress.failed === 0 && 
                                    `Successfully published ${publishProgress.success} test case(s) to Azure DevOps.`}
                                {publishProgress.success > 0 && publishProgress.failed > 0 && 
                                    `Published ${publishProgress.success} test case(s) successfully, ${publishProgress.failed} failed.`}
                                {publishProgress.success === 0 && publishProgress.failed > 0 && 
                                    `Failed to publish ${publishProgress.failed} test case(s). Please check the console for details.`}
                            </Typography>
                            {publishProgress.success > 0 && testPlanUrl && (
                                <Button 
                                    variant="contained"
                                    color="primary"
                                    size="large"
                                    onClick={() => {
                                        window.open(testPlanUrl, '_blank');
                                        setOpenPublishDialog(false); // Close dialog after opening Test Plan
                                    }}
                                    sx={{ 
                                        mb: 3,
                                        minWidth: '200px',
                                        fontWeight: 600,
                                        textTransform: 'none'
                                    }}
                                    startIcon={<span>🔗</span>}
                                >
                                    View Test Plan in ADO
                                </Button>
                            )}
                            
                            {/* Auto-close countdown indicator */}
                            <Box sx={{ mt: 2, mb: 1 }}>
                                <Typography variant="caption" color="text.secondary" gutterBottom>
                                    {publishProgress.success > 0 && publishProgress.failed === 0 
                                        ? 'Dialog will close in 8 seconds...'
                                        : 'Dialog will close in 12 seconds...'}
                                </Typography>
                                <LinearProgress 
                                    variant="determinate" 
                                    value={0}
                                    sx={{ 
                                        height: 4, 
                                        borderRadius: 2, 
                                        mt: 1,
                                        bgcolor: 'grey.200',
                                        '& .MuiLinearProgress-bar': {
                                            bgcolor: publishProgress.success > 0 && publishProgress.failed === 0 
                                                ? 'success.main' 
                                                : 'warning.main',
                                            animation: publishProgress.success > 0 && publishProgress.failed === 0
                                                ? 'countdown-success 8s linear forwards'
                                                : 'countdown-warning 12s linear forwards'
                                        },
                                        '@keyframes countdown-success': {
                                            '0%': { transform: 'translateX(-100%)' },
                                            '100%': { transform: 'translateX(0%)' }
                                        },
                                        '@keyframes countdown-warning': {
                                            '0%': { transform: 'translateX(-100%)' },
                                            '100%': { transform: 'translateX(0%)' }
                                        }
                                    }}
                                />
                            </Box>
                        </Box>
                    )}
                </DialogContent>
                {/* Only show dialog actions when not in completion state */}
                {publishProgress.total === 0 && (
                    <DialogActions>
                        <Button 
                            onClick={() => setOpenPublishDialog(false)}
                            disabled={publishProgress.isPublishing}
                            color="inherit"
                        >
                            {publishProgress.isPublishing ? 'Publishing...' : 'Cancel'}
                        </Button>
                        {!publishProgress.isPublishing && (
                            <Button
                                variant="contained"
                                color="primary"
                                disabled={!testPlanId || !testSuiteId}
                                onClick={() => {
                                    handlePublishToADO();
                                }}
                                startIcon={<UploadRounded />}
                            >
                                Publish {getSelectedCount()} Test Case{getSelectedCount() !== 1 ? 's' : ''}
                            </Button>
                        )}
                    </DialogActions>
                )}
            </Dialog>
        </Box>
    )
}

export default TestCaseGenerator;