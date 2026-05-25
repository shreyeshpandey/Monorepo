'use client';

import { useEffect, useState } from 'react';

interface Stats {
    salesLast7Days: number;
    activeDishes: number;
    totalDishes: number;
}

export function DashboardStats() {
    const [stats, setStats] = useState<Stats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('/api/stats')
            .then((res) => res.json())
            .then((data) => {
                setStats(data);
                setLoading(false);
            })
            .catch((err) => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    if (loading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="card p-5 animate-pulse">
                        <div className="h-8 bg-neutral-200 rounded w-20 mb-2"></div>
                        <div className="h-4 bg-neutral-200 rounded w-24"></div>
                    </div>
                ))}
            </div>
        );
    }

    if (!stats) return null;

    const metrics = [
        {
            label: 'Total Plates Sold',
            value: stats.salesLast7Days,
            subtext: 'Last 7 days',
            icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2 m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
            ),
            color: 'text-blue-600 bg-blue-50',
        },
        {
            label: 'Active Dishes',
            value: stats.activeDishes,
            subtext: 'Currently selling',
            icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
            ),
            color: 'text-green-600 bg-green-50',
        },
        {
            label: 'Total Recipes',
            value: stats.totalDishes,
            subtext: 'In system',
            icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
            ),
            color: 'text-amber-600 bg-amber-50',
        },
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {metrics.map((metric, index) => (
                <div key={index} className="card card-hover p-5">
                    <div className="flex items-start justify-between mb-3">
                        <div className={`p-2.5 rounded-lg ${metric.color}`}>
                            {metric.icon}
                        </div>
                    </div>
                    <div className="metric-value text-neutral-900">{metric.value}</div>
                    <div className="flex items-baseline gap-1.5 mt-1">
                        <div className="metric-label">{metric.label}</div>
                    </div>
                    <div className="text-xs text-neutral-500 mt-0.5">{metric.subtext}</div>
                </div>
            ))}
        </div>
    );
}
