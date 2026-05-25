'use client';

import { exportToCSV } from '@/lib/exportUtils';
import { toast } from 'sonner';

import { useState } from 'react';
import { EditDishModal } from './EditDishModal';
import { DeleteDishButton } from './DeleteDishButton';

interface Ingredient {
    id: string;
    name: string;
    unit: string;
}

interface DishIngredient {
    ingredientId: string;
    ingredientName: string;
    quantity: number;
    bufferPercent: number;
    unit: string;
}

interface Dish {
    id: string;
    name: string;
    servingSize: string | null;
    ingredients: DishIngredient[];
}

interface RecipesListProps {
    dishes: Dish[];
    availableIngredients: Ingredient[];
}

export function RecipesList({ dishes, availableIngredients }: RecipesListProps) {
    const [editingDish, setEditingDish] = useState<Dish | null>(null);
    const [searchQuery, setSearchQuery] = useState('');

    const filteredDishes = dishes.filter(dish =>
        dish.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleExportRecipes = () => {
        // Flatten the data: One row per ingredient per dish
        const exportData: any[] = [];

        dishes.forEach(dish => {
            if (dish.ingredients.length === 0) {
                exportData.push({
                    'Dish Name': dish.name,
                    'Serving Size': dish.servingSize || '',
                    'Ingredient': 'No ingredients',
                    'Quantity': '',
                    'Unit': '',
                    'Buffer %': ''
                });
            } else {
                dish.ingredients.forEach(ing => {
                    exportData.push({
                        'Dish Name': dish.name,
                        'Serving Size': dish.servingSize || '',
                        'Ingredient': ing.ingredientName,
                        'Quantity': ing.quantity,
                        'Unit': ing.unit,
                        'Buffer %': (ing.bufferPercent * 100).toFixed(0) + '%'
                    });
                });
            }
        });

        exportToCSV(exportData, 'recipes');
        toast.success('Recipes exported successfully');
    };

    return (
        <>
            {dishes.length > 0 && (
                <div className="mb-6 space-y-4">
                    {/* Search and Export */}
                    <div className="card p-4">
                        <div className="flex flex-col sm:flex-row gap-3">
                            <div className="relative flex-1">
                                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                                <input
                                    type="text"
                                    placeholder="Search recipes..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 border border-neutral-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>
                            <button
                                onClick={handleExportRecipes}
                                className="btn-secondary flex items-center gap-2 shrink-0"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                Export Recipes
                            </button>
                        </div>
                    </div>

                    <h2 className="text-lg font-semibold text-neutral-900">
                        Existing Recipes ({filteredDishes.length})
                    </h2>
                    {filteredDishes.map((dish) => (
                        <div
                            key={dish.id}
                            className="card card-hover p-6"
                        >
                            <div className="flex justify-between items-start mb-3">
                                <div>
                                    <h3 className="text-lg font-bold text-neutral-900 mb-1">
                                        {dish.name}
                                    </h3>
                                    {dish.servingSize && (
                                        <p className="text-sm text-neutral-600">
                                            Serving: {dish.servingSize}
                                        </p>
                                    )}
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => setEditingDish(dish)}
                                        className="p-2 hover:bg-neutral-100 rounded-lg transition-colors"
                                        title="Edit recipe"
                                    >
                                        <svg className="w-4 h-4 text-neutral-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                        </svg>
                                    </button>
                                    <DeleteDishButton dishId={dish.id} dishName={dish.name} />
                                </div>
                            </div>
                            <div className="space-y-2">
                                {dish.ingredients.map((ing, idx) => (
                                    <div
                                        key={idx}
                                        className="flex items-center text-sm text-neutral-700 bg-neutral-50 px-3 py-2 rounded-lg"
                                    >
                                        <span className="flex-1">{ing.ingredientName}</span>
                                        <span className="font-medium">
                                            {ing.quantity} {ing.unit}
                                            <span className="text-xs text-neutral-500 ml-2">
                                                (+{(ing.bufferPercent * 100).toFixed(0)}% buffer)
                                            </span>
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {editingDish && (
                <EditDishModal
                    dish={editingDish}
                    dishIngredients={editingDish.ingredients}
                    availableIngredients={availableIngredients}
                    onClose={() => setEditingDish(null)}
                />
            )}
        </>
    );
}
