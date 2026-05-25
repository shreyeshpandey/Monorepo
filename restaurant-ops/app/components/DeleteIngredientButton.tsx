'use client';

import { useState } from 'react';
import { toast } from 'sonner';

export function DeleteIngredientButton({
    ingredientId,
    ingredientName
}: {
    ingredientId: string;
    ingredientName: string;
}) {
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDelete = async () => {
        if (!confirm(`Delete "${ingredientName}"? This will also remove it from all recipes.`)) {
            return;
        }

        setIsDeleting(true);

        try {
            const response = await fetch(`/api/ingredients/${ingredientId}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                toast.success(`Deleted ${ingredientName}`);
                window.location.reload();
            } else {
                toast.error('Failed to delete ingredient');
            }
        } catch (error) {
            toast.error('Error deleting ingredient');
            console.error(error);
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="text-xs text-red-600 hover:text-red-800 font-medium disabled:opacity-50 ml-2"
            title="Delete ingredient"
        >
            {isDeleting ? '...' : '×'}
        </button>
    );
}
