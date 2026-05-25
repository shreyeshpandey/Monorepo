import { db } from '@/lib/db';
import { dishes, dishIngredients } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { NextRequest } from 'next/server';

export async function PATCH(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const body = await request.json();
        const { name, servingSize, ingredients } = body;

        // Update dish details
        await db
            .update(dishes)
            .set({
                name,
                servingSize,
            })
            .where(eq(dishes.id, params.id));

        // Delete existing ingredients
        await db.delete(dishIngredients).where(eq(dishIngredients.dishId, params.id));

        // Insert updated ingredients
        if (ingredients && ingredients.length > 0) {
            await db.insert(dishIngredients).values(
                ingredients.map((ing: any) => ({
                    dishId: params.id,
                    ingredientId: ing.ingredientId,
                    quantity: ing.quantity,
                    bufferPercent: ing.bufferPercent,
                }))
            );
        }

        return Response.json({ success: true });
    } catch (error) {
        console.error('Error updating dish:', error);
        return Response.json({ error: 'Failed to update dish' }, { status: 500 });
    }
}
