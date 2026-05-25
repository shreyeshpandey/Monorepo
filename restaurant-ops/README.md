# 🍛 Restaurant Operations System

> **India-First Inventory Prediction System**  
> "कल kitna chicken mangwana hai?" — The only question that matters.

## 🎯 What This Solves

Small and mid-sized restaurants lose money due to guess-based inventory ordering. This system converts your sales data into tomorrow's ingredient requirements using your own Standard Operating Procedures (SOPs/recipes).

**Core Value:** Deterministic, explainable math — not black-box AI.

---

## ✨ Features

- 📦 **Inventory Management**: Track stock, set thresholds, get low-stock alerts
- 📖 **Recipe Management (SOPs)**: Define ingredient requirements per dish
- 📊 **Daily Sales Entry**: Simple form to record what sold
- 🎯 **Tomorrow's Order List**: See exactly what to order and why

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm

### Installation

```bash
# Install dependencies
npm install

# Generate database schema
npm run db:generate

# Run migrations
npm run db:migrate

# Seed with sample data (optional but recommended for testing)
npm run db:seed

# Start the dev server
npm run dev
```

Visit **http://localhost:3000** 🎉

---

## 📚 Usage Guide

### 1️⃣ First Time Setup

If you **seeded the database** (recommended):
- Go straight to the dashboard to see predictions
- Sample data includes Butter Chicken, Paneer Tikka, and Dal Makhani
- 7 days of historical sales are pre-loaded

If you're **starting fresh**:
1. **Add Ingredients** → `/inventory`
2. **Create Recipes** → `/sops`
3. **Enter Sales** → `/sales` (do this for 7 days to enable predictions)
4. **View Predictions** → `/` (dashboard)

### 2️⃣ Daily Workflow

**Morning:**
1. Check dashboard for today's order list
2. Place orders with vendors

**Evening:**
1. Enter today's sales (`/sales`)
2. Update stock levels if you received deliveries (`/inventory`)

---

## 🧮 How It Works

### The Math (Simple & Explainable)

**Ingredient Usage:**
```
Usage = Plates_Sold × Qty_Per_Plate × (1 + Buffer%)
```

**Sales Prediction:**
```
Tomorrow's Sales = Sales from Same Day Last Week
```

**Order Calculation:**
```
Order_Qty = MAX(0, Predicted_Usage - Current_Stock)
```

### Example

- **Butter Chicken sold yesterday:** 10 plates
- **Chicken per plate (SOP):** 0.25 kg
- **Buffer (wastage):** 10%
- **Total chicken used:** 10 × 0.25 × 1.10 = **2.75 kg**

If current stock is 1.5 kg and tomorrow's prediction is 2.75 kg:
→ **Order 1.25 kg chicken**

---

## 🛠️ Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Run production server |
| `npm run db:generate` | Generate database migrations |
| `npm run db:migrate` | Run migrations |
| `npm run db:seed` | Populate with sample data |
| `npm run db:studio` | Open Drizzle Studio (DB GUI) |

---

## 🎨 Design Principles

1. **10-Second Rule**: Owner should understand the dashboard in 10 seconds
2. **Explainable Math**: Every number should be traceable
3. **Mobile-First**: Works on phone (owners don't sit at desks)
4. **Minimal Clicks**: Fewer clicks = higher adoption
5. **Trust-Building**: Simple, not overwhelming

---

## 📦 Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Database:** SQLite + Drizzle ORM
- **Styling:** TailwindCSS v4
- **Language:** TypeScript

---

**Built with ❤️ for Indian Restaurant Owners**
