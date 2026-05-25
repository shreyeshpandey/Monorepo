'use client';

import Link from 'next/link';

interface EmptyStateProps {
    icon: string;
    title: string;
    description: string;
    actionLabel: string;
    actionHref: string;
    secondaryText?: string;
}

export function EmptyState({
    icon,
    title,
    description,
    actionLabel,
    actionHref,
    secondaryText,
}: EmptyStateProps) {
    return (
        <div className="bg-gradient-to-br from-white to-slate-50 rounded-2xl p-12 text-center shadow-sm border border-slate-200">
            <div className="inline-block p-4 bg-slate-100 rounded-full mb-4">
                <div className="text-6xl">{icon}</div>
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-2">{title}</h3>
            <p className="text-slate-600 mb-6 max-w-md mx-auto">{description}</p>
            <Link
                href={actionHref}
                className="inline-block bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-3 rounded-xl font-semibold hover:shadow-lg transition-all hover:scale-105 active:scale-95"
            >
                {actionLabel}
            </Link>
            {secondaryText && (
                <p className="text-xs text-slate-500 mt-4">{secondaryText}</p>
            )}
        </div>
    );
}
