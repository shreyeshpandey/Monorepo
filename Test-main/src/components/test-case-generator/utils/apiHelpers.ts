// API helper utilities
export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
    statusCode?: number;
}

export const createApiHeaders = (token?: string): HeadersInit => {
    const headers: HeadersInit = {
        'Content-Type': 'application/json',
    };
    
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    
    return headers;
};

export const handleApiResponse = async <T>(response: Response): Promise<ApiResponse<T>> => {
    try {
        if (response.ok) {
            const data = await response.json();
            return {
                success: true,
                data,
                statusCode: response.status
            };
        } else {
            const errorText = await response.text();
            return {
                success: false,
                error: errorText || `HTTP ${response.status}: ${response.statusText}`,
                statusCode: response.status
            };
        }
    } catch (error) {
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error occurred',
            statusCode: response.status
        };
    }
};

export const buildQueryString = (params: Record<string, unknown>): string => {
    const searchParams = new URLSearchParams();
    
    Object.entries(params).forEach(([key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
            searchParams.append(key, String(value));
        }
    });
    
    const queryString = searchParams.toString();
    return queryString ? `?${queryString}` : '';
};

export const delay = (ms: number): Promise<void> => {
    return new Promise(resolve => setTimeout(resolve, ms));
};

export const retryApiCall = async <T>(
    apiCall: () => Promise<T>,
    maxRetries: number = 3,
    delayMs: number = 1000
): Promise<T> => {
    let lastError: Error;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            return await apiCall();
        } catch (error) {
            lastError = error instanceof Error ? error : new Error('Unknown error');
            
            if (attempt === maxRetries) {
                throw lastError;
            }
            
            await delay(delayMs * attempt);
        }
    }
    
    throw lastError!;
};
