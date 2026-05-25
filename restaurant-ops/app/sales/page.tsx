import { db } from '@/lib/db';
import { dishes, dailySales } from '@/lib/db/schema';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { SubmitButton } from '../components/SubmitButton';
import { SalesList } from '../components/SalesList';
import { eq, desc } from 'drizzle-orm';
import { ExportSalesButton } from '../components/ExportSalesButton';

export const dynamic = 'force-dynamic';

async function saveSales(formData: FormData) {
    'use server';

    const entries = [];
    for (const [key, value] of formData.entries()) {
        if (key.startsWith('dish-') && value && Number(value) > 0) {
            const dishId = key.replace('dish-', '');
            entries.push({
                dishId,
                quantity: parseInt(value as string, 10),
                date: new Date(),
            });
        }
    }

    if (entries.length > 0) {
        await db.insert(dailySales).values(entries);
    }

    revalidatePath('/');
    revalidatePath('/sales');
    redirect('/?saved=true');
}

export default async function SalesPage() {
    const allDishes = await db.select().from(dishes);

    // Get recent sales
    const recentSales = await db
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
        .orderBy(desc(dailySales.date), desc(dailySales.createdAt))
        .limit(50);

    return (
        <main className="bg-neutral-50 py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <header className="mb-6 flex items-start justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold text-neutral-900 mb-1">Sales Entry</h1>
                        <p className="text-sm text-neutral-500">Record daily dish sales</p>
                    </div>
                    <ExportSalesButton sales={recentSales} />
                </header>

                {/* Sales Form */}
                {allDishes.length > 0 ? (
                    <>
                        <form action={saveSales} className="space-y-4 mb-8">
                            <div className="card p-6">
                                <h2 className="text-base font-semibold text-neutral-900 mb-4">
                                    Today&apos;s Sales
                                </h2>
                                <div className="space-y-2">
                                    {allDishes.map((dish) => (
                                        <div
                                            key={dish.id}
                                            className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg hover:bg-neutral-100 transition-colors"
                                        >
                                            <label htmlFor={`dish-${dish.id}`} className="flex-1 font-medium text-neutral-900 cursor-pointer">
                                                {dish.name}
                                                {dish.servingSize && (
                                                    <span className="text-sm text-neutral-500 ml-2">
                                                        ({dish.servingSize})
                                                    </span>
                                                )}
                                            </label>
                                            <input
                                                type="number"
                                                id={`dish-${dish.id}`}
                                                name={`dish-${dish.id}`}
                                                min="0"
                                                defaultValue="0"
                                                className="w-24 px-3 py-2 border border-neutral-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <SubmitButton>
                                Save Sales & Update Inventory
                            </SubmitButton>
                        </form>

                        {/* Sales History */}
                        <SalesList sales={recentSales} availableDishes={allDishes} />
                    </>
                ) : (
                    <div className="card p-12 text-center">
                        <div className="text-6xl mb-4">🍽️</div>
                        <h3 className="text-lg font-semibold text-neutral-900 mb-2">
                            No Dishes Yet
                        </h3>
                        <p className="text-neutral-600 mb-6">
                            Create recipes first to record sales
                        </p>
                        <Link
                            href="/sops"
                            className="btn-primary inline-block"
                        >
                            Create Recipes
                        </Link>
                    </div>
                )}
            </div>
        </main>
    );
}
