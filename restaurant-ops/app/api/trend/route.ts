import { db } from '@/lib/db';
import { dailySales, dishes } from '@/lib/db/schema';
import { sql, gte, eq } from 'drizzle-orm';

export async function GET() {
    try {
        // Get sales for the last 7 days, grouped by date
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        sevenDaysAgo.setHours(0, 0, 0, 0);

        const salesByDay = await db
            .select({
                date: sql<string>`date(${dailySales.date} / 1000, 'unixepoch')`,
                totalPlates: sql<number>`sum(${dailySales.quantity})`,
            })
            .from(dailySales)
            .where(gte(dailySales.date, sevenDaysAgo))
            .groupBy(sql`date(${dailySales.date} / 1000, 'unixepoch')`)
            .orderBy(sql`date(${dailySales.date} / 1000, 'unixepoch') ASC`);

        // Format for chart
        const chartData = salesByDay.map((day) => {
            const date = new Date(day.date);
            return {
                date: day.date,
                day: date.toLocaleDateString('en-US', { weekday: 'short' }),
                plates: day.totalPlates,
            };
        });

        return Response.json(chartData);
    } catch (error) {
        console.error('Trend error:', error);
        return Response.json({ error: 'Failed to fetch trend' }, { status: 500 });
    }
}
