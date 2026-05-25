import { Box, Typography, Chip } from '@mui/material';
import type { Feature } from '../types';
import { getStateColor } from '../utils';
import styles from '../FeatureExplorer.module.scss';
import { HtmlContentWithImages } from './HtmlContentWithImages';

interface FeatureDetailsProps {
    feature: Feature;
}

export const FeatureDetails = ({ feature }: FeatureDetailsProps) => {
    return (
        <Box className={styles.featureDetailsSection} sx={{ background: '#f5f5fa', borderRadius: 2, boxShadow: 1, p: 3, mb: 3 }}>
            <Box className={styles.featureHeader}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#1976d2', fontSize: 18, mb: 2 }}>Feature Details</Typography>
                <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                    <Chip 
                        label={feature.state} 
                        color={getStateColor(feature.state)}
                        size="small"
                        sx={{ fontWeight: 600, fontSize: 15 }}
                    />
                    <Chip 
                        label={`ID: ${feature.id}`} 
                        variant="outlined"
                        size="small"
                        sx={{ fontWeight: 600, fontSize: 15 }}
                    />
                    {feature.assignedTo && feature.assignedTo !== 'Unassigned' && (
                        <Chip 
                            label={feature.assignedTo} 
                            variant="outlined"
                            size="small"
                            sx={{ fontWeight: 600, fontSize: 15 }}
                        />
                    )}
                </Box>
                {feature.description && (
                    <HtmlContentWithImages 
                        htmlContent={feature.description}
                        className={styles.featureDescription}
                    />
                )}
            </Box>
        </Box>
    );
};
