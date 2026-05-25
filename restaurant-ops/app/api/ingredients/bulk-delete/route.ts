import { db } from '@/lib/db';
import { ingredients } from '@/lib/db/schema';
import { inArray } from 'drizzle-orm';
import { NextRequest } from 'next/server';

export async function POST(request: NextRequest) {
    try {
        const { ids } = await request.json();

        if (!ids || !Array.isArray(ids) || ids.length === 0) {
            return Response.json({ error: 'No IDs provided' }, { status: 400 });
        }

        await db.delete(ingredients).where(inArray(ingredients.id, ids));

        return Response.json({ success: true, count: ids.length });
    } catch (error) {
        console.error('Error deleting ingredients:', error);
        return Response.json({ error: 'Failed to delete ingredients' }, { status: 500 });
    }
}
