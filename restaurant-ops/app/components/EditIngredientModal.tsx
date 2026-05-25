'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

interface EditIngredientModalProps {
    ingredient: {
        id: string;
        name: string;
        unit: string;
        category: string | null;
        minThreshold: number;
        currentStock: number;
    };
    onClose: () => void;
}

export function EditIngredientModal({ ingredient, onClose }: EditIngredientModalProps) {
    const router = useRouter();
    const [saving, setSaving] = useState(false);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setSaving(true);

        const formData = new FormData(e.currentTarget);
        const data = {
            name: formData.get('name') as string,
            unit: formData.get('unit') as string,
            category: formData.get('category') as string || null,
            minThreshold: parseFloat(formData.get('minThreshold') as string),
            currentStock: parseFloat(formData.get('currentStock') as string),
        };

        try {
            const response = await fetch(`/api/ingredients/${ingredient.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });

            if (!response.ok) throw new Error('Failed to update');

            toast.success('Ingredient updated successfully');
            router.refresh();
            onClose();
        } catch (error) {
            toast.error('Failed to update ingredient');
            console.error(error);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
                <div className="sticky top-0 bg-white border-b border-neutral-200 px-6 py-4 flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-neutral-900">Edit Ingredient</h2>
                    <button
                        onClick={onClose}
                        className="p-1 hover:bg-neutral-100 rounded-lg transition-colors"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-neutral-700 mb-1">
                            Ingredient Name *
                        </label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            defaultValue={ingredient.name}
                            required
                            className="input"
                        />
                    </div>

                    <div>
                        <label htmlFor="unit" className="block text-sm font-medium text-neutral-700 mb-1">
                            Unit *
                        </label>
                        <select
                            id="unit"
                            name="unit"
                            defaultValue={ingredient.unit}
                            required
                            className="input"
                        >
                            <option value="kg">Kilogram (kg)</option>
                            <option value="g">Gram (g)</option>
                            <option value="l">Liter (l)</option>
                            <option value="ml">Milliliter (ml)</option>
                            <option value="pcs">Pieces (pcs)</option>
                        </select>
                    </div>

                    <div>
                        <label htmlFor="category" className="block text-sm font-medium text-neutral-700 mb-1">
                            Category
                        </label>
                        <input
                            type="text"
                            id="category"
                            name="category"
                            defaultValue={ingredient.category || ''}
                            placeholder="e.g., Meat, Spices"
                            className="input"
                        />
                    </div>

                    <div>
                        <label htmlFor="currentStock" className="block text-sm font-medium text-neutral-700 mb-1">
                            Current Stock
                        </label>
                        <input
                            type="number"
                            id="currentStock"
                            name="currentStock"
                            step="0.01"
                            defaultValue={ingredient.currentStock}
                            required
                            className="input"
                        />
                    </div>

                    <div>
                        <label htmlFor="minThreshold" className="block text-sm font-medium text-neutral-700 mb-1">
                            Min Threshold
                        </label>
                        <input
                            type="number"
                            id="minThreshold"
                            name="minThreshold"
                            step="0.01"
                            defaultValue={ingredient.minThreshold}
                            required
                            className="input"
                        />
                    </div>

                    <div className="flex gap-3 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="btn-secondary flex-1"
                            disabled={saving}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="btn-primary flex-1"
                            disabled={saving}
                        >
                            {saving ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
