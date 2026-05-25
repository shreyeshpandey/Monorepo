'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

interface DishIngredient {
    ingredientId: string;
    ingredientName: string;
    quantity: number;
    bufferPercent: number;
    unit: string;
}

interface Ingredient {
    id: string;
    name: string;
    unit: string;
}

interface EditDishModalProps {
    dish: {
        id: string;
        name: string;
        servingSize: string | null;
    };
    dishIngredients: DishIngredient[];
    availableIngredients: Ingredient[];
    onClose: () => void;
}

export function EditDishModal({ dish, dishIngredients, availableIngredients, onClose }: EditDishModalProps) {
    const router = useRouter();
    const [saving, setSaving] = useState(false);
    const [ingredients, setIngredients] = useState<Map<string, { quantity: number; buffer: number }>>(
        new Map(dishIngredients.map(di => [di.ingredientId, { quantity: di.quantity, buffer: di.bufferPercent }]))
    );

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setSaving(true);

        const formData = new FormData(e.currentTarget);
        const data = {
            name: formData.get('name') as string,
            servingSize: formData.get('servingSize') as string || null,
            ingredients: Array.from(ingredients.entries()).map(([ingredientId, { quantity, buffer }]) => ({
                ingredientId,
                quantity,
                bufferPercent: buffer,
            })),
        };

        try {
            const response = await fetch(`/api/dishes/${dish.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });

            if (!response.ok) throw new Error('Failed to update');

            toast.success('Recipe updated successfully');
            router.refresh();
            onClose();
        } catch (error) {
            toast.error('Failed to update recipe');
            console.error(error);
        } finally {
            setSaving(false);
        }
    };

    const updateIngredient = (ingredientId: string, quantity: number, buffer: number) => {
        setIngredients(new Map(ingredients.set(ingredientId, { quantity, buffer })));
    };

    const removeIngredient = (ingredientId: string) => {
        const newMap = new Map(ingredients);
        newMap.delete(ingredientId);
        setIngredients(newMap);
    };

    const addIngredient = (ingredientId: string) => {
        if (!ingredients.has(ingredientId)) {
            setIngredients(new Map(ingredients.set(ingredientId, { quantity: 0, buffer: 0.1 })));
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
            <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full my-8">
                <div className="sticky top-0 bg-white border-b border-neutral-200 px-6 py-4 flex items-center justify-between rounded-t-xl">
                    <h2 className="text-lg font-semibold text-neutral-900">Edit Recipe</h2>
                    <button
                        onClick={onClose}
                        className="p-1 hover:bg-neutral-100 rounded-lg transition-colors"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {/* Dish Details */}
                    <div className="space-y-4">
                        <h3 className="text-sm font-semibold text-neutral-900">Recipe Details</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="name" className="block text-sm font-medium text-neutral-700 mb-1">
                                    Dish Name *
                                </label>
                                <input
                                    type="text"
                                    id="name"
                                    name="name"
                                    defaultValue={dish.name}
                                    required
                                    className="input"
                                />
                            </div>
                            <div>
                                <label htmlFor="servingSize" className="block text-sm font-medium text-neutral-700 mb-1">
                                    Serving Size
                                </label>
                                <input
                                    type="text"
                                    id="servingSize"
                                    name="servingSize"
                                    defaultValue={dish.servingSize || ''}
                                    placeholder="e.g., 1 plate"
                                    className="input"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Ingredients */}
                    <div className="space-y-4">
                        <h3 className="text-sm font-semibold text-neutral-900">Ingredients</h3>
                        <div className="space-y-2 max-h-60 overflow-y-auto">
                            {Array.from(ingredients.entries()).map(([ingredientId, { quantity, buffer }]) => {
                                const ingredient = availableIngredients.find(i => i.id === ingredientId);
                                if (!ingredient) return null;

                                return (
                                    <div key={ingredientId} className="flex items-center gap-2 p-3 bg-neutral-50 rounded-lg">
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-neutral-900 truncate">{ingredient.name}</p>
                                        </div>
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={quantity}
                                            onChange={(e) => updateIngredient(ingredientId, parseFloat(e.target.value) || 0, buffer)}
                                            className="w-24 px-2 py-1 text-sm border border-neutral-300 rounded"
                                            placeholder="Qty"
                                        />
                                        <span className="text-xs text-neutral-500 w-8">{ingredient.unit}</span>
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={buffer}
                                            onChange={(e) => updateIngredient(ingredientId, quantity, parseFloat(e.target.value) || 0.1)}
                                            className="w-20 px-2 py-1 text-sm border border-neutral-300 rounded"
                                            placeholder="Buffer"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => removeIngredient(ingredientId)}
                                            className="p-1 hover:bg-red-100 text-red-600 rounded transition-colors"
                                            title="Remove ingredient"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                            </svg>
                                        </button>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Add Ingredient */}
                        <div className="flex gap-2">
                            <select
                                className="input flex-1"
                                onChange={(e) => {
                                    if (e.target.value) {
                                        addIngredient(e.target.value);
                                        e.target.value = '';
                                    }
                                }}
                            >
                                <option value="">+ Add ingredient...</option>
                                {availableIngredients
                                    .filter(i => !ingredients.has(i.id))
                                    .map(i => (
                                        <option key={i.id} value={i.id}>{i.name}</option>
                                    ))}
                            </select>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3 pt-4 border-t">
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
