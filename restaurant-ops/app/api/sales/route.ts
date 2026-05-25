import { db } from '@/lib/db';
import { dailySales, dishes } from '@/lib/db/schema';
import { eq, desc } from 'drizzle-orm';

export async function GET() {
    try {
        const allSales = await db
            .select({
                id: dailySales.id,
                date: dailySales.date,
                dishId: dailySales.dishId,
                dishName: dishes.name,
                quantity: dailySales.quantity,
                createdAt: dailySales.createdAt,
            })
            .from(dailySales)
            .innerJoin(dishes, eq(dailySales.dishId, dishes.id))
            .orderBy(desc(dailySales.date), desc(dailySales.createdAt));

        return Response.json(allSales);
    } catch (error) {
        console.error('Error fetching sales:', error);
        return Response.json({ error: 'Failed to fetch sales' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { dishId, quantity, date } = body;

        await db.insert(dailySales).values({
            dishId,
            quantity,
            date: new Date(date),
        });

        return Response.json({ success: true });
    } catch (error) {
        console.error('Error adding sales:', error);
        return Response.json({ error: 'Failed to add sales' }, { status: 500 });
    }
}
