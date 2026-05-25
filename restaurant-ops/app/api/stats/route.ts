import { db } from '@/lib/db';
import { dailySales, dishes } from '@/lib/db/schema';
import { eq, and, gte, sql } from 'drizzle-orm';

export async function GET() {
    try {
        // Get total sales count from the last 7 days
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const salesStats = await db
            .select({
                totalSales: sql<number>`sum(${dailySales.quantity})`,
                uniqueDishes: sql<number>`count(distinct ${dailySales.dishId})`,
            })
            .from(dailySales)
            .where(gte(dailySales.date, sevenDaysAgo));

        const dishCount = await db.select({ count: sql<number>`count(*)` }).from(dishes);

        return Response.json({
            salesLast7Days: salesStats[0]?.totalSales || 0,
            activeDishes: salesStats[0]?.uniqueDishes || 0,
            totalDishes: dishCount[0]?.count || 0,
        });
    } catch (error) {
        console.error('Stats error:', error);
        return Response.json({ error: 'Failed to fetch stats' }, { status: 500 });
    }
}
