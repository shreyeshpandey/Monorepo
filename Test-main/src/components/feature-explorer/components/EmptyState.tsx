import { Box, Typography } from '@mui/material';
import { FolderOpenOutlined } from '@mui/icons-material';
import styles from '../FeatureExplorer.module.scss';

interface EmptyStateProps {
    title: string;
    subtitle: string;
}

export const EmptyState = ({ title, subtitle }: EmptyStateProps) => {
    return (
        <Box className={styles.emptyState}>
            <FolderOpenOutlined className={styles.emptyStateIcon} />
            <Typography variant="h6" gutterBottom>
                {title}
            </Typography>
            <Typography variant="body2" color="textSecondary">
                {subtitle}
            </Typography>
        </Box>
    );
};
