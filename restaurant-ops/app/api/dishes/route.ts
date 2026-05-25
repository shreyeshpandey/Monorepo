import { db } from '@/lib/db';
import { dishes, dishIngredients, ingredients } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export async function GET() {
    try {
        const allDishes = await db
            .select({
                id: dishes.id,
                name: dishes.name,
                servingSize: dishes.servingSize,
            })
            .from(dishes);

        // Get ingredients for each dish
        const dishesWithIngredients = await Promise.all(
            allDishes.map(async (dish) => {
                const dishIngs = await db
                    .select({
                        ingredientId: dishIngredients.ingredientId,
                        ingredientName: ingredients.name,
                        quantity: dishIngredients.quantity,
                        bufferPercent: dishIngredients.bufferPercent,
                        unit: ingredients.unit,
                    })
                    .from(dishIngredients)
                    .innerJoin(ingredients, eq(dishIngredients.ingredientId, ingredients.id))
                    .where(eq(dishIngredients.dishId, dish.id));

                return {
                    ...dish,
                    ingredients: dishIngs,
                };
            })
        );

        return Response.json(dishesWithIngredients);
    } catch (error) {
        console.error('Error fetching dishes:', error);
        return Response.json({ error: 'Failed to fetch dishes' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { name, servingSize, ingredients: ingredientsList } = body;

        // Create the dish
        const [newDish] = await db.insert(dishes).values({
            name,
            servingSize: servingSize || null,
        }).returning();

        // Add ingredients
        if (ingredientsList && ingredientsList.length > 0) {
            await db.insert(dishIngredients).values(
                ingredientsList.map((ing: any) => ({
                    dishId: newDish.id,
                    ingredientId: ing.ingredientId,
                    quantity: ing.quantity,
                    bufferPercent: ing.bufferPercent || 0.1,
                }))
            );
        }

        return Response.json({ success: true, id: newDish.id });
    } catch (error) {
        console.error('Error adding dish:', error);
        return Response.json({ error: 'Failed to add dish' }, { status: 500 });
    }
}
