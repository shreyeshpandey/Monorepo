'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

interface Dish {
    id: string;
    name: string;
    servingSize: string | null;
}

interface EditSalesModalProps {
    sale: {
        id: string;
        dishId: string;
        dishName: string;
        quantity: number;
        date: Date;
    };
    availableDishes: Dish[];
    onClose: () => void;
}

export function EditSalesModal({ sale, availableDishes, onClose }: EditSalesModalProps) {
    const router = useRouter();
    const [saving, setSaving] = useState(false);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setSaving(true);

        const formData = new FormData(e.currentTarget);
        const data = {
            dishId: formData.get('dishId') as string,
            quantity: parseInt(formData.get('quantity') as string),
            date: new Date(formData.get('date') as string),
        };

        try {
            const response = await fetch(`/api/sales/${sale.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });

            if (!response.ok) throw new Error('Failed to update');

            toast.success('Sales entry updated successfully');
            router.refresh();
            onClose();
        } catch (error) {
            toast.error('Failed to update sales entry');
            console.error(error);
        } finally {
            setSaving(false);
        }
    };

    const formatDateForInput = (date: Date) => {
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
                <div className="sticky top-0 bg-white border-b border-neutral-200 px-6 py-4 flex items-center justify-between rounded-t-xl">
                    <h2 className="text-lg font-semibold text-neutral-900">Edit Sales Entry</h2>
                    <button
                        onClick={onClose}
                        className="p-1 hover:bg-neutral-100 rounded-lg transition-colors"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label htmlFor="dishId" className="block text-sm font-medium text-neutral-700 mb-1">
                            Dish *
                        </label>
                        <select
                            id="dishId"
                            name="dishId"
                            defaultValue={sale.dishId}
                            required
                            className="input"
                        >
                            {availableDishes.map((dish) => (
                                <option key={dish.id} value={dish.id}>
                                    {dish.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label htmlFor="quantity" className="block text-sm font-medium text-neutral-700 mb-1">
                            Quantity Sold *
                        </label>
                        <input
                            type="number"
                            id="quantity"
                            name="quantity"
                            min="1"
                            defaultValue={sale.quantity}
                            required
                            className="input"
                        />
                    </div>

                    <div>
                        <label htmlFor="date" className="block text-sm font-medium text-neutral-700 mb-1">
                            Date *
                        </label>
                        <input
                            type="date"
                            id="date"
                            name="date"
                            defaultValue={formatDateForInput(sale.date)}
                            required
                            className="input"
                        />
                    </div>

                    <div className="flex gap-3 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="btn-secondary flex-1"
                            disabled={saving}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="btn-primary flex-1"
                            disabled={saving}
                        >
                            {saving ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
