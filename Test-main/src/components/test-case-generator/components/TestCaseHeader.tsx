// TestCaseHeader component - extracted from main component
import React from 'react';
import { CardHeader, Typography } from '@mui/material';
import { AddCircleOutlined, CloseOutlined } from '@mui/icons-material';
import { COMPONENT_TITLES } from '../constants';

interface TestCaseHeaderProps {
    onClose: () => void;
}

const TestCaseHeader: React.FC<TestCaseHeaderProps> = React.memo(({ onClose }) => {
    return (
        <CardHeader 
            title={
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <AddCircleOutlined />
                        <Typography variant="h6">{COMPONENT_TITLES.MAIN_TITLE}</Typography>
                    </div>
                    <CloseOutlined onClick={onClose} style={{ cursor: 'pointer' }} />
                </div>
            }
        />
    );
});

export default TestCaseHeader;
