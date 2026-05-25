# Render Deployment Guide

## 1. Backend Service
1. Create a **New Web Service** on Render.
2. Connect your repository.
3. **Build Command**: `cd headless-copilot/backend && npm install`
4. **Start Command**: `cd headless-copilot/backend && node server.js`
5. **Environment Variables**:
    - `NODE_VERSION`: `18` (or generic)
    - `PORT`: Content `10000` (Render default)

## 2. Phone Dashboard (Static Site / Web Service)
1. Create a **New Static Site** (cheaper) or **Web Service**.
2. **Build Command**: `cd headless-copilot/phone-dashboard && npm install && npm run build`
3. **Publish Directory**: `headless-copilot/phone-dashboard/out` (if static export) or `headless-copilot/phone-dashboard/.next` (if Node).
    - *Recommend Web Service for Next.js dynamic features*:
    - **Start Command**: `cd headless-copilot/phone-dashboard && npm start`
4. **Environment Variables**:
    - `NEXT_PUBLIC_WS_URL`: `wss://<your-backend-service-name>.onrender.com`

## 3. Laptop Agent
Run this locally on your machine. It connects OUTBOUND to the Render Backend.
Ensure `WS_URL` in `.env` points to `wss://<your-backend-service-name>.onrender.com`.
