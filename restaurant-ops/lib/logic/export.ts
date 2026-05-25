/**
 * Export order list as WhatsApp-friendly text
 */

import { OrderPrediction } from './prediction';

export function generateWhatsAppText(orderList: OrderPrediction[]): string {
    const itemsToOrder = orderList.filter((item) => item.status === 'order');
    const lowStock = orderList.filter((item) => item.status === 'low');

    let message = '*कल का ऑर्डर - Tomorrow\'s Order*\n\n';

    if (itemsToOrder.length > 0) {
        message += '🔴 *Order Now:*\n';
        itemsToOrder.forEach((item) => {
            message += `• ${item.ingredientName}: *${item.orderQuantity.toFixed(2)} ${item.unit}*\n`;
            message += `  (Stock: ${item.currentStock.toFixed(2)} → Need: ${item.predictedUsage.toFixed(2)})\n`;
        });
        message += '\n';
    }

    if (lowStock.length > 0) {
        message += '⚠️ *Low Stock Alert:*\n';
        lowStock.forEach((item) => {
            message += `• ${item.ingredientName}: ${item.currentStock.toFixed(2)} ${item.unit}\n`;
        });
        message += '\n';
    }

    if (itemsToOrder.length === 0 && lowStock.length === 0) {
        message += '✅ All ingredients sufficient!\n\n';
    }

    message += `_Generated: ${new Date().toLocaleDateString('en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
    })}_`;

    return message;
}

export function copyToClipboard(text: string): boolean {
    try {
        navigator.clipboard.writeText(text);
        return true;
    } catch (err) {
        console.error('Failed to copy:', err);
        return false;
    }
}
