'use client';

import { useState } from 'react';
import { toast } from 'sonner';

export function DeleteDishButton({ dishId, dishName }: { dishId: string; dishName: string }) {
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDelete = async () => {
        if (!confirm(`Delete "${dishName}"? This will also remove its recipe data.`)) {
            return;
        }

        setIsDeleting(true);

        try {
            const response = await fetch(`/api/dishes/${dishId}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                toast.success(`Deleted ${dishName}`);
                window.location.reload();
            } else {
                toast.error('Failed to delete dish');
            }
        } catch (error) {
            toast.error('Error deleting dish');
            console.error(error);
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="text-sm text-red-600 hover:text-red-800 font-medium disabled:opacity-50"
        >
            {isDeleting ? 'Deleting...' : 'Delete'}
        </button>
    );
}
