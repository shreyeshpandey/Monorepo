import { useState, useEffect } from 'react';
import { Box, CircularProgress } from '@mui/material';
import axios from 'axios';
import { getAuthHeader } from '../utils';

interface AuthenticatedImageProps {
    src: string;
    alt?: string;
    style?: React.CSSProperties;
}

export const AuthenticatedImage = ({ src, alt = "Image", style }: AuthenticatedImageProps) => {
    const [imageSrc, setImageSrc] = useState<string>('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        const fetchImage = async () => {
            try {
                setLoading(true);
                setError(false);

                // Check if this is an Azure DevOps image that needs authentication
                if (src.includes('dev.azure.com') || src.includes('/_apis/wit/attachments/')) {
                    const response = await axios.get(src, {
                        headers: {
                            Authorization: `Basic ${getAuthHeader()}`,
                        },
                        responseType: 'blob',
                    });

                    // Convert blob to data URL
                    const blob = new Blob([response.data], { type: response.headers['content-type'] || 'image/png' });
                    const dataUrl = URL.createObjectURL(blob);
                    setImageSrc(dataUrl);
                } else {
                    // For non-Azure DevOps images, use directly
                    setImageSrc(src);
                }
            } catch (error) {
                console.error('Error fetching authenticated image:', error);
                setError(true);
            } finally {
                setLoading(false);
            }
        };

        if (src) {
            fetchImage();
        }
    }, [src]);

    // Cleanup function to revoke object URL when imageSrc changes or component unmounts
    useEffect(() => {
        return () => {
            if (imageSrc && imageSrc.startsWith('blob:')) {
                URL.revokeObjectURL(imageSrc);
            }
        };
    }, [imageSrc]);

    if (loading) {
        return (
            <Box 
                display="flex" 
                justifyContent="center" 
                alignItems="center" 
                p={2}
                style={{
                    minHeight: '100px',
                    backgroundColor: '#f5f5f5',
                    borderRadius: '4px',
                    ...style
                }}
            >
                <CircularProgress size={24} />
            </Box>
        );
    }

    if (error || !imageSrc) {
        return (
            <Box 
                p={2}
                style={{
                    backgroundColor: '#fff3cd',
                    border: '1px solid #ffeaa7',
                    borderRadius: '4px',
                    color: '#856404',
                    textAlign: 'center',
                    ...style
                }}
            >
                <div style={{ fontSize: '14px', marginBottom: '5px' }}>⚠️ Image could not be loaded</div>
                <div style={{ fontSize: '12px' }}>
                    <a href={src} target="_blank" rel="noopener noreferrer" style={{ color: '#1976d2', textDecoration: 'none' }}>
                        Open original link ↗
                    </a>
                </div>
            </Box>
        );
    }

    return (
        <img
            src={imageSrc}
            alt={alt}
            style={{
                maxWidth: '100%',
                height: 'auto',
                borderRadius: '4px',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                margin: '10px 0',
                display: 'block',
                ...style
            }}
            loading="lazy"
            onError={() => setError(true)}
        />
    );
};
