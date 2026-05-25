import React, { useMemo } from 'react';
import { Box } from '@mui/material';
import { processHtmlContent } from '../utils';
import { AuthenticatedImage } from './AuthenticatedImage';

interface HtmlContentWithImagesProps {
    htmlContent: string;
    className?: string;
}

export const HtmlContentWithImages = ({ htmlContent, className }: HtmlContentWithImagesProps) => {
    // Support both object and string return from processHtmlContent
    const processed = useMemo(() => processHtmlContent(htmlContent), [htmlContent]);
    let processedHtml: string = '';
    let imageUrls: string[] = [];
    if (typeof processed === 'string') {
        processedHtml = processed;
    } else if (processed && typeof processed === 'object') {
        processedHtml = processed.processedHtml || '';
        imageUrls = processed.imageUrls || [];
    }

    // Custom component to render the processed HTML and replace image placeholders
    const renderContent = () => {
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = processedHtml;
        
        // Find all image placeholders and replace them with React components
        const placeholders = tempDiv.querySelectorAll('.authenticated-image-placeholder');
        
        const elements: React.ReactNode[] = [];
        let lastIndex = 0;
        
        placeholders.forEach((placeholder, index) => {
            const imageSrc = placeholder.getAttribute('data-image-src');
            const imageIndex = parseInt(placeholder.getAttribute('data-image-index') || '0');
            
            // Add HTML content before this image
            const beforeHtml = tempDiv.innerHTML.substring(
                lastIndex, 
                tempDiv.innerHTML.indexOf(placeholder.outerHTML)
            );
            
            if (beforeHtml.trim()) {
                elements.push(
                    <div 
                        key={`html-${index}`}
                        dangerouslySetInnerHTML={{ __html: beforeHtml }} 
                    />
                );
            }
            
            // Add the authenticated image component
            if (imageSrc) {
                elements.push(
                    <AuthenticatedImage 
                        key={`img-${imageIndex}`}
                        src={imageSrc}
                        alt={`Image ${imageIndex + 1}`}
                    />
                );
            }
            
            lastIndex = tempDiv.innerHTML.indexOf(placeholder.outerHTML) + placeholder.outerHTML.length;
        });
        
        // Add any remaining HTML content
        const remainingHtml = tempDiv.innerHTML.substring(lastIndex);
        if (remainingHtml.trim()) {
            elements.push(
                <div 
                    key="html-remaining"
                    dangerouslySetInnerHTML={{ __html: remainingHtml }} 
                />
            );
        }
        
        return elements;
    };

    // If no images, just render the HTML directly
    if (!imageUrls || imageUrls.length === 0) {
        return (
            <div 
                className={className}
                dangerouslySetInnerHTML={{ __html: processedHtml || htmlContent }} 
            />
        );
    }

    return (
        <Box className={className}>
            {renderContent()}
        </Box>
    );
};
