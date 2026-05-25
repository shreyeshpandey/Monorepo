/**
 * Seed Script - Populate database with sample data for testing
 * Run with: node --import tsx scripts/seed.ts
 */

import { db } from '../lib/db';
import { ingredients, dishes, dishIngredients, dailySales } from '../lib/db/schema';

async function seed() {
    console.log('🌱 Seeding database...');

    // Clear existing data
    await db.delete(dailySales);
    await db.delete(dishIngredients);
    await db.delete(dishes);
    await db.delete(ingredients);

    // Add Ingredients
    console.log('Adding ingredients...');
    const [chicken] = await db.insert(ingredients).values({
        name: 'Chicken',
        unit: 'kg',
        category: 'Meat',
        currentStock: 3.5,
        minThreshold: 2,
    }).returning();

    const [paneer] = await db.insert(ingredients).values({
        name: 'Paneer',
        unit: 'kg',
        category: 'Dairy',
        currentStock: 1.2,
        minThreshold: 1,
    }).returning();

    const [rice] = await db.insert(ingredients).values({
        name: 'Rice',
        unit: 'kg',
        category: 'Grains',
        currentStock: 8,
        minThreshold: 5,
    }).returning();

    const [butter] = await db.insert(ingredients).values({
        name: 'Butter',
        unit: 'g',
        category: 'Dairy',
        currentStock: 500,
        minThreshold: 200,
    }).returning();

    const [onion] = await db.insert(ingredients).values({
        name: 'Onion',
        unit: 'kg',
        category: 'Vegetables',
        currentStock: 2.5,
        minThreshold: 2,
    }).returning();

    const [tomato] = await db.insert(ingredients).values({
        name: 'Tomato',
        unit: 'kg',
        category: 'Vegetables',
        currentStock: 3,
        minThreshold: 2,
    }).returning();

    const [oil] = await db.insert(ingredients).values({
        name: 'Cooking Oil',
        unit: 'l',
        category: 'Cooking',
        currentStock: 2,
        minThreshold: 1,
    }).returning();

    // Add Dishes
    console.log('Adding dishes...');
    const [butterChicken] = await db.insert(dishes).values({
        name: 'Butter Chicken',
        servingSize: '1 Bowl (250g)',
    }).returning();

    const [paneerTikka] = await db.insert(dishes).values({
        name: 'Paneer Tikka',
        servingSize: '6 pieces',
    }).returning();

    const [dalMakhani] = await db.insert(dishes).values({
        name: 'Dal Makhani',
        servingSize: '1 Bowl',
    }).returning();

    // Add Dish Ingredients (SOPs)
    console.log('Adding recipes (SOPs)...');

    // Butter Chicken recipe
    await db.insert(dishIngredients).values([
        { dishId: butterChicken.id, ingredientId: chicken.id, quantity: 0.25, bufferPercent: 0.1 },
        { dishId: butterChicken.id, ingredientId: butter.id, quantity: 50, bufferPercent: 0.1 },
        { dishId: butterChicken.id, ingredientId: rice.id, quantity: 0.15, bufferPercent: 0.05 },
        { dishId: butterChicken.id, ingredientId: tomato.id, quantity: 0.1, bufferPercent: 0.1 },
        { dishId: butterChicken.id, ingredientId: onion.id, quantity: 0.05, bufferPercent: 0.1 },
        { dishId: butterChicken.id, ingredientId: oil.id, quantity: 0.02, bufferPercent: 0.05 },
    ]);

    // Paneer Tikka recipe
    await db.insert(dishIngredients).values([
        { dishId: paneerTikka.id, ingredientId: paneer.id, quantity: 0.2, bufferPercent: 0.1 },
        { dishId: paneerTikka.id, ingredientId: onion.id, quantity: 0.1, bufferPercent: 0.1 },
        { dishId: paneerTikka.id, ingredientId: oil.id, quantity: 0.015, bufferPercent: 0.05 },
    ]);

    // Dal Makhani recipe (simplified - no lentils in ingredient list for demo)
    await db.insert(dishIngredients).values([
        { dishId: dalMakhani.id, ingredientId: butter.id, quantity: 30, bufferPercent: 0.1 },
        { dishId: dalMakhani.id, ingredientId: rice.id, quantity: 0.15, bufferPercent: 0.05 },
        { dishId: dalMakhani.id, ingredientId: tomato.id, quantity: 0.08, bufferPercent: 0.1 },
        { dishId: dalMakhani.id, ingredientId: onion.id, quantity: 0.03, bufferPercent: 0.1 },
    ]);

    // Add Historical Sales (last 7 days for prediction)
    console.log('Adding historical sales...');
    const today = new Date();

    for (let i = 1; i <= 7; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        date.setHours(14, 30, 0, 0); // Simulate sales at 2:30 PM

        // Butter Chicken sales (varies between 8-15 per day)
        await db.insert(dailySales).values({
            dishId: butterChicken.id,
            quantity: 8 + Math.floor(Math.random() * 8),
            date: date,
        });

        // Paneer Tikka sales (varies between 5-12 per day)
        await db.insert(dailySales).values({
            dishId: paneerTikka.id,
            quantity: 5 + Math.floor(Math.random() * 8),
            date: date,
        });

        // Dal Makhani sales (varies between 10-18 per day)
        await db.insert(dailySales).values({
            dishId: dalMakhani.id,
            quantity: 10 + Math.floor(Math.random() * 9),
            date: date,
        });
    }

    console.log('✅ Database seeded successfully!');
    console.log('\nSample data added:');
    console.log('- 7 ingredients');
    console.log('- 3 dishes (Butter Chicken, Paneer Tikka, Dal Makhani)');
    console.log('- 7 days of sales history');
    console.log('\nYou can now test the prediction system at http://localhost:3000');
}

seed()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error('❌ Seed failed:', error);
        process.exit(1);
    });
