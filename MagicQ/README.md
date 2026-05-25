# MagicQ - AI-Powered QA Intelligence Platform

MagicQ is a production-ready starter codebase for an AI-driven QA platform that helps engineering teams automate testing, analyze bugs, and predict release risks.

## 🚀 Key Features

- **Test Case Generation**: AI-powered test case creation from user stories.
- **Automation Flow Builder**: Convert test cases into graph-based automation flows.
- **Execution Engine**: Integrated Playwright runner for automated UI testing.
- **Smart Bug Analyzer**: Semantic duplicate detection using embeddings.
- **Release Risk Predictor**: Rule-based risk assessment based on test metrics.

## 🛠️ Tech Stack

- **Frontend**: React (Vite), Lucide Icons, Recharts.
- **Backend**: Node.js, Express, PostgreSQL.
- **AI**: OpenAI APIs (GPT-4 for generation, Text-Embeddings for bugs).
- **Automation**: Playwright.

## 📂 Project Structure

```text
MagicQ/
├── backend/            # Express API service
├── frontend/           # React dashboard
├── database/           # SQL schemas
└── execution-engine/   # Playwright automation scripts
```

## 🚦 Getting Started (Unified)

### 1. Unified Setup
From the root directory, run:
```bash
npm run install:all
```
*(Note: You must use `npm run` for custom scripts)*

### 2. Run everything
```bash
npm run dev
```
*(This starts both backend and frontend concurrently)*

### 3. Database Setup
Create a PostgreSQL database and run `database/schema.sql`.
Update `backend/.env` with your credentials.

### 4. Running Tests
```bash
cd execution-engine
node runner.js
```

## 🔌 API Documentation

- `POST /api/ai/generate-test-cases`: Generate TCs from user stories.
- `POST /api/automation/convert`: TC -> Graph conversion.
- `POST /api/execution/run`: Trigger Playwright execution.
- `POST /api/bugs/analyze`: Semantic bug analysis.
- `GET /api/risk/score`: Real-time risk prediction.

---
Built with ❤️ by MagicQ Team
