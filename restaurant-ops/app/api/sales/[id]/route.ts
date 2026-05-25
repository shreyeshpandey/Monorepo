import { db } from '@/lib/db';
import { dailySales } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { NextRequest } from 'next/server';

export async function PATCH(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const body = await request.json();
        const { dishId, quantity, date } = body;

        await db
            .update(dailySales)
            .set({
                dishId,
                quantity,
                date: new Date(date),
            })
            .where(eq(dailySales.id, params.id));

        return Response.json({ success: true });
    } catch (error) {
        console.error('Error updating sales:', error);
        return Response.json({ error: 'Failed to update sales' }, { status: 500 });
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        await db.delete(dailySales).where(eq(dailySales.id, params.id));
        return Response.json({ success: true });
    } catch (error) {
        console.error('Error deleting sales:', error);
        return Response.json({ error: 'Failed to delete sales' }, { status: 500 });
    }
}
