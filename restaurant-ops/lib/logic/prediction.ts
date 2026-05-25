/**
 * Core Prediction Logic
 * Deterministic, explainable math for inventory predictions
 */

import { db } from '@/lib/db';
import { dailySales, dishIngredients, ingredients, dishes } from '@/lib/db/schema';
import { eq, and, gte, lte, sql } from 'drizzle-orm';

export interface IngredientUsage {
    ingredientId: string;
    ingredientName: string;
    quantityUsed: number;
    unit: string;
}

export interface OrderPrediction {
    ingredientId: string;
    ingredientName: string;
    unit: string;
    currentStock: number;
    predictedUsage: number;
    orderQuantity: number; // How much to order
    status: 'sufficient' | 'low' | 'order'; // Status indicator
}

/**
 * Calculate ingredient usage from dish sales
 * @param dishId - The dish ID
 * @param quantity - Number of plates sold
 * @returns Array of ingredient usage
 */
export async function calculateIngredientUsage(
    dishId: string,
    quantity: number
): Promise<IngredientUsage[]> {
    // Get all ingredients for this dish
    const sopData = await db
        .select({
            ingredientId: dishIngredients.ingredientId,
            ingredientName: ingredients.name,
            qtyPerPlate: dishIngredients.quantity,
            unit: ingredients.unit,
            bufferPercent: dishIngredients.bufferPercent,
        })
        .from(dishIngredients)
        .innerJoin(ingredients, eq(dishIngredients.ingredientId, ingredients.id))
        .where(eq(dishIngredients.dishId, dishId));

    return sopData.map((item) => ({
        ingredientId: item.ingredientId,
        ingredientName: item.ingredientName,
        quantityUsed: item.qtyPerPlate * quantity * (1 + item.bufferPercent),
        unit: item.unit,
    }));
}

/**
 * Predict sales for a given date based on historical data
 * Uses "same day last week" logic (simplified MVP version)
 * @param targetDate - Date to predict for
 * @returns Predicted sales by dish
 */
export async function predictSales(targetDate: Date): Promise<
    Array<{
        dishId: string;
        dishName: string;
        predictedQuantity: number;
    }>
> {
    // Calculate "same day last week" (7 days ago)
    const lastWeekDate = new Date(targetDate);
    lastWeekDate.setDate(lastWeekDate.getDate() - 7);

    // Get start and end of that day
    const dayStart = new Date(lastWeekDate);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(lastWeekDate);
    dayEnd.setHours(23, 59, 59, 999);

    // Get sales from that day
    const historicalSales = await db
        .select({
            dishId: dailySales.dishId,
            dishName: dishes.name,
            totalQuantity: sql<number>`sum(${dailySales.quantity})`,
        })
        .from(dailySales)
        .innerJoin(dishes, eq(dailySales.dishId, dishes.id))
        .where(
            and(
                gte(dailySales.date, dayStart),
                lte(dailySales.date, dayEnd)
            )
        )
        .groupBy(dailySales.dishId);

    // For MVP, use last week's sales as prediction
    // Future: average last 3 weeks, apply seasonality, etc.
    return historicalSales.map((sale) => ({
        dishId: sale.dishId,
        dishName: sale.dishName,
        predictedQuantity: sale.totalQuantity,
    }));
}

/**
 * Generate the "Order List" for tomorrow
 * This is the core output that owners see
 */
export async function generateOrderList(
    targetDate: Date = new Date(Date.now() + 24 * 60 * 60 * 1000) // Tomorrow by default
): Promise<OrderPrediction[]> {
    // Step 1: Predict sales
    const predictions = await predictSales(targetDate);

    // Step 2: Calculate ingredient usage for predicted sales
    const allUsage: Map<string, number> = new Map();

    for (const prediction of predictions) {
        const usage = await calculateIngredientUsage(
            prediction.dishId,
            prediction.predictedQuantity
        );

        usage.forEach((item) => {
            const existing = allUsage.get(item.ingredientId) || 0;
            allUsage.set(item.ingredientId, existing + item.quantityUsed);
        });
    }

    // Step 3: Get current inventory
    const allIngredients = await db.select().from(ingredients);

    // Step 4: Calculate order quantities
    const orderList: OrderPrediction[] = allIngredients.map((ing) => {
        const predictedUsage = allUsage.get(ing.id) || 0;
        const orderQty = Math.max(0, predictedUsage - ing.currentStock);

        let status: 'sufficient' | 'low' | 'order' = 'sufficient';
        if (orderQty > 0) {
            status = 'order';
        } else if (ing.currentStock < ing.minThreshold) {
            status = 'low';
        }

        return {
            ingredientId: ing.id,
            ingredientName: ing.name,
            unit: ing.unit,
            currentStock: ing.currentStock,
            predictedUsage: predictedUsage,
            orderQuantity: orderQty,
            status,
        };
    });

    // Sort: items to order first, then low stock, then sufficient
    return orderList.sort((a, b) => {
        const statusOrder = { order: 0, low: 1, sufficient: 2 };
        return statusOrder[a.status] - statusOrder[b.status];
    });
}
