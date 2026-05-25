import { db } from '@/lib/db';
import { ingredients, dishIngredients } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { NextRequest } from 'next/server';

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
    await db.delete(dishIngredients).where(eq(dishIngredients.ingredientId, params.id));
    await db.delete(ingredients).where(eq(ingredients.id, params.id));
    return Response.json({ success: true });
}

export async function PATCH(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const body = await request.json();
        const { name, unit, category, minThreshold, currentStock } = body;

        await db
            .update(ingredients)
            .set({
                name,
                unit,
                category,
                minThreshold,
                currentStock,
            })
            .where(eq(ingredients.id, params.id));

        return Response.json({ success: true });
    } catch (error) {
        console.error('Error updating ingredient:', error);
        return Response.json({ error: 'Failed to update ingredient' }, { status: 500 });
    }
}
