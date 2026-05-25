'use client';

import { exportToCSV, formatDateForCSV } from '@/lib/exportUtils';
import { toast } from 'sonner';

interface Sale {
    id: string;
    date: Date;
    dishId: string;
    dishName: string;
    quantity: number;
    createdAt: Date;
}

interface ExportSalesButtonProps {
    sales: Sale[];
}

export function ExportSalesButton({ sales }: ExportSalesButtonProps) {
    const handleExport = () => {
        if (sales.length === 0) {
            toast.error('No sales data to export');
            return;
        }

        const exportData = sales.map(sale => ({
            Date: formatDateForCSV(sale.date),
            Dish: sale.dishName,
            Quantity: sale.quantity,
            'Recorded At': formatDateForCSV(sale.createdAt),
        }));

        exportToCSV(exportData, 'sales');
        toast.success('Sales data exported successfully');
    };

    return (
        <button
            onClick={handleExport}
            className="btn-secondary flex items-center gap-2"
            disabled={sales.length === 0}
        >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Export CSV
        </button>
    );
}
