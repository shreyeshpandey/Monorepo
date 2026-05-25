import { db } from './db';
import { dishes, dishIngredients, dailySales, ingredients } from './db/schema';
import { eq, sql, and, gte, desc } from 'drizzle-orm';

export interface ForecastItem {
    ingredientId: string;
    ingredientName: string;
    currentStock: number;
    unit: string;
    avgDailyUsage: number;
    daysUntilStockout: number;
    projectedNeeds7Days: number;
    status: 'critical' | 'warning' | 'good';
}

export async function generateInventoryForecast(daysToAnalyze = 30): Promise<ForecastItem[]> {
    // 1. Get sales data for the analysis period
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysToAnalyze);

    const salesHistory = await db
        .select({
            dishId: dailySales.dishId,
            quantity: dailySales.quantity,
            date: dailySales.date,
        })
        .from(dailySales)
        .where(gte(dailySales.date, startDate));

    // 2. Get recipes (dish ingredients)
    const recipes = await db
        .select({
            dishId: dishIngredients.dishId,
            ingredientId: dishIngredients.ingredientId,
            quantity: dishIngredients.quantity, // qty per dish
            bufferPercent: dishIngredients.bufferPercent,
        })
        .from(dishIngredients);

    // 3. Calculate total usage per ingredient over the period
    const ingredientUsage = new Map<string, number>();

    for (const sale of salesHistory) {
        const dishRecipe = recipes.filter(r => r.dishId === sale.dishId);

        for (const item of dishRecipe) {
            const consumption = item.quantity * sale.quantity * (1 + item.bufferPercent);
            const currentTotal = ingredientUsage.get(item.ingredientId) || 0;
            ingredientUsage.set(item.ingredientId, currentTotal + consumption);
        }
    }

    // 4. Get all ingredients and calculate forecast
    const allIngredients = await db.select().from(ingredients);
    const forecast: ForecastItem[] = [];

    for (const ing of allIngredients) {
        const totalUsage = ingredientUsage.get(ing.id) || 0;
        const avgDailyUsage = totalUsage / daysToAnalyze;

        let daysUntilStockout = Infinity;
        if (avgDailyUsage > 0) {
            daysUntilStockout = ing.currentStock / avgDailyUsage;
        }

        const projectedNeeds7Days = avgDailyUsage * 7;

        // Determine status
        let status: 'critical' | 'warning' | 'good' = 'good';
        if (ing.currentStock <= ing.minThreshold) {
            status = 'critical'; // Already low
        } else if (daysUntilStockout <= 3) {
            status = 'critical'; // Will run out soon
        } else if (daysUntilStockout <= 7) {
            status = 'warning'; // Watch out
        }

        // Only include items that have usage or are low
        if (avgDailyUsage > 0 || status !== 'good') {
            forecast.push({
                ingredientId: ing.id,
                ingredientName: ing.name,
                currentStock: ing.currentStock,
                unit: ing.unit,
                avgDailyUsage,
                daysUntilStockout,
                projectedNeeds7Days,
                status,
            });
        }
    }

    // Sort: Critical first, then by lowest days until stockout
    return forecast.sort((a, b) => {
        if (a.status === 'critical' && b.status !== 'critical') return -1;
        if (b.status === 'critical' && a.status !== 'critical') return 1;
        if (a.status === 'warning' && b.status !== 'warning') return -1;
        if (b.status === 'warning' && a.status !== 'warning') return 1;
        return a.daysUntilStockout - b.daysUntilStockout;
    });
}
