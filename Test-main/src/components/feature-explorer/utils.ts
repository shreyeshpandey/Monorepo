import type { AreaNode, Feature, Story, WorkItem, WorkItemLink } from './types';

/**
 * Get authorization header for Azure DevOps API calls
 */
export const getAuthHeader = (): string => {
    const pat = window.env?.ADO_PAT || localStorage.getItem("pat") || "";
    return btoa(`:${pat}`);
};

/**
 * Recursively traverse area path nodes and extract all paths
 */
export const extractAreaPaths = (node: AreaNode, prefix = ''): string[] => {
    const paths: string[] = [];
    const fullPath = prefix ? `${prefix}\\${node.name}` : node.name;
    paths.push(fullPath);
    
    if (node.children?.length) {
        node.children.forEach((child) => {
            paths.push(...extractAreaPaths(child, fullPath));
        });
    }
    
    return paths;
};

/**
 * Sort paths alphabetically, case-insensitive
 */
export const sortPathsAlphabetically = (paths: string[]): string[] => {
    return paths.sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));
};

/**
 * Transform Azure DevOps work item to Feature interface
 */
export const transformWorkItemToFeature = (item: WorkItem): Feature => ({
    id: item.id.toString(),
    title: (item.fields['System.Title'] as string) || 'Untitled Feature',
    description: (item.fields['System.Description'] as string) || '',
    state: (item.fields['System.State'] as string) || 'New',
    areaPath: (item.fields['System.AreaPath'] as string) || '',
    assignedTo: (item.fields['System.AssignedTo'] as { displayName?: string })?.displayName || 'Unassigned'
});

/**
 * Transform Azure DevOps work item to Story interface
 */
export const transformWorkItemToStory = (item: WorkItem): Story => ({
    id: item.id.toString(),
    title: (item.fields['System.Title'] as string) || 'Untitled Story',
    description: (item.fields['System.Description'] as string) || '',
    state: (item.fields['System.State'] as string) || 'New',
    iterationPath: (item.fields['System.IterationPath'] as string) || '',
    assignedTo: (item.fields['System.AssignedTo'] as { displayName?: string })?.displayName || 'Unassigned',
    storyPoints: (item.fields['Microsoft.VSTS.Scheduling.StoryPoints'] as number) || 0
});

/**
 * Extract work item IDs from query response
 */
export const extractWorkItemIds = (queryResponse: { workItems?: { id: number }[] }): number[] => {
    return queryResponse.workItems?.map(wi => wi.id) || [];
};

/**
 * Extract work item IDs from work item links query response
 */
export const extractWorkItemIdsFromLinks = (queryResponse: { workItemLinks?: WorkItemLink[] }): number[] => {
    return queryResponse.workItemLinks?.map(wil => wil.target.id) || [];
};

/**
 * Get state color based on work item state
 */
export const getStateColor = (state: string): 'primary' | 'info' | 'success' | 'default' | 'secondary' => {
    switch (state?.toLowerCase()) {
        case 'new':
            return 'primary';
        case 'active':
            return 'info';
        case 'resolved':
            return 'success';
        case 'closed':
            return 'default';
        default:
            return 'secondary';
    }
};

/**
 * Create request headers for Azure DevOps API
 */
export const createApiHeaders = (includeContentType = false) => {
    const headers: Record<string, string> = {
        Authorization: `Basic ${getAuthHeader()}`
    };
    
    if (includeContentType) {
        headers['Content-Type'] = 'application/json';
    }
    
    return headers;
};

/**
 * Process HTML content to handle images with better authentication support
 */
export const processHtmlContent = (htmlContent: string): { processedHtml: string, imageUrls: string[] } => {
    if (!htmlContent) return { processedHtml: '', imageUrls: [] };
    const imageUrls: string[] = [];
    // Replace <img> tags and collect Azure DevOps image URLs
    const processedHtml = htmlContent.replace(
        /<img([^>]*?)src=["']([^"']*?)["']([^>]*?)>/gi,
        (_match, beforeSrc, src, afterSrc) => {
            if (src.includes('/_apis/wit/attachments/') || src.includes('/workitems/') || src.includes('dev.azure.com')) {
                imageUrls.push(src);
                return `<div class="authenticated-image-placeholder" data-image-src="${src}" data-image-index="${imageUrls.length - 1}" style="min-height: 100px; background: #f5f5f5; border: 1px solid #ddd; border-radius: 4px; margin: 10px 0; padding: 20px; text-align: center; color: #666;">Loading Azure DevOps image...</div>`;
            }
            const styleAttr = afterSrc.includes('style=') ? afterSrc : ` style="max-width: 100%; height: auto; border-radius: 4px; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1); margin: 10px 0; display: block;"${afterSrc}`;
            return `<img${beforeSrc}src="${src}"${styleAttr}>`;
        }
    );
    return { processedHtml, imageUrls };
};
