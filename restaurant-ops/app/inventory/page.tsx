'use client';

import { useState, useEffect } from 'react';
import { DeleteIngredientButton } from '../components/DeleteIngredientButton';
import { EditIngredientModal } from '../components/EditIngredientModal';
import { toast } from 'sonner';
import { exportToCSV } from '@/lib/exportUtils';

interface Ingredient {
    id: string;
    name: string;
    unit: string;
    category: string | null;
    minThreshold: number;
    currentStock: number;
}

export default function InventoryPage() {
    const [ingredients, setIngredients] = useState<Ingredient[]>([]);
    const [loading, setLoading] = useState(true);
    const [editingIngredient, setEditingIngredient] = useState<Ingredient | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [selectedIngredients, setSelectedIngredients] = useState<Set<string>>(new Set());

    const loadIngredients = async () => {
        try {
            const response = await fetch('/api/ingredients');
            const data = await response.json();
            setIngredients(data);
        } catch (error) {
            toast.error('Failed to load ingredients');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadIngredients();
    }, []);

    const toggleSelection = (id: string) => {
        const newSelection = new Set(selectedIngredients);
        if (newSelection.has(id)) {
            newSelection.delete(id);
        } else {
            newSelection.add(id);
        }
        setSelectedIngredients(newSelection);
    };

    const toggleAll = () => {
        if (selectedIngredients.size === ingredients.length) {
            setSelectedIngredients(new Set());
        } else {
            setSelectedIngredients(new Set(ingredients.map(i => i.id)));
        }
    };

    const handleBulkDelete = async () => {
        if (!confirm(`Are you sure you want to delete ${selectedIngredients.size} ingredients?`)) return;

        try {
            const response = await fetch('/api/ingredients/bulk-delete', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ids: Array.from(selectedIngredients) }),
            });

            if (!response.ok) throw new Error('Failed to delete');

            toast.success('Ingredients deleted successfully');
            setSelectedIngredients(new Set());
            loadIngredients();
        } catch (error) {
            toast.error('Failed to delete ingredients');
            console.error(error);
        }
    };

    const handleAddIngredient = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);

        const data = {
            name: formData.get('name') as string,
            unit: formData.get('unit') as string,
            category: (formData.get('category') as string) || null,
            minThreshold: parseFloat(formData.get('minThreshold') as string || '0'),
        };

        try {
            const response = await fetch('/api/ingredients', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });

            if (!response.ok) throw new Error('Failed to add');

            toast.success('Ingredient added successfully');
            e.currentTarget.reset();
            loadIngredients();
        } catch (error) {
            toast.error('Failed to add ingredient');
            console.error(error);
        }
    };

    const quickUpdateStock = async (ingredientId: string, adjustment: number) => {
        const ingredient = ingredients.find(i => i.id === ingredientId);
        if (!ingredient) return;

        const newStock = Math.max(0, ingredient.currentStock + adjustment);

        try {
            const response = await fetch(`/api/ingredients/${ingredientId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...ingredient, currentStock: newStock }),
            });

            if (!response.ok) throw new Error('Failed to update');

            // Update local state immediately for better UX
            setIngredients(ingredients.map(i =>
                i.id === ingredientId ? { ...i, currentStock: newStock } : i
            ));

            toast.success(`Stock ${adjustment > 0 ? 'increased' : 'decreased'}`);
        } catch (error) {
            toast.error('Failed to update stock');
            console.error(error);
        }
    };

    const handleExportInventory = () => {
        const exportData = ingredients.map(ing => ({
            Name: ing.name,
            Category: ing.category || 'Uncategorized',
            'Current Stock': ing.currentStock,
            Unit: ing.unit,
            'Min Threshold': ing.minThreshold,
            'Status': ing.currentStock < ing.minThreshold ? 'LOW' : 'OK'
        }));

        exportToCSV(exportData, 'inventory');
        toast.success('Inventory exported successfully');
    };

    const filteredIngredients = ingredients.filter(i => {
        const matchesSearch = i.name.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = categoryFilter === 'all' || i.category === categoryFilter;
        return matchesSearch && matchesCategory;
    });

    return (
        <main className="bg-neutral-50 py-8 px-4 sm:px-6 lg:px-8 min-h-screen">
            <div className="max-w-7xl mx-auto pb-24"> {/* Added padding bottom for sticky bar */}
                {/* Header */}
                <header className="mb-6 flex items-start justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold text-neutral-900 mb-1">Inventory Management</h1>
                        <p className="text-sm text-neutral-500">Track stock levels and manage ingredients</p>
                    </div>
                    {ingredients.length > 0 && (
                        <button
                            onClick={handleExportInventory}
                            className="btn-secondary flex items-center gap-2"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            Export CSV
                        </button>
                    )}
                </header>

                {/* Add New Ingredient */}
                <div className="card p-6 mb-6">
                    <h2 className="text-base font-semibold text-neutral-900 mb-4">Add New Ingredient</h2>
                    <form onSubmit={handleAddIngredient} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="name" className="block text-sm font-medium text-neutral-700 mb-1">
                                    Ingredient Name *
                                </label>
                                <input
                                    type="text"
                                    id="name"
                                    name="name"
                                    required
                                    placeholder="e.g., Chicken"
                                    className="input"
                                />
                            </div>
                            <div>
                                <label htmlFor="unit" className="block text-sm font-medium text-neutral-700 mb-1">
                                    Unit *
                                </label>
                                <select id="unit" name="unit" required className="input">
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
                                    placeholder="e.g., Meat, Spices"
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
                                    defaultValue="0"
                                    placeholder="Low stock alert"
                                    className="input"
                                />
                            </div>
                        </div>
                        <button type="submit" className="btn-primary w-full">
                            Add Ingredient
                        </button>
                    </form>
                </div>

                {/* Current Stock */}
                {loading ? (
                    <div className="card p-6">
                        <div className="h-20 bg-neutral-100 rounded animate-pulse mb-3"></div>
                        <div className="h-20 bg-neutral-100 rounded animate-pulse mb-3"></div>
                        <div className="h-20 bg-neutral-100 rounded animate-pulse"></div>
                    </div>
                ) : ingredients.length > 0 ? (
                    <>
                        {/* Search and Filter */}
                        <div className="card p-4 mb-4">
                            <div className="flex flex-col sm:flex-row gap-3">
                                <div className="flex-1">
                                    <div className="relative">
                                        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                        </svg>
                                        <input
                                            type="text"
                                            placeholder="Search ingredients..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            className="w-full pl-10 pr-4 py-2 border border-neutral-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        />
                                    </div>
                                </div>
                                <select
                                    value={categoryFilter}
                                    onChange={(e) => setCategoryFilter(e.target.value)}
                                    className="px-4 py-2 border border-neutral-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                >
                                    <option value="all">All Categories</option>
                                    {Array.from(new Set(ingredients.map(i => i.category).filter(Boolean))).map(category => (
                                        <option key={category} value={category as string}>{category}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="card p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="text-base font-semibold text-neutral-900">
                                        Current Stock Levels
                                        {(searchQuery || categoryFilter !== 'all') && (
                                            <span className="ml-2 text-sm font-normal text-neutral-500">
                                                ({filteredIngredients.length} items)
                                            </span>
                                        )}
                                    </h2>
                                    {ingredients.length > 1 && (
                                        <button
                                            onClick={toggleAll}
                                            className="text-sm font-medium text-blue-600 hover:text-blue-700"
                                        >
                                            {selectedIngredients.size === ingredients.length ? 'Deselect All' : 'Select All'}
                                        </button>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    {filteredIngredients.map((ingredient) => {
                                        const isLow = ingredient.currentStock < ingredient.minThreshold;
                                        const isSelected = selectedIngredients.has(ingredient.id);

                                        return (
                                            <div
                                                key={ingredient.id}
                                                className={`card-hover p-4 rounded-lg border transition-all ${isSelected
                                                        ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-500'
                                                        : isLow ? 'border-red-200 bg-red-50' : 'border-neutral-200'
                                                    }`}
                                            >
                                                <div className="flex items-center justify-between gap-4">
                                                    <div className="flex items-center gap-3 flex-1 min-w-0">
                                                        <input
                                                            type="checkbox"
                                                            checked={isSelected}
                                                            onChange={() => toggleSelection(ingredient.id)}
                                                            className="w-4 h-4 text-blue-600 rounded border-neutral-300 focus:ring-blue-500 cursor-pointer"
                                                        />
                                                        <div className="min-w-0 flex-1">
                                                            <div className="flex items-center gap-2 mb-1">
                                                                <span className="font-medium text-neutral-900 truncate">
                                                                    {ingredient.name}
                                                                </span>
                                                                {isLow && (
                                                                    <span className="text-xs bg-red-500 text-white px-2 py-0.5 rounded-full">
                                                                        LOW
                                                                    </span>
                                                                )}
                                                            </div>
                                                            {ingredient.category && (
                                                                <div className="text-xs text-neutral-500">{ingredient.category}</div>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {!isSelected && (
                                                        <div className="flex items-center gap-2">
                                                            {/* Quick Decrease Button */}
                                                            <button
                                                                type="button"
                                                                onClick={() => quickUpdateStock(ingredient.id, -1)}
                                                                className="p-1.5 hover:bg-red-100 text-red-600 rounded-lg transition-colors"
                                                                title="Decrease by 1"
                                                            >
                                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                                                                </svg>
                                                            </button>

                                                            {/* Stock Display */}
                                                            <div className="flex items-center gap-1.5 px-3 py-2 bg-neutral-100 rounded-lg min-w-[100px]">
                                                                <span className="font-semibold text-neutral-900 tabular-nums">
                                                                    {ingredient.currentStock.toFixed(1)}
                                                                </span>
                                                                <span className="text-sm text-neutral-600">{ingredient.unit}</span>
                                                            </div>

                                                            {/* Quick Increase Button */}
                                                            <button
                                                                type="button"
                                                                onClick={() => quickUpdateStock(ingredient.id, 1)}
                                                                className="p-1.5 hover:bg-green-100 text-green-600 rounded-lg transition-colors"
                                                                title="Increase by 1"
                                                            >
                                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                                                </svg>
                                                            </button>

                                                            {/* Edit Button */}
                                                            <button
                                                                type="button"
                                                                onClick={() => setEditingIngredient(ingredient)}
                                                                className="p-2 hover:bg-neutral-100 rounded-lg transition-colors"
                                                                title="Edit ingredient"
                                                            >
                                                                <svg className="w-4 h-4 text-neutral-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                                </svg>
                                                            </button>

                                                            {/* Delete Button */}
                                                            <DeleteIngredientButton
                                                                ingredientId={ingredient.id}
                                                                ingredientName={ingredient.name}
                                                            />
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="card p-12 text-center">
                        <div className="text-6xl mb-4">📦</div>
                        <h3 className="text-lg font-semibold text-neutral-900 mb-2">No Ingredients Yet</h3>
                        <p className="text-neutral-600">Add your first ingredient above</p>
                    </div>
                )}
            </div>

            {/* Bulk Action Bar - Sticky Bottom */}
            {selectedIngredients.size > 0 && (
                <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-full max-w-lg px-4 z-50">
                    <div className="bg-white rounded-full shadow-xl border border-neutral-200 p-2 pl-6 flex items-center justify-between animate-in slide-in-from-bottom duration-300">
                        <span className="font-medium text-neutral-900">
                            {selectedIngredients.size} selected
                        </span>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setSelectedIngredients(new Set())}
                                className="px-3 py-1.5 text-sm font-medium text-neutral-500 hover:text-neutral-700 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleBulkDelete}
                                className="px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-full transition-colors flex items-center gap-2"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                                Delete Selected
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit Modal */}
            {editingIngredient && (
                <EditIngredientModal
                    ingredient={editingIngredient}
                    onClose={() => {
                        setEditingIngredient(null);
                        loadIngredients();
                    }}
                />
            )}
        </main>
    );
}
