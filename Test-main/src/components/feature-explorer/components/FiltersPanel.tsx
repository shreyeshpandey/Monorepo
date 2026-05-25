import { Box, FormControl, Typography, CircularProgress, Divider, TextField, Tooltip, Chip, InputAdornment } from '@mui/material';
import { Autocomplete } from '@mui/material';
import { AssignmentOutlined, FolderOpenOutlined } from '@mui/icons-material';
import type { Feature } from '../types';
import { COMPONENT_LABELS } from '../constants';
import styles from '../FeatureExplorer.module.scss';

interface FiltersPanelProps {
    areaPaths: string[];
    features: Feature[];
    selectedAreaPath: string;
    selectedFeature: Feature | null;
    loading: boolean;
    onAreaPathChange: (areaPath: string) => void;
    onFeatureSelect: (feature: Feature | null) => void;
    onGenerateTestCases: () => void;
    onDeskCheck: () => void;
    storiesCount: number;
    stories: import('../types').Story[];
}

export const FiltersPanel = ({
    areaPaths,
    features,
    selectedAreaPath,
    selectedFeature,
    loading,
    onAreaPathChange,
    onFeatureSelect,
    storiesCount,
    stories
}: FiltersPanelProps) => {
    const handleAreaPathChange = (value: string) => {
        onAreaPathChange(value);
        onFeatureSelect(null); // Reset feature field when area path changes
    };

    return (
        <Box className={styles.filterSection}>
           

            {/* Area Path Combobox */}
            <FormControl fullWidth className={styles.formControl}>
                <Autocomplete
                    options={areaPaths}
                    value={selectedAreaPath || undefined}
                    onChange={(_, value) => handleAreaPathChange(value || '')}
                    renderInput={(params) => {
                        const showSelected = selectedAreaPath && areaPaths.includes(selectedAreaPath);
                        return (
                            <TextField
                                {...params}
                                label={COMPONENT_LABELS.AREA_PATH_LABEL}
                                variant="outlined"
                                value={selectedAreaPath || ''}
                                InputProps={{
                                    ...params.InputProps,
                                    style: showSelected ? { color: '#1976d2', fontWeight: 700, fontSize: '0.85rem' } : {},
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <FolderOpenOutlined color="primary" fontSize="small" style={{ marginRight: 8 }} />
                                        </InputAdornment>
                                    ),
                                    endAdornment: (
                                        <>
                                            {showSelected && <InputAdornment position="end"><span style={{ color: '#1976d2', fontWeight: 700, fontSize: '1.1em' }}>●</span></InputAdornment>}
                                            {params.InputProps.endAdornment}
                                        </>
                                    ),
                                }}
                            />
                        );
                    }}
                    renderOption={(props, option) => {
                        const isSelected = selectedAreaPath === option;
                        return (
                            <li
                                {...props}
                                style={{
                                    background: isSelected ? '#f0f7ff' : '#fff',
                                    borderLeft: isSelected ? '4px solid #1976d2' : '4px solid transparent',
                                    minHeight: 44,
                                    paddingTop: 6,
                                    paddingBottom: 6,
                                    width: '100%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 8,
                                    minWidth: 0,
                                }}
                            >
                                <FolderOpenOutlined color={isSelected ? 'primary' : 'disabled'} fontSize="small" style={{ marginRight: 8 }} />
                                <Typography variant="body2" noWrap sx={{ fontWeight: isSelected ? 700 : 400, color: isSelected ? '#1976d2' : 'inherit', flex: 1, minWidth: 0, width: '100%', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', display: 'block' }}>{option}</Typography>
                                {isSelected && <span style={{ marginLeft: 6, color: '#1976d2', fontWeight: 700 }}>●</span>}
                            </li>
                        );
                    }}
                    getOptionLabel={(option) => option}
                    isOptionEqualToValue={(option, value) => option === value}
                    disableClearable
                    disabled={loading}
                />
            </FormControl>

            {/* Feature Combobox */}
            <FormControl fullWidth className={styles.formControl}>
                <Autocomplete
                    options={features.filter(f => f.state !== 'Removed')}
                    value={selectedFeature && selectedFeature.state !== 'Removed' ? selectedFeature : undefined}
                    onChange={(_, value) => onFeatureSelect(value || null)}
                    renderInput={(params) => {
                        const showSelected = selectedFeature && selectedFeature.id;
                        return (
                            <TextField
                                {...params}
                                label={COMPONENT_LABELS.FEATURE_LABEL}
                                variant="outlined"
                                value={showSelected ? `${selectedFeature.id}: ${selectedFeature.title}` : ''}
                                InputProps={{
                                    ...params.InputProps,
                                    style: showSelected ? { color: '#1976d2', fontWeight: 700, fontSize: '0.85rem' } : {},
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <AssignmentOutlined color="primary" fontSize="small" style={{ marginRight: 8 }} />
                                        </InputAdornment>
                                    ),
                                    endAdornment: (
                                        <>
                                            {showSelected && <InputAdornment position="end"><span style={{ color: '#1976d2', fontWeight: 700, fontSize: '1.1em' }}>●</span></InputAdornment>}
                                            {params.InputProps.endAdornment}
                                        </>
                                    ),
                                }}
                            />
                        );
                    }}
                    renderOption={(props, option) => {
                        const isSelected = selectedFeature?.id === option.id;
                        return (
                            <li
                                {...props}
                                style={{
                                    background: isSelected ? '#f0f7ff' : '#fff',
                                    borderLeft: isSelected ? '4px solid #1976d2' : '4px solid transparent',
                                    minHeight: 44,
                                    paddingTop: 6,
                                    paddingBottom: 6,
                                    width: '100%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 8,
                                    minWidth: 0,
                                }}
                            >
                                <AssignmentOutlined color={isSelected ? 'primary' : 'disabled'} fontSize="small" style={{ marginRight: 8 }} />
                                <Box sx={{ display: 'flex', alignItems: 'center', flex: 1, minWidth: 0, overflow: 'hidden', width: '100%' }}>
                                    <Tooltip title={option.title} placement="right">
                                        <Typography
                                            variant="body2"
                                            noWrap
                                            sx={{
                                                fontWeight: isSelected ? 700 : 400,
                                                color: isSelected ? '#1976d2' : 'inherit',
                                                flex: 1,
                                                minWidth: 0,
                                                width: '100%',
                                                textOverflow: 'ellipsis',
                                                overflow: 'hidden',
                                                whiteSpace: 'nowrap',
                                                display: 'block',
                                            }}
                                        >
                                            {`${option.id}: ${option.title}`}
                                        </Typography>
                                    </Tooltip>
                                    {isSelected && <span style={{ marginLeft: 6, color: '#1976d2', fontWeight: 700 }}>●</span>}
                                </Box>
                            </li>
                        );
                    }}
                    getOptionLabel={(option) => option.title}
                    isOptionEqualToValue={(option, value) => option.id === value.id}
                    disableClearable
                    disabled={!selectedAreaPath || loading}
                />
            </FormControl>

            {/* Feature Details Section */}
            {selectedFeature && (
                <Box sx={{ mt: 3, mb: 2, p: 2, borderRadius: 2, background: '#f5f5fa', boxShadow: 1 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#1976d2', mb: 1 }}>Feature Preview</Typography>
                    <Box sx={{ mb: 1 }}>
                        <Typography variant="body2"><b>State:</b> {selectedFeature.state}</Typography>
                        <Typography variant="body2"><b>Owner:</b> {selectedFeature.assignedTo || 'Unassigned'}</Typography>
                        <Typography variant="body2"><b>Feature:</b> {selectedFeature.title}</Typography>
                        <Typography variant="body2"><b>Story Count:</b> {storiesCount}</Typography>
                    </Box>
                    <Divider sx={{ my: 1 }} />
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#1976d2', mb: 1 }}>User Stories</Typography>
                    <Box sx={{ maxHeight: 180, overflowY: 'auto', pr: 1 }}>
                        {storiesCount === 0 || !stories.filter((story: import('../types').Story) => story.state !== 'Removed').length ? (
                            <Typography variant="body2" color="textSecondary">No user stories linked to this feature.</Typography>
                        ) : (
                            <Box>
                                {stories
                                    .filter((story: import('../types').Story) => story.state !== 'Removed')
                                    .map((story: import('../types').Story) => {
                                        const STATE_COLORS = {
                                            'new': 'primary',
                                            'gathering requirments': 'warning',
                                            'defined': 'info',
                                            'grooming': 'secondary',
                                            'ready for development': 'success',
                                            'active': 'primary',
                                            'closed': 'default',
                                            'on hold': 'error',
                                            'resolved': 'success',
                                            'accepted': 'info',
                                            'development complete': 'secondary',
                                            'ready for qa': 'warning',
                                            'qa complete': 'success',
                                            'qa in progress': 'secondary',
                                            'reopened': 'error',
                                        } as const;
                                        const stateKey = (story.state || '').toLowerCase();
                                        const chipColor = STATE_COLORS[stateKey as keyof typeof STATE_COLORS] || 'default';
                                        return (
                                            <Box key={story.id} sx={{ mb: 1, display: 'flex', gap: 1, alignItems: 'center' }}>
                                                <Chip label={`ID: ${story.id}`} size="small" color="primary" sx={{ fontWeight: 600 }} />
                                                <Chip label={`${story.state}`} size="small" color={chipColor} sx={{ fontWeight: 600 }} />
                                                <Chip label={`${story.assignedTo || 'Unassigned'}`} size="small" sx={{ fontWeight: 600 }} />
                                            </Box>
                                        );
                                    })}
                            </Box>
                        )}
                    </Box>
                </Box>
            )}

            {/* Loading Overlay */}
            {loading && (
                <Box className={styles.loadingOverlay} sx={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(245,245,250,0.7)', zIndex: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 2 }}>
                    <CircularProgress size={40} thickness={5} />
                </Box>
            )}
        </Box>
    );
};
