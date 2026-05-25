'use client';

import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { toast } from 'sonner';

export function SuccessToast() {
    const searchParams = useSearchParams();

    useEffect(() => {
        if (searchParams.get('saved') === 'true') {
            toast.success('Sales saved successfully!');
            // Clean up the URL
            window.history.replaceState({}, '', '/');
        }
    }, [searchParams]);

    return null;
}
