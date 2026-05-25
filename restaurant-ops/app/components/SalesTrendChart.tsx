'use client';

import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

interface TrendData {
    date: string;
    day: string;
    plates: number;
}

export function SalesTrendChart() {
    const [data, setData] = useState<TrendData[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('/api/trend')
            .then((res) => res.json())
            .then((data) => {
                setData(data);
                setLoading(false);
            })
            .catch((err) => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    if (loading) {
        return (
            <div className="card p-6 mb-6 animate-pulse">
                <div className="h-5 bg-neutral-200 rounded w-40 mb-4"></div>
                <div className="h-64 bg-neutral-100 rounded"></div>
            </div>
        );
    }

    if (!data || data.length === 0) {
        return null;
    }

    return (
        <div className="card p-6 mb-6">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h2 className="text-lg font-semibold text-neutral-900">Sales Trend</h2>
                    <p className="text-sm text-neutral-500 mt-0.5">Daily plate sales over the last 7 days</p>
                </div>
                <div className="flex items-center gap-2 text-sm text-neutral-500">
                    <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                    <span>Plates Sold</span>
                </div>
            </div>
            <ResponsiveContainer width="100%" height={280}>
                <BarChart data={data} barSize={40}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" vertical={false} />
                    <XAxis
                        dataKey="day"
                        tick={{ fill: '#737373', fontSize: 13, fontWeight: 500 }}
                        axisLine={{ stroke: '#e5e5e5' }}
                        tickLine={false}
                        dy={10}
                    />
                    <YAxis
                        tick={{ fill: '#737373', fontSize: 13 }}
                        axisLine={false}
                        tickLine={false}
                        dx={-10}
                    />
                    <Tooltip
                        cursor={{ fill: '#f5f5f5' }}
                        contentStyle={{
                            backgroundColor: '#ffffff',
                            border: '1px solid #e5e5e5',
                            borderRadius: '8px',
                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                            fontSize: '14px',
                            padding: '12px',
                        }}
                        labelStyle={{ color: '#171717', fontWeight: 600, marginBottom: '4px' }}
                    />
                    <Bar
                        dataKey="plates"
                        fill="#3b82f6"
                        radius={[6, 6, 0, 0]}
                    />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
