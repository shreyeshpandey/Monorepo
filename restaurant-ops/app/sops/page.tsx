import { db } from '@/lib/db';
import { dishes, ingredients, dishIngredients } from '@/lib/db/schema';
import { revalidatePath } from 'next/cache';
import Link from 'next/link';
import { eq } from 'drizzle-orm';
import { DeleteDishButton } from '@/app/components/DeleteDishButton';
import { RecipesList } from '@/app/components/RecipesList';

export const dynamic = 'force-dynamic';

async function createDish(formData: FormData) {
    'use server';

    const name = formData.get('dishName') as string;
    const servingSize = formData.get('servingSize') as string;

    if (!name) return;

    // Create the dish
    const [newDish] = await db.insert(dishes).values({
        name,
        servingSize: servingSize || null,
    }).returning();

    // Add ingredients
    const ingredientEntries = [];
    for (const [key, value] of formData.entries()) {
        if (key.startsWith('qty-') && value && Number(value) > 0) {
            const ingredientId = key.replace('qty-', '');
            const bufferPercent = parseFloat(formData.get(`buffer-${ingredientId}`) as string || '0.1');

            ingredientEntries.push({
                dishId: newDish.id,
                ingredientId,
                quantity: parseFloat(value as string),
                bufferPercent,
            });
        }
    }

    if (ingredientEntries.length > 0) {
        await db.insert(dishIngredients).values(ingredientEntries);
    }

    revalidatePath('/sops');
}

export default async function SOPsPage() {
    const allDishes = await db
        .select({
            id: dishes.id,
            name: dishes.name,
            servingSize: dishes.servingSize,
        })
        .from(dishes);

    const allIngredients = await db.select().from(ingredients);

    // Get ingredients for each dish
    const dishesWithIngredients = await Promise.all(
        allDishes.map(async (dish) => {
            const sopData = await db
                .select({
                    ingredientId: dishIngredients.ingredientId,
                    ingredientName: ingredients.name,
                    quantity: dishIngredients.quantity,
                    unit: ingredients.unit,
                    bufferPercent: dishIngredients.bufferPercent,
                })
                .from(dishIngredients)
                .innerJoin(ingredients, eq(dishIngredients.ingredientId, ingredients.id))
                .where(eq(dishIngredients.dishId, dish.id));

            return {
                ...dish,
                ingredients: sopData,
            };
        })
    );

    return (
        <main className="bg-neutral-50 py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-5xl mx-auto">
                {/* Header */}
                <header className="mb-6">
                    <h1 className="text-3xl font-bold text-slate-900 mb-2">📖 Recipe Management (SOPs)</h1>
                    <p className="text-slate-600">Define dishes and their ingredient requirements</p>
                </header>

                {/* Existing Recipes */}
                <RecipesList
                    dishes={dishesWithIngredients}
                    availableIngredients={allIngredients}
                />

                {/* Create New Recipe */}
                <div className="bg-white rounded-xl p-6 shadow-md">
                    <h2 className="text-lg font-semibold text-slate-900 mb-4">
                        Create New Recipe
                    </h2>

                    {allIngredients.length > 0 ? (
                        <form action={createDish} className="space-y-6">
                            {/* Dish Details */}
                            <div className="space-y-4">
                                <div>
                                    <label htmlFor="dishName" className="block text-sm font-medium text-slate-700 mb-1">
                                        Dish Name *
                                    </label>
                                    <input
                                        type="text"
                                        id="dishName"
                                        name="dishName"
                                        required
                                        placeholder="e.g., Butter Chicken"
                                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="servingSize" className="block text-sm font-medium text-slate-700 mb-1">
                                        Serving Size
                                    </label>
                                    <input
                                        type="text"
                                        id="servingSize"
                                        name="servingSize"
                                        placeholder="e.g., 1 Bowl, 250g"
                                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                                    />
                                </div>
                            </div>

                            {/* Ingredients */}
                            <div>
                                <h3 className="text-sm font-medium text-slate-700 mb-3">
                                    Ingredients per Plate
                                </h3>
                                <div className="space-y-2 max-h-96 overflow-y-auto">
                                    {allIngredients.map((ingredient) => (
                                        <div
                                            key={ingredient.id}
                                            className="grid grid-cols-12 gap-3 items-center p-3 bg-slate-50 rounded-lg"
                                        >
                                            <label className="col-span-5 font-medium text-slate-900 text-sm">
                                                {ingredient.name}
                                            </label>
                                            <input
                                                type="number"
                                                name={`qty-${ingredient.id}`}
                                                step="0.01"
                                                min="0"
                                                placeholder="Qty"
                                                className="col-span-3 px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                                            />
                                            <span className="col-span-1 text-sm text-slate-600">
                                                {ingredient.unit}
                                            </span>
                                            <input
                                                type="number"
                                                name={`buffer-${ingredient.id}`}
                                                step="0.01"
                                                min="0"
                                                max="1"
                                                defaultValue="0.10"
                                                placeholder="Buffer"
                                                className="col-span-2 px-2 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                                            />
                                            <span className="col-span-1 text-xs text-slate-500">
                                                buffer
                                            </span>
                                        </div>
                                    ))}
                                </div>
                                <p className="text-xs text-slate-500 mt-2">
                                    Buffer: wastage allowance (0.10 = 10%)
                                </p>
                            </div>

                            <button
                                type="submit"
                                className="w-full bg-gradient-to-r from-amber-600 to-orange-600 text-white py-4 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all hover:scale-[1.02] active:scale-[0.98]"
                            >
                                Create Recipe
                            </button>
                        </form>
                    ) : (
                        <div className="text-center py-8">
                            <div className="text-6xl mb-4">🥘</div>
                            <h3 className="text-xl font-semibold text-slate-900 mb-2">
                                No Ingredients Available
                            </h3>
                            <p className="text-slate-600 mb-6">
                                Add ingredients first before creating recipes
                            </p>
                            <Link
                                href="/inventory"
                                className="inline-block bg-amber-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-amber-700 transition-colors"
                            >
                                Add Ingredients
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </main>
    );
}
