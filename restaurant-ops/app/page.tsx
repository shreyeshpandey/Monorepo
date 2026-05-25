import Link from 'next/link';
import { generateOrderList } from '@/lib/logic/prediction';
import { generateInventoryForecast } from '@/lib/forecasting';
import { ExportButton } from './components/ExportButton';
import { DashboardStats } from './components/DashboardStats';
import { SuccessToast } from './components/SuccessToast';
import { SalesTrendChart } from './components/SalesTrendChart';
import { ForecastWidget } from './components/ForecastWidget';
import { EmptyState } from './components/EmptyState';
import { Suspense } from 'react';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const orderList = await generateOrderList();
  const forecast = await generateInventoryForecast();

  // Separate items by status
  const itemsToOrder = orderList.filter((item) => item.status === 'order');
  const lowStockItems = orderList.filter((item) => item.status === 'low');
  const sufficientItems = orderList.filter((item) => item.status === 'sufficient');

  return (
    <main className="bg-neutral-50 py-6 px-4 sm:px-6 lg:px-8">
      <Suspense>
        <SuccessToast />
      </Suspense>
      <div className="max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-neutral-900">Dashboard</h1>
              <p className="mt-1 text-sm text-neutral-500">
                Restaurant operations overview
              </p>
            </div>
            <ExportButton orderList={orderList} />
          </div>
        </div>

        {/* Stats Summary */}
        <DashboardStats />

        {/* Sales Trend Chart - Full Width */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-lg font-semibold text-neutral-900">Sales Trends</h2>
          </div>
          <SalesTrendChart />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">

          {/* Left Column: Actionable Orders (Tomorrow) */}
          <div className="space-y-6">
            <div className="flex items-center gap-2 mb-2">
              <h2 className="text-xl font-bold text-neutral-900">Tomorrow&apos;s Orders</h2>
              <span className="bg-purple-100 text-purple-700 text-xs font-semibold px-2 py-0.5 rounded-full">AI Recommendation</span>
            </div>

            {/* Order Now - Critical Items */}
            {itemsToOrder.length > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <div className="p-1.5 bg-red-100 rounded-lg">
                    <svg className="w-4 h-4 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-neutral-900">Critical - Order Now</h3>
                    <p className="text-sm text-neutral-500">{itemsToOrder.length} items below stock threshold</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-3">
                  {itemsToOrder.map((item) => (
                    <div
                      key={item.ingredientId}
                      className="card card-hover p-4 border-l-2 border-red-500"
                    >
                      <div className="flex justify-between items-start gap-3">
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-neutral-900 truncate">{item.ingredientName}</h4>
                          <div className="flex gap-4 mt-2 text-xs text-neutral-600">
                            <div>
                              <span className="text-neutral-500">Stock:</span>
                              <span className="ml-1 font-medium">{item.currentStock.toFixed(1)} {item.unit}</span>
                            </div>
                            <div>
                              <span className="text-neutral-500">Need:</span>
                              <span className="ml-1 font-medium">{item.predictedUsage.toFixed(1)} {item.unit}</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <div className="text-xs text-neutral-500 uppercase tracking-wide">Order</div>
                          <div className="text-xl font-bold text-red-600 mt-0.5">
                            {item.orderQuantity.toFixed(1)}
                            <span className="text-sm font-normal text-neutral-500 ml-1">{item.unit}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Low Stock Alert */}
            {lowStockItems.length > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <div className="p-1.5 bg-amber-100 rounded-lg">
                    <svg className="w-4 h-4 text-amber-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-neutral-900">Low Stock Warning</h3>
                    <p className="text-sm text-neutral-500">{lowStockItems.length} items running low</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-3">
                  {lowStockItems.map((item) => (
                    <div
                      key={item.ingredientId}
                      className="card card-hover p-4 border-l-2 border-amber-400"
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <h4 className="font-medium text-neutral-900">{item.ingredientName}</h4>
                          <p className="text-sm text-neutral-500 mt-0.5">Current stock</p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-semibold text-amber-600">
                            {item.currentStock.toFixed(2)}
                            <span className="text-sm font-normal text-neutral-500 ml-1">{item.unit}</span>
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Sufficient Stock */}
            {sufficientItems.length > 0 && (
              <section>
                <details className="group">
                  <summary className="cursor-pointer list-none flex items-center gap-2 mb-4 hover:opacity-70 transition-opacity">
                    <div className="p-1.5 bg-green-100 rounded-lg">
                      <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-base font-semibold text-neutral-900">Sufficient Stock</h3>
                      <p className="text-sm text-neutral-500">{sufficientItems.length} items with adequate inventory</p>
                    </div>
                    <svg className="w-5 h-5 text-neutral-400 group-open:rotate-180 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </summary>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
                    {sufficientItems.map((item) => (
                      <div
                        key={item.ingredientId}
                        className="card p-3 border-l-2 border-green-400"
                      >
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium text-neutral-700">{item.ingredientName}</span>
                          <span className="text-sm text-green-600 font-semibold">
                            {item.currentStock.toFixed(2)} {item.unit}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </details>
              </section>
            )}
          </div>

          {/* Right Column: Inventory Forecast (Warnings & Trends) */}
          <div>
            <div className="flex items-center gap-2 mb-6">
              <h2 className="text-xl font-bold text-neutral-900">Inventory Forecast</h2>
              <span className="bg-blue-100 text-blue-700 text-xs font-semibold px-2 py-0.5 rounded-full">30-Day Outlook</span>
            </div>
            <ForecastWidget forecast={forecast} />
          </div>
        </div>

        {/* Empty State */}
        {orderList.length === 0 && (
          <EmptyState
            icon="🎯"
            title="Ready to Start!"
            description="Add ingredients and recipes to get tomorrow's order predictions. The system will learn from your sales patterns."
            actionLabel="Create First Recipe"
            actionHref="/sops"
            secondaryText="💡 Tip: Use the seed data (npm run db:seed) to see predictions instantly"
          />
        )}
      </div>
    </main>
  );
}
