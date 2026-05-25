import { ForecastItem } from "@/lib/forecasting";

interface ForecastWidgetProps {
    forecast: ForecastItem[];
}

export function ForecastWidget({ forecast }: ForecastWidgetProps) {
    if (forecast.length === 0) {
        return (
            <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
                <h3 className="text-lg font-semibold text-neutral-900 mb-2">7-Day Forecast</h3>
                <p className="text-neutral-500 text-sm">Not enough data to generate predictions. Values will appear here after recording sales.</p>
            </div>
        );
    }

    // Filter for items that need attention (critical or warning)
    const alerts = forecast.filter(item => item.status !== 'good');
    const healthy = forecast.filter(item => item.status === 'good').slice(0, 5); // Show top 5 safe items

    return (
        <div className="space-y-6">
            {/* Alerts Section */}
            {alerts.length > 0 && (
                <div className="bg-white rounded-xl shadow-sm border border-red-100 p-6">
                    <div className="flex items-center gap-2 mb-4">
                        <h3 className="text-lg font-semibold text-neutral-900">⚠️ Stock Alerts</h3>
                        <span className="bg-red-100 text-red-700 text-xs font-medium px-2 py-0.5 rounded-full">
                            {alerts.length} items
                        </span>
                    </div>
                    <div className="space-y-3">
                        {alerts.map((item) => (
                            <div key={item.ingredientId} className={`p-4 rounded-lg border ${item.status === 'critical' ? 'bg-red-50 border-red-200' : 'bg-amber-50 border-amber-200'
                                }`}>
                                <div className="flex justify-between items-start mb-2">
                                    <div>
                                        <span className="font-semibold text-neutral-900 block">{item.ingredientName}</span>
                                        <span className={`text-xs font-medium ${item.status === 'critical' ? 'text-red-700' : 'text-amber-700'
                                            }`}>
                                            {item.daysUntilStockout <= 0 ? 'Out of stock' :
                                                item.daysUntilStockout < 1 ? 'Runs out today' :
                                                    `Runs out in ${Math.ceil(item.daysUntilStockout)} days`}
                                        </span>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-sm font-medium text-neutral-900">
                                            {item.currentStock.toFixed(1)} {item.unit}
                                        </div>
                                        <div className="text-xs text-neutral-500">Current Stock</div>
                                    </div>
                                </div>

                                {/* Usage Bar */}
                                <div className="w-full bg-white/50 rounded-full h-1.5 mb-2">
                                    <div
                                        className={`h-1.5 rounded-full ${item.status === 'critical' ? 'bg-red-500' : 'bg-amber-500'}`}
                                        style={{ width: `${Math.min((item.projectedNeeds7Days / (item.currentStock + 0.1)) * 100, 100)}%` }}
                                    ></div>
                                </div>

                                <div className="flex justify-between text-xs text-neutral-600">
                                    <span>Avg usage: {item.avgDailyUsage.toFixed(1)} {item.unit}/day</span>
                                    <span>Need next 7 days: <strong>{item.projectedNeeds7Days.toFixed(1)} {item.unit}</strong></span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Healthy Forecast Section */}
            <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
                <h3 className="text-lg font-semibold text-neutral-900 mb-4">Consumption Trends</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="text-left text-neutral-500 border-b border-neutral-100">
                            <tr>
                                <th className="pb-2 font-medium">Ingredient</th>
                                <th className="pb-2 font-medium text-right">Stock</th>
                                <th className="pb-2 font-medium text-right">Daily Avg</th>
                                <th className="pb-2 font-medium text-right">Est. Days Left</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-50">
                            {healthy.map((item) => (
                                <tr key={item.ingredientId}>
                                    <td className="py-3 text-neutral-900 font-medium">{item.ingredientName}</td>
                                    <td className="py-3 text-right text-neutral-600">
                                        {item.currentStock.toFixed(1)} {item.unit}
                                    </td>
                                    <td className="py-3 text-right text-neutral-600">
                                        {item.avgDailyUsage.toFixed(1)} {item.unit}
                                    </td>
                                    <td className="py-3 text-right">
                                        <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded-full text-xs">
                                            {Math.ceil(item.daysUntilStockout) > 30 ? '30+' : Math.ceil(item.daysUntilStockout)} days
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
