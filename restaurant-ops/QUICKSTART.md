# Restaurant Operations System 🍛

**India-First Inventory Prediction System**

---

## Quick Commands

```bash
# Development
npm run dev              # Start dev server (localhost:3000)

# Database
npm run db:seed          # Load sample data
npm run db:studio        # Open DB GUI
npm run db:generate      # Create migrations
npm run db:migrate       # Apply migrations

# Production
npm run build            # Build for production
npm run start            # Run production server
```

---

## Features

✅ Inventory Management with low-stock alerts  
✅ Recipe/SOP Management with ingredient tracking  
✅ Daily Sales Entry  
✅ Tomorrow's Order Predictions (deterministic math)  
✅ WhatsApp Export  
✅ Delete functionality with confirmations  
✅ Toast notifications  

---

## First Time Setup

```bash
npm install
npm run db:generate
npm run db:migrate
npm run db:seed          # Optional but recommended
npm run dev
```

Visit **http://localhost:3000**

---

## The Math

```
Usage = Plates × Qty_Per_Plate × (1 + Buffer%)
Prediction = Same_Day_Last_Week
Order = MAX(0, Predicted_Usage - Current_Stock)
```

---

## Tech Stack

- Next.js 16 (App Router)
- SQLite + Drizzle ORM
- TailwindCSS v4
- TypeScript

---

**Built for Indian Restaurant Owners**
