import { sqliteTable, text, real, integer } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

// Ingredients Table
export const ingredients = sqliteTable('ingredients', {
    id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
    name: text('name').notNull(),
    unit: text('unit').notNull(), // kg, g, l, ml, pcs
    currentStock: real('current_stock').notNull().default(0),
    minThreshold: real('min_threshold').notNull().default(0),
    category: text('category'), // Meat, Spices, Dairy, etc.
    createdAt: integer('created_at', { mode: 'timestamp' })
        .notNull()
        .default(sql`(unixepoch())`),
});

// Dishes Table
export const dishes = sqliteTable('dishes', {
    id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
    name: text('name').notNull(),
    servingSize: text('serving_size'), // "1 Bowl", "250g"
    createdAt: integer('created_at', { mode: 'timestamp' })
        .notNull()
        .default(sql`(unixepoch())`),
});

// Dish Ingredients (Junction Table with SOP data)
export const dishIngredients = sqliteTable('dish_ingredients', {
    id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
    dishId: text('dish_id')
        .notNull()
        .references(() => dishes.id, { onDelete: 'cascade' }),
    ingredientId: text('ingredient_id')
        .notNull()
        .references(() => ingredients.id, { onDelete: 'cascade' }),
    quantity: real('quantity').notNull(), // quantity per plate in ingredient's unit
    bufferPercent: real('buffer_percent').notNull().default(0.1), // 10% default
});

// Daily Sales Table
export const dailySales = sqliteTable('daily_sales', {
    id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
    date: integer('date', { mode: 'timestamp' }).notNull(),
    dishId: text('dish_id')
        .notNull()
        .references(() => dishes.id, { onDelete: 'cascade' }),
    quantity: integer('quantity').notNull(),
    createdAt: integer('created_at', { mode: 'timestamp' })
        .notNull()
        .default(sql`(unixepoch())`),
});

// Type exports
export type Ingredient = typeof ingredients.$inferSelect;
export type InsertIngredient = typeof ingredients.$inferInsert;

export type Dish = typeof dishes.$inferSelect;
export type InsertDish = typeof dishes.$inferInsert;

export type DishIngredient = typeof dishIngredients.$inferSelect;
export type InsertDishIngredient = typeof dishIngredients.$inferInsert;

export type DailySales = typeof dailySales.$inferSelect;
export type InsertDailySales = typeof dailySales.$inferInsert;
