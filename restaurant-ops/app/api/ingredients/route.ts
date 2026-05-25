import { db } from '@/lib/db';
import { ingredients } from '@/lib/db/schema';

export async function GET() {
    try {
        const allIngredients = await db.select().from(ingredients);
        return Response.json(allIngredients);
    } catch (error) {
        console.error('Error fetching ingredients:', error);
        return Response.json({ error: 'Failed to fetch ingredients' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { name, unit, category, minThreshold } = body;

        const result = await db.insert(ingredients).values({
            name,
            unit,
            category: category || null,
            minThreshold: minThreshold || 0,
            currentStock: 0,
        });

        return Response.json({ success: true, id: result.insertId });
    } catch (error) {
        console.error('Error adding ingredient:', error);
        return Response.json({ error: 'Failed to add ingredient' }, { status: 500 });
    }
}
