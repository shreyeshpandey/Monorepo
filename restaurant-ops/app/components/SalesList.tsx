'use client';

import { useState } from 'react';
import { EditSalesModal } from './EditSalesModal';
import { DeleteSalesButton } from './DeleteSalesButton';

interface Dish {
    id: string;
    name: string;
    servingSize: string | null;
}

interface Sale {
    id: string;
    date: Date;
    dishId: string;
    dishName: string;
    quantity: number;
    createdAt: Date;
}

interface SalesListProps {
    sales: Sale[];
    availableDishes: Dish[];
}

export function SalesList({ sales, availableDishes }: SalesListProps) {
    const [editingSale, setEditingSale] = useState<Sale | null>(null);

    const formatDate = (date: Date) => {
        return new Date(date).toLocaleDateString('en-US', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    // Group sales by date
    const groupedSales = sales.reduce((acc, sale) => {
        const dateKey = new Date(sale.date).toDateString();
        if (!acc[dateKey]) {
            acc[dateKey] = [];
        }
        acc[dateKey].push(sale);
        return acc;
    }, {} as Record<string, Sale[]>);

    const sortedDates = Object.keys(groupedSales).sort((a, b) =>
        new Date(b).getTime() - new Date(a).getTime()
    );

    if (sales.length === 0) {
        return (
            <div className="card p-12 text-center">
                <div className="text-6xl mb-4">📊</div>
                <h3 className="text-lg font-semibold text-neutral-900 mb-2">No Sales Records Yet</h3>
                <p className="text-neutral-600">Sales entries you add will appear here</p>
            </div>
        );
    }

    return (
        <>
            <div className="space-y-6">
                <h2 className="text-lg font-semibold text-neutral-900">Recent Sales</h2>

                {sortedDates.map((dateKey) => (
                    <div key={dateKey} className="card p-4">
                        <h3 className="text-sm font-semibold text-neutral-700 mb-3">
                            {formatDate(new Date(dateKey))}
                        </h3>
                        <div className="space-y-2">
                            {groupedSales[dateKey].map((sale) => (
                                <div
                                    key={sale.id}
                                    className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg"
                                >
                                    <div className="flex-1">
                                        <p className="font-medium text-neutral-900">{sale.dishName}</p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="text-sm font-semibold text-neutral-700">
                                            {sale.quantity} sold
                                        </span>
                                        <div className="flex items-center gap-1">
                                            <button
                                                onClick={() => setEditingSale(sale)}
                                                className="p-2 hover:bg-neutral-100 rounded-lg transition-colors"
                                                title="Edit sales entry"
                                            >
                                                <svg className="w-4 h-4 text-neutral-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                </svg>
                                            </button>
                                            <DeleteSalesButton
                                                salesId={sale.id}
                                                dishName={sale.dishName}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            {editingSale && (
                <EditSalesModal
                    sale={editingSale}
                    availableDishes={availableDishes}
                    onClose={() => setEditingSale(null)}
                />
            )}
        </>
    );
}
