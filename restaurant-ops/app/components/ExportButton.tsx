'use client';

import { generateWhatsAppText } from '@/lib/logic/export';
import { OrderPrediction } from '@/lib/logic/prediction';
import { useState } from 'react';
import { toast } from 'sonner';

interface ExportButtonProps {
    orderList: OrderPrediction[];
}

export function ExportButton({ orderList }: ExportButtonProps) {
    const [copied, setCopied] = useState(false);

    const handleExport = () => {
        const formatted = generateWhatsAppText(orderList);
        navigator.clipboard.writeText(formatted);
        setCopied(true);
        toast.success('Copied to clipboard!');
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <button
            onClick={handleExport}
            className="btn-secondary flex items-center gap-2"
        >
            {copied ? (
                <>
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    <span>Copied!</span>
                </>
            ) : (
                <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    <span>Export to WhatsApp</span>
                </>
            )}
        </button>
    );
}
