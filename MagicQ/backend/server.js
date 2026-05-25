require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

// Import Modules
const testCasesRouter = require('./modules/test_cases');
const automationRouter = require('./modules/automation');
const executionRouter = require('./modules/execution');
const aiRouter = require('./modules/ai_service');
const bugAnalyzerRouter = require('./modules/bug_analyzer');
const riskPredictorRouter = require('./modules/risk_predictor');

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json());

// Database Connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/magicq'
});

// Pass pool to routers if needed (simplified for common middleware)
app.set('db', pool);

// Routes
app.use('/api/test-cases', testCasesRouter);
app.use('/api/automation', automationRouter);
app.use('/api/execution', executionRouter);
app.use('/api/ai', aiRouter);
app.use('/api/bugs', bugAnalyzerRouter);
app.use('/api/risk', riskPredictorRouter);

app.get('/', (req, res) => {
  res.send('MagicQ API Running...');
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
