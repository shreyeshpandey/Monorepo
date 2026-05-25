import { useEffect } from 'react';
import axios from 'axios';
import { getAuthHeader } from '../utils';

export const useAzureDevOpsImages = (containerRef: React.RefObject<HTMLElement>) => {
    useEffect(() => {
        const loadAzureDevOpsImages = async () => {
            if (!containerRef.current) return;

            const azureImageDivs = containerRef.current.querySelectorAll('.azure-devops-image');
            
            for (const div of azureImageDivs) {
                const htmlDiv = div as HTMLElement;
                const src = htmlDiv.getAttribute('data-src');
                if (!src) continue;
                console.log('[AzureDevOpsImages] Fetching image src:', src);
                const pat = getAuthHeader();
                console.log('[AzureDevOpsImages] PAT header:', pat);
                try {
                    // Show loading state
                    htmlDiv.innerHTML = 'Loading image...';
                    htmlDiv.style.cssText = `
                        min-height: 100px; 
                        background: #f5f5f5; 
                        border: 1px solid #ddd; 
                        border-radius: 4px; 
                        margin: 10px 0; 
                        padding: 20px; 
                        text-align: center; 
                        color: #666;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                    `;

                    // Fetch the image with authentication
                    const response = await axios.get(src, {
                        headers: {
                            Authorization: `Basic ${pat}`,
                        },
                        responseType: 'blob',
                    });
                    console.log('[AzureDevOpsImages] Response status:', response.status);
                    console.log('[AzureDevOpsImages] Response content-type:', response.headers['content-type']);

                    // Create blob URL
                    const blob = new Blob([response.data], { 
                        type: response.headers['content-type'] || 'image/png' 
                    });
                    const blobUrl = URL.createObjectURL(blob);

                    // Replace div with actual image
                    const img = document.createElement('img');
                    img.src = blobUrl;
                    img.style.cssText = `
                        max-width: 100%; 
                        height: auto; 
                        border-radius: 4px; 
                        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1); 
                        margin: 10px 0; 
                        display: block;
                    `;
                    img.alt = 'Azure DevOps Image';
                    
                    // Add error handling
                    img.onerror = () => {
                        URL.revokeObjectURL(blobUrl);
                        htmlDiv.innerHTML = `
                            <div style="color: #856404;">
                                <div style="font-size: 14px; margin-bottom: 5px;">⚠️ Image could not be loaded</div>
                                <div style="font-size: 12px;">
                                    <a href="${src}" target="_blank" rel="noopener noreferrer" style="color: #1976d2; text-decoration: none;">
                                        Open in Azure DevOps ↗
                                    </a>
                                </div>
                            </div>
                        `;
                        htmlDiv.style.cssText = `
                            background-color: #fff3cd;
                            border: 1px solid #ffeaa7;
                            border-radius: 4px;
                            padding: 15px;
                            margin: 10px 0;
                            color: #856404;
                            text-align: center;
                        `;
                    };

                    // Replace the div with the image
                    if (htmlDiv.parentNode) {
                        htmlDiv.parentNode.replaceChild(img, htmlDiv);
                        console.log('[AzureDevOpsImages] Image inserted via parentNode.replaceChild:', img.src);
                    } else {
                        htmlDiv.innerHTML = '';
                        htmlDiv.appendChild(img);
                        console.log('[AzureDevOpsImages] Image inserted via appendChild:', img.src);
                    }

                    // Cleanup: Store the blob URL for later cleanup
                    img.setAttribute('data-blob-url', blobUrl);

                } catch (error) {
                    console.error('Error loading Azure DevOps image:', error);
                    
                    // Show error state
                    htmlDiv.innerHTML = `
                        <div style="color: #856404;">
                            <div style="font-size: 14px; margin-bottom: 5px;">⚠️ Image could not be loaded</div>
                            <div style="font-size: 12px;">
                                <a href="${src}" target="_blank" rel="noopener noreferrer" style="color: #1976d2; text-decoration: none;">
                                    Open in Azure DevOps ↗
                                </a>
                            </div>
                        </div>
                    `;
                    htmlDiv.style.cssText = `
                        background-color: #fff3cd;
                        border: 1px solid #ffeaa7;
                        border-radius: 4px;
                        padding: 15px;
                        margin: 10px 0;
                        color: #856404;
                        text-align: center;
                    `;
                }
            }
        };

        // Load images after a short delay to ensure DOM is ready
        const timeoutId = setTimeout(loadAzureDevOpsImages, 100);

        return () => {
            clearTimeout(timeoutId);
            // Cleanup blob URLs when component unmounts
            if (containerRef.current) {
                const images = containerRef.current.querySelectorAll('img[data-blob-url]');
                images.forEach((img) => {
                    const blobUrl = img.getAttribute('data-blob-url');
                    if (blobUrl) {
                        URL.revokeObjectURL(blobUrl);
                    }
                });
            }
        };
    }, []); // Only run once on mount
};
