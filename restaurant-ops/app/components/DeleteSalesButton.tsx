'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

interface DeleteSalesButtonProps {
    salesId: string;
    dishName: string;
}

export function DeleteSalesButton({ salesId, dishName }: DeleteSalesButtonProps) {
    const router = useRouter();
    const [deleting, setDeleting] = useState(false);

    const handleDelete = async () => {
        if (!confirm(`Delete sales entry for "${dishName}"?`)) return;

        setDeleting(true);
        try {
            const response = await fetch(`/api/sales/${salesId}`, {
                method: 'DELETE',
            });

            if (!response.ok) throw new Error('Failed to delete');

            toast.success('Sales entry deleted');
            router.refresh();
        } catch (error) {
            toast.error('Failed to delete sales entry');
            console.error(error);
        } finally {
            setDeleting(false);
        }
    };

    return (
        <button
            onClick={handleDelete}
            disabled={deleting}
            className="p-2 hover:bg-red-100 rounded-lg transition-colors text-red-600 disabled:opacity-50"
            title="Delete sales entry"
        >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
        </button>
    );
}
