import { useEffect, useState, useCallback } from 'react';
import { Box, Card, CardContent, CardHeader, FormControl, IconButton, InputAdornment, InputLabel, MenuItem, Select, TextField, Typography, Grid, CircularProgress, Alert, Collapse, Dialog, DialogTitle, DialogContent, DialogActions, Button, Chip, ListItemIcon, Menu } from '@mui/material';
import styles from './DeskCheck.module.scss';
import { AddCircleOutlined, CloseOutlined } from '@mui/icons-material';
import axios from 'axios';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import SearchIcon from '@mui/icons-material/Search';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import VisibilityIcon from '@mui/icons-material/Visibility';



interface Story {
  id: string;
  title: string;
  description: string;
  iterationPath?: string;
  testCases?: Array<{
    id: string;
    title: string;
    state: string;
  }>;
}

interface DeskCheckProps {
  handleClose: () => void;
  handleNavigateToTestGenerator: (data: {
    areaPath: string;
    sprint: string;
    stories: Array<{
      id: string;
      title: string;
      description: string;
    }>;
  }) => void;
}

const DeskCheck = ({ handleClose, handleNavigateToTestGenerator }: DeskCheckProps) => {
  const [areaPaths, setAreaPaths] = useState<string[]>([]);
  interface Feature {
    id: string;
    title: string;
    state: string;
  }
  const [features, setFeatures] = useState<Feature[]>([]);
  const [stories, setStories] = useState<Story[]>([]);
  const [expandedStoryId, setExpandedStoryId] = useState<string | null>(null);
  const [loadingTestCases, setLoadingTestCases] = useState<string[]>([]);
  const [filters, setFilters] = useState({
    teamName: '',
    teamId: '',
    sprint: '',
    feature: '',
    organization: 'dwyergroup',
    projectName: 'Main',
    story: '',
    testCaseType: 'Functional',
    issueType: ['User Story'],
  });

  const [selectedTeamId, setSelectedTeamId] = useState('');
  const [selectedFeatureId, setSelectedFeatureId] = useState('');
  const [featuresLoading, setFeaturesLoading] = useState(false);
  const [storiesLoading, setStoriesLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [storySearch, setStorySearch] = useState(''); // New state for search
  const [selectedStory, setSelectedStory] = useState<Story | null>(null); // Add new state
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [storyFilter, setStoryFilter] = useState('all'); // New state for story filter
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false); // Add new state for description expansion

  const getTestCasesForStory = useCallback(async (storyId: string) => {
    const { organization, projectName } = filters;
    const base64Pat = btoa(`:${window.env?.ADO_PAT || localStorage.getItem("pat") || ""}`);

    try {
      const storyDetailsUrl = `https://dev.azure.com/${organization}/${projectName}/_apis/wit/workitems/${storyId}?$expand=relations&api-version=7.1`;
      const relationsResponse = await axios.get(storyDetailsUrl, {
        headers: {
          Authorization: `Basic ${base64Pat}`,
        },
      });

      const relations = relationsResponse.data.relations || [];
      type Relation = { rel: string; url: string };
      const testCaseIds = (relations as Relation[])
        .filter((rel) => rel.rel === 'Microsoft.VSTS.Common.TestedBy-Forward')
        .map((rel) => {
          const match = rel.url.match(/(\d+)$/);
          return match ? match[1] : null;
        })
        .filter(Boolean);

      if (!testCaseIds.length) return [];

      const testCaseUrl = `https://dev.azure.com/${organization}/${projectName}/_apis/wit/workitems?ids=${testCaseIds.join(',')}&$expand=fields&api-version=7.1`;
      const testCaseResponse = await axios.get(testCaseUrl, {
        headers: {
          Authorization: `Basic ${base64Pat}`,
        },
      });

      interface TestCaseItem {
        id: string;
        fields: {
          ['System.Title']: string;
          ['System.State']: string;
        };
      }

      return (testCaseResponse.data.value as TestCaseItem[]).map((item) => ({
        id: item.id,
        title: item.fields['System.Title'],
        state: item.fields['System.State']
      }));
    } catch (error) {
      console.error('Error fetching test cases:', error);
      return [];
    }
  }, [filters]);

  const getAreaPaths = useCallback(async () => {
    const base64Pat = btoa(`:${window.env?.ADO_PAT || localStorage.getItem("pat") || ""}`);
    const { organization, projectName } = filters;
    const url = `https://dev.azure.com/${organization}/${projectName}/_apis/wit/classificationnodes/areas?$depth=2&api-version=7.1`;

    try {
      const response = await axios.get(url, {
        headers: { Authorization: `Basic ${base64Pat}` },
      });

      const paths: string[] = [];
      interface AreaNode {
        name: string;
        children?: AreaNode[];
      }
      const traverse = (node: AreaNode, prefix = '') => {
        const fullPath = prefix ? `${prefix}\\${node.name}` : node.name;
        paths.push(fullPath);
        if (node.children?.length) {
          node.children.forEach((child) => traverse(child, fullPath));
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
  }, [filters]);

  const handleAreaPathChange = async (areaPath: string) => {
    setSelectedTeamId(areaPath);
    setFeaturesLoading(true);
    await getFeatures(areaPath);
    setFeaturesLoading(false);
  };

  const getFeatures = async (areaPath: string) => {
    const { organization, projectName } = filters;
    const base64Pat = btoa(`:${window.env?.ADO_PAT || localStorage.getItem("pat") || ""}`);

    try {
      const wiqlQuery = {
        query: `
          SELECT [System.Id], [System.Title]
          FROM WorkItems
          WHERE 
            [System.WorkItemType] = 'Feature' AND 
            [System.AreaPath] UNDER '${areaPath}'
          ORDER BY [System.ChangedDate] DESC
        `,
      };

      const wiqlUrl = `https://dev.azure.com/${organization}/${projectName}/_apis/wit/wiql?api-version=7.1`;
      const wiqlResponse = await axios.post(wiqlUrl, wiqlQuery, {
        headers: {
          Authorization: `Basic ${base64Pat}`,
          'Content-Type': 'application/json',
        },
      });

      interface WorkItemRef {
        id: number;
        url: string;
      }
      const ids = (wiqlResponse.data.workItems as WorkItemRef[]).map((item) => item.id).slice(0, 50);
      if (!ids.length) return setFeatures([]);

      const detailsUrl = `https://dev.azure.com/${organization}/${projectName}/_apis/wit/workitems?ids=${ids.join(',')}&$expand=fields&api-version=7.1`;
      const detailsResponse = await axios.get(detailsUrl, {
        headers: {
          Authorization: `Basic ${base64Pat}`
        }
      });

      // Sort features alphabetically by title
      interface Feature {
        id: string;
        title: string;
        state: string;
      }

      interface WorkItem {
        id: string;
        fields: {
          ['System.Title']: string;
          ['System.State']: string;
        };
      }

      const featuresList: Feature[] = (detailsResponse.data.value as WorkItem[]).map((item) => ({
        id: item.id,
        title: item.fields['System.Title'],
        state: item.fields['System.State'],
      }));

      const sortedFeatures: Feature[] = featuresList.sort((a, b) => 
        a.title.toLowerCase().localeCompare(b.title.toLowerCase())
      );

      setFeatures(sortedFeatures);
    } catch (error) {
      console.error('Error fetching features:', error);
      setFeatures([]);
    }
  };

  // Add new function to fetch test cases for all stories
  const fetchAllTestCases = useCallback(async (storiesList: Story[]) => {
    setLoadingTestCases(storiesList.map(s => s.id));
    
    try {
      const updatedStories = await Promise.all(
        storiesList.map(async (story) => {
          const testCases = await getTestCasesForStory(story.id);
          return { ...story, testCases };
        })
      );
      
      setStories(updatedStories);
    } catch (error) {
      console.error('Error fetching test cases:', error);
      setError('Failed to fetch test cases. Please try again.');
    } finally {
      setLoadingTestCases([]);
    }
  }, [getTestCasesForStory]);

  const getStoriesForFeature = useCallback(async (featureId: string) => {
    setStoriesLoading(true);
    try {
      const { organization, projectName } = filters;
      const base64Pat = btoa(`:${window.env?.ADO_PAT || localStorage.getItem("pat") || ""}`);

      const featureDetailsUrl = `https://dev.azure.com/${organization}/${projectName}/_apis/wit/workitems/${featureId}?$expand=relations&api-version=7.1`;
      const relationsResponse = await axios.get(featureDetailsUrl, {
        headers: {
          Authorization: `Basic ${base64Pat}`,
        },
      });

      console.log('Relations response:', relationsResponse.data.relations);

      const relations = relationsResponse.data.relations || [];
      type Relation = { rel: string; url: string };
      const childStoryIds = relations
        .filter((rel: Relation) => {
          console.log('Relation type:', rel.rel);
          return rel.rel === 'System.LinkTypes.Hierarchy-Forward';
        })
        .map((rel: Relation) => {
          const match = rel.url.match(/(\d+)$/);
          console.log('Extracted ID:', match ? match[1] : null);
          return match ? match[1] : null;
        })
        .filter(Boolean);

      console.log('Child story IDs:', childStoryIds);

      if (!childStoryIds.length) {
        console.log('No child stories found');
        setStories([]);
        return;
      }

      const storyDetailsUrl = `https://dev.azure.com/${organization}/${projectName}/_apis/wit/workitems?ids=${childStoryIds.join(',')}&$expand=fields&api-version=7.1`;
      const storyDetailsResponse = await axios.get(storyDetailsUrl, {
        headers: {
          Authorization: `Basic ${base64Pat}`,
        },
      });

      console.log('Story details response:', storyDetailsResponse.data);

      const storyList = storyDetailsResponse.data.value
        .filter((item: { fields?: { [key: string]: string } }) => {
          const type = item.fields?.['System.WorkItemType'];
          return type && type.toLowerCase() === 'user story';
        })
        .map((item: { id: string; fields: { [key: string]: string } }) => ({
          id: item.id,
          title: item.fields['System.Title'] || 'No Title',
          description: item.fields['System.Description'] || '',
          iterationPath: item.fields['System.IterationPath'] || '',
        }));

      // Sort stories by ID in ascending order
      const sortedStories = storyList.sort((a, b) => 
        parseInt(a.id) - parseInt(b.id)
      );

      setStories(sortedStories);
      
      // Fetch test cases for all stories immediately
      await fetchAllTestCases(sortedStories);

    } catch (error) {
      console.error('Error fetching stories for feature:', error);
      setError('Failed to fetch stories. Please try again.');
      setStories([]);
    } finally {
      setStoriesLoading(false);
    }
  }, [filters, fetchAllTestCases]);

  useEffect(() => {
    getAreaPaths();
  }, [getAreaPaths]);

  useEffect(() => {
    if (selectedFeatureId) {
      getStoriesForFeature(selectedFeatureId);
    }
  }, [selectedFeatureId, getStoriesForFeature]);

  // console.log("Rendering stories:", stories);

  useEffect(() => {
    console.log("Stories updated:", stories);
  }, [stories]);

  // Add renderChips helper function at the top of the component
  const renderChips = (selected: string[], options: { id?: string; name?: string; title?: string; path?: string }[]) => (
    <Box sx={{ 
      display: 'flex', 
      flexWrap: 'wrap', 
      gap: 0.5, 
      overflowX: 'auto', 
      width: '100%' 
    }}>
      {selected.map((value, idx) => {
        const match = options.find((opt) => opt.id === value || opt.path === value);
        return (
          <Box
            key={idx}
            sx={{
              backgroundColor: '#e0f7fa',
              color: 'black',
              padding: '4px 8px',
              borderRadius: '4px',
              whiteSpace: 'normal',
              wordBreak: 'break-word',
              overflowX: 'auto',
              fontSize: '0.8rem',
              width: '100%',
            }}
          >
            {match?.title || match?.name || value}
          </Box>
        );
      })}
    </Box>
  );

  return (
    <Card className={styles.pageTitleCard}>
      <CardHeader
        className={styles.pageTitle}
        title={
          <div className={styles.pageHeader}>
            <div className={styles.title}>
              <AddCircleOutlined />
              <Typography>Ask AI - Desk Check</Typography>
            </div>
            <CloseOutlined onClick={handleClose} />
          </div>
        }
      />
      <CardContent className={styles.pageContent}>
        <Grid container spacing={2} height={'100%'}>
          <Grid size={3} className={styles.querySection}>
            <FormControl 
              fullWidth 
              margin="normal" 
              className={styles.formControl}
              size="small"
            >
              <InputLabel>Select Area Path</InputLabel>
              <Select
                value={selectedTeamId}
                onChange={(e) => handleAreaPathChange(e.target.value)}
                label="Select Area Path"
                renderValue={(selected) => renderChips([selected], areaPaths.map(path => ({ name: path })))}
                MenuProps={{
                  PaperProps: {
                    style: {
                      maxHeight: 300,
                      width: 600,
                      overflowX: 'auto',
                    },
                  },
                }}
              >
                {areaPaths.map((path) => (
                  <MenuItem key={path} value={path}>
                    {path}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl
              fullWidth
              margin="normal"
              className={styles.formControl}
              disabled={!features.length || featuresLoading}
              size="small"
            >
              <InputLabel>Select Feature</InputLabel>
              <Select
                value={selectedFeatureId}
                onChange={(e) => {
                  const selectedId = e.target.value;
                  setSelectedFeatureId(selectedId);
                  getStoriesForFeature(selectedId);
                  setFilters((prev) => ({ ...prev, feature: selectedId }));
                }}
                label="Select Feature"
                renderValue={(selected) => renderChips([selected], features)}
                MenuProps={{
                  PaperProps: {
                    style: {
                      maxHeight: 300,
                      width: 600,
                      overflowX: 'auto',
                    },
                  },
                }}
              >
                {features.map((feature) => (
                  <MenuItem key={feature.id} value={feature.id}>
                    {feature.title || (feature as { title?: string; name?: string }).name || feature.id}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Box sx={{ flexGrow: 1 }} className={styles.testCaseSection}>
            <Box 
              sx={{ 
                p: 3,
                backgroundColor: '#fafafa',
                height: '100%',  // Change minHeight to height
                maxHeight: 'calc(100vh - 200px)',  // Limit maximum height
                borderRadius: '8px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                display: 'flex',  // Add flex display
                flexDirection: 'column'  // Stack children vertically
              }}
            >
              <Typography 
                variant="h6" 
                gutterBottom
                sx={{ 
                  borderBottom: '2px solid #1976d2',
                  paddingBottom: '8px',
                  marginBottom: '16px',
                  flex: '0 0 auto'
                }}
              >
                Stories linked to this Feature: {stories?.length || 0}
                {storiesLoading && (
                  <Box component="span" sx={{ ml: 2, display: 'inline-flex' }}>
                    <CircularProgress size={20} />
                  </Box>
                )}
              </Typography>

              {/* Add search box here */}
              <Box sx={{ mb: 2 }}>
                <TextField
                  size="small"
                  fullWidth
                  placeholder="Search stories by ID or title..."
                  value={storySearch}
                  onChange={(e) => setStorySearch(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon />
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    backgroundColor: '#fff',
                    '& .MuiOutlinedInput-root': {
                      '&:hover fieldset': {
                        borderColor: '#1976d2',
                      },
                    },
                  }}
                />
              </Box>

              {/* Add story filter chips here */}
              <Box sx={{ mb: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                <Chip
                  label="All Stories"
                  onClick={() => setStoryFilter('all')}
                  color={storyFilter === 'all' ? 'primary' : 'default'}
                  sx={{ '&:hover': { backgroundColor: '#e3f2fd' } }}
                />
                <Chip
                  label="With Test Cases"
                  onClick={() => setStoryFilter('withTests')}
                  color={storyFilter === 'withTests' ? 'primary' : 'default'}
                  sx={{ '&:hover': { backgroundColor: '#e3f2fd' } }}
                />
                <Chip
                  label="No Test Cases"
                  onClick={() => setStoryFilter('noTests')}
                  color={storyFilter === 'noTests' ? 'primary' : 'default'}
                  sx={{ '&:hover': { backgroundColor: '#e3f2fd' } }}
                />
              </Box>

              {error && (
                <Alert 
                  severity="error" 
                  sx={{ mb: 2, flex: '0 0 auto' }}
                  onClose={() => setError(null)}
                >
                  {error}
                </Alert>
              )}

              <Box 
                sx={{ 
                  flex: '1 1 auto',  // Allow this box to grow and shrink
                  overflowY: 'auto',  // Enable vertical scrolling
                  mt: 2
                }}
              >
                <>
                  {stories.length > 0 && (
                    <Box sx={{ mt: 2 }}>
                      <Box 
                        component="ul" 
                        sx={{ 
                          listStyle: 'none',
                          padding: 0,
                          margin: 0,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '12px'
                        }}
                      >
                        {stories
                          .filter(story => {
                            if (storyFilter === 'withTests') return story.testCases?.length > 0;
                            if (storyFilter === 'noTests') return !story.testCases?.length;
                            return true;
                          })
                          .filter(story => 
                            story.title.toLowerCase().includes(storySearch.toLowerCase()) ||
                            story.id.toString().includes(storySearch)
                          )
                          .map((story) => (
                            <Box
                              component="li"
                              key={story.id}
                              sx={{
                                padding: '12px 16px',
                                border: '1px solid #e0e0e0',
                                borderRadius: '6px',
                                backgroundColor: '#e0f7fa',  // Match dropdown chip background
                                transition: 'all 0.2s ease',
                                '&:hover': {
                                  boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                                  borderColor: '#1976d2',
                                  backgroundColor: '#b3e5fc',  // Slightly darker on hover
                                }
                              }}
                            >
                              <Box 
                                onClick={() => {
                                  if (expandedStoryId === story.id) {
                                    // Collapse currently expanded story
                                    setExpandedStoryId(null);
                                  } else {
                                    // Expand clicked story and collapse others
                                    setExpandedStoryId(story.id);
                                  }
                                }}
                                sx={{ 
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  gap: '8px'
                                }}
                              >
                                <Typography 
                                  sx={{ 
                                    flex: 1, 
                                    fontSize: '0.95rem', 
                                    fontWeight: 500,
                                    color: 'rgba(0, 0, 0, 0.87)',  // Match dropdown text color
                                    whiteSpace: 'normal',
                                    wordBreak: 'break-word'
                                  }}
                                >
                                  <Box 
                                    component="span" 
                                    sx={{ 
                                      color: '#0277bd',  // Darker blue for ID
                                      mr: 1,
                                      fontWeight: 600
                                    }}
                                  >
                                    User Story {story.id}:
                                  </Box>
                                  {story.title}
                                </Typography>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <IconButton 
                                    size="small"
                                    sx={{
                                      color: '#1976d2',
                                      '&:hover': {
                                        backgroundColor: 'rgba(25, 118, 210, 0.04)'
                                      }
                                    }}
                                  >
                                    {expandedStoryId === story.id ? (
                                      <KeyboardArrowUpIcon />
                                    ) : (
                                      <KeyboardArrowDownIcon />
                                    )}
                                  </IconButton>

                                  {/* Add new menu component next to story title */}
                                  <IconButton
                                    size="small"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setAnchorEl(e.currentTarget);
                                    }}
                                  >
                                    <MoreVertIcon />
                                  </IconButton>
                                  <Menu
                                    anchorEl={anchorEl}
                                    open={Boolean(anchorEl)}
                                    onClose={() => setAnchorEl(null)}
                                  >
                                    <MenuItem onClick={() => window.open(`https://dev.azure.com/${filters.organization}/${filters.projectName}/_workitems/edit/${story.id}`, '_blank')}>
                                      <ListItemIcon>
                                        <OpenInNewIcon fontSize="small" />
                                      </ListItemIcon>
                                      Open in Azure DevOps
                                    </MenuItem>
                                    <MenuItem onClick={async () => {
                                      // If test cases haven't been fetched yet, fetch them
                                      let storyWithTestCases = story;
                                      if (!story.testCases) {
                                        setLoadingTestCases(prev => [...prev, story.id]);
                                        const testCases = await getTestCasesForStory(story.id);
                                        storyWithTestCases = { ...story, testCases };
                                        
                                        // Update stories array
                                        const updatedStories = stories.map(s => 
                                          s.id === story.id ? storyWithTestCases : s
                                        );
                                        setStories(updatedStories);
                                        setLoadingTestCases(prev => prev.filter(id => id !== story.id));
                                      }
                                      
                                      // Set the selected story with test cases
                                      setSelectedStory(storyWithTestCases);
                                      setAnchorEl(null);
                                    }}>
                                      <ListItemIcon>
                                        <VisibilityIcon fontSize="small" />
                                      </ListItemIcon>
                                      View Details
                                    </MenuItem>
                                  </Menu>
                                </Box>
                              </Box>

                              <Collapse in={expandedStoryId === story.id}>
                                <Box 
                                  sx={{ 
                                    mt: 2, 
                                    ml: 3, 
                                    borderLeft: '2px solid #1976d2',  // Match theme color
                                    pl: 2,
                                    backgroundColor: '#fff',  // White background for test cases
                                    borderRadius: '4px',
                                    padding: '12px'
                                  }}
                                >
                                  <Typography variant="subtitle2" sx={{ mb: 1, color: '#666' }}>
                                    Test Cases:
                                  </Typography>
                                  {loadingTestCases.includes(story.id) ? (
                                    <Box sx={{ 
                                      display: 'flex', 
                                      alignItems: 'center',
                                      gap: 2,
                                      py: 2
                                    }}>
                                      <CircularProgress size={20} />
                                      <Typography variant="body2" color="text.secondary">
                                        Fetching test cases...
                                      </Typography>
                                    </Box>
                                  ) : (
                                    story.testCases?.length > 0 ? (
                                      story.testCases.map((testCase: { id: string; title?: string; state?: string }) => (
                                        <Box 
                                          key={testCase.id}
                                          sx={{ 
                                            mb: 1, 
                                            p: 1, 
                                            backgroundColor: '#f5f5f5',
                                            borderRadius: '4px'
                                          }}
                                        >
                                          <Typography variant="body2">
                                            {testCase.title}
                                          </Typography>
                                          <Typography variant="caption" sx={{ color: '#666' }}>
                                            Status: {testCase.state}
                                          </Typography>
                                        </Box>
                                      ))
                                    ) : (
                                      <Box 
                                        sx={{ 
                                          display: 'flex',
                                          alignItems: 'center',
                                          justifyContent: 'space-between',
                                          p: 2,
                                          backgroundColor: '#fff4e5',
                                          borderRadius: '4px',
                                          border: '1px dashed #ed6c02'
                                        }}
                                      >
                                        <Typography 
                                          variant="body2" 
                                          color="warning.main"
                                          sx={{ mr: 2 }}
                                        >
                                          No test cases linked to this story
                                        </Typography>
                                        <Button
                                          size="small"
                                          variant="outlined"
                                          color="warning"
                                          onClick={() => {
                                            console.log('Navigating with data:', {
                                              areaPath: selectedTeamId,
                                              sprint: selectedFeatureId, // Using feature as sprint context
                                              stories: [{
                                                id: story.id,
                                                title: story.title,
                                                description: story.description
                                              }]
                                            });
                                            handleNavigateToTestGenerator({
                                              areaPath: selectedTeamId,
                                              sprint: story.iterationPath || selectedTeamId, // Use story's iteration path, fallback to area path
                                              stories: [{
                                                id: story.id,
                                                title: story.title,
                                                description: story.description
                                              }]
                                            });
                                          }}
                                          startIcon={<AddCircleOutlined />}
                                          sx={{
                                            textTransform: 'none',
                                            '&:hover': {
                                              backgroundColor: 'warning.light',
                                              color: 'warning.main'
                                            }
                                          }}
                                        >
                                          Generate Test Cases
                                        </Button>
                                      </Box>
                                    )
                                  )}
                                </Box>
                              </Collapse>
                            </Box>
                          ))}
                      </Box>
                    </Box>
                  )}

                  {!stories.length && !storiesLoading && selectedFeatureId && (
                    <Box 
                      sx={{ 
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        py: 8,
                        px: 3,
                        backgroundColor: '#fff',
                        borderRadius: '6px',
                        border: '1px dashed #ccc'
                      }}
                    >
                      <Typography 
                        color="textSecondary"
                        sx={{ 
                          textAlign: 'center',
                          mb: 1
                        }}
                      >
                        No stories found for this feature
                      </Typography>
                      <Typography 
                        variant="caption" 
                        color="textSecondary"
                        sx={{ textAlign: 'center' }}
                      >
                        This feature might not have any user stories linked to it
                      </Typography>
                    </Box>
                  )}
                </>
              </Box>
            </Box>
          </Box>
        </Grid>
      </CardContent>

      {/* Add modal component */}
      <Dialog 
        open={!!selectedStory} 
        onClose={() => setSelectedStory(null)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: '8px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
          }
        }}
      >
        {selectedStory && (
          <>
            <DialogTitle 
              sx={{ 
                borderBottom: '2px solid #1976d2',
                padding: '16px 24px',
                backgroundColor: '#f8f9fa'
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography 
                  variant="h6" 
                  sx={{ 
                    color: '#0277bd',
                    fontWeight: 600 
                  }}
                >
                  User Story {selectedStory.id}
                </Typography>
                <IconButton
                  size="small"
                  onClick={() => window.open(`https://dev.azure.com/${filters.organization}/${filters.projectName}/_workitems/edit/${selectedStory.id}`, '_blank')}
                  sx={{ ml: 'auto' }}
                >
                  <OpenInNewIcon fontSize="small" />
                </IconButton>
              </Box>
            </DialogTitle>

            <DialogContent sx={{ padding: '24px', backgroundColor: '#fff' }}>
              <Box sx={{ mb: 4 }}>
                <Typography 
                  variant="h6" 
                  sx={{ 
                    color: 'rgba(0, 0, 0, 0.87)',
                    mb: 3,
                    fontWeight: 500
                  }}
                >
                  {selectedStory.title}
                </Typography>

                <Box 
                  sx={{ 
                    backgroundColor: '#f8f9fa',
                    borderRadius: '6px',
                    p: 2,
                    mb: 4
                  }}
                >
                  <Typography 
                    variant="subtitle1" 
                    sx={{ 
                      mb: 1,
                      color: '#1976d2',
                      fontWeight: 500,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between'
                    }}
                  >
                    Description
                    <IconButton 
                      size="small" 
                      onClick={() => setIsDescriptionExpanded(!isDescriptionExpanded)}
                      sx={{ 
                        color: '#1976d2',
                        '&:hover': { backgroundColor: 'rgba(25, 118, 210, 0.04)' }
                      }}
                    >
                      {isDescriptionExpanded ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                    </IconButton>
                  </Typography>
                  <Box 
                    sx={{ 
                      '& > *': { margin: 0 },
                      '& p': { mb: 1 },
                      '& ul, & ol': { pl: 2 },
                      maxHeight: isDescriptionExpanded ? 'none' : '100px',
                      overflow: 'hidden',
                      position: 'relative'
                    }}
                  >
                    <div dangerouslySetInnerHTML={{ __html: selectedStory.description }} />
                    {!isDescriptionExpanded && (
                      <Box
                        sx={{
                          position: 'absolute',
                          bottom: 0,
                          left: 0,
                          right: 0,
                          height: '50px',
                          background: 'linear-gradient(transparent, #f8f9fa)',
                          display: 'flex',
                          alignItems: 'flex-end',
                          justifyContent: 'center',
                          cursor: 'pointer'
                        }}
                        onClick={() => setIsDescriptionExpanded(true)}
                      >
                        <Typography 
                          variant="body2" 
                          sx={{ 
                            color: '#1976d2',
                            fontWeight: 500,
                            pb: 1
                          }}
                        >
                          Show more...
                        </Typography>
                      </Box>
                    )}
                  </Box>
                </Box>

                <Box>
                  <Typography 
                    variant="subtitle1" 
                    sx={{ 
                      mb: 2,
                      color: '#1976d2',
                      fontWeight: 500,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1
                    }}
                  >
                    Test Cases
                    <Chip 
                      label={selectedStory.testCases?.length || 0}
                      size="small"
                      sx={{ 
                        backgroundColor: '#e3f2fd',
                        color: '#1976d2',
                        fontWeight: 500
                      }}
                    />
                  </Typography>
                  
                  {loadingTestCases.includes(selectedStory.id) ? (
                    <Box sx={{ 
                      display: 'flex', 
                      alignItems: 'center',
                      gap: 2,
                      py: 2
                    }}>
                      <CircularProgress size={20} />
                      <Typography variant="body2" color="text.secondary">
                        Fetching test cases...
                      </Typography>
                    </Box>
                  ) : selectedStory.testCases?.length ? (
                    <Box sx={{ 
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 1
                    }}>
                      {selectedStory.testCases.map(tc => (
                        <Box 
                          key={tc.id} 
                          sx={{ 
                            p: 2, 
                            bgcolor: '#f5f5f5', 
                            borderRadius: '6px',
                            border: '1px solid #e0e0e0',
                            '&:hover': {
                              borderColor: '#1976d2',
                              bgcolor: '#f8f9fa'
                            }
                          }}
                        >
                          <Typography variant="body2" sx={{ mb: 1 }}>
                            {tc.title}
                          </Typography>
                          <Chip 
                            size="small" 
                            label={tc.state}
                            sx={{ 
                              backgroundColor: tc.state === 'Passed' 
                                ? '#e8f5e9' 
                                : tc.state === 'Failed'
                                ? '#ffebee'
                                : '#f5f5f5',
                              color: tc.state === 'Passed'
                                ? '#2e7d32'
                                : tc.state === 'Failed'
                                ? '#c62828'
                                : '#616161',
                              fontWeight: 500
                            }}
                          />
                        </Box>
                      ))}
                    </Box>
                  ) : (
                    <Box 
                      sx={{ 
                        p: 3,
                        textAlign: 'center',
                        backgroundColor: '#f5f5f5',
                        borderRadius: '6px',
                        border: '1px dashed #ccc'
                      }}
                    >
                      <Typography color="textSecondary">
                        No test cases linked to this story
                      </Typography>
                    </Box>
                  )}
                </Box>
              </Box>
            </DialogContent>

            <DialogActions 
              sx={{ 
                padding: '16px 24px',
                borderTop: '1px solid #e0e0e0',
                backgroundColor: '#f8f9fa'
              }}
            >
              <Button 
                onClick={() => setSelectedStory(null)}
                variant="outlined"
                sx={{
                  textTransform: 'none',
                  minWidth: '100px'
                }}
              >
                Close
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Card>
  );
};

export default DeskCheck;
