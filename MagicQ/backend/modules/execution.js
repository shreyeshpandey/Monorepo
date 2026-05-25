const express = require('express');
const router = express.Router();
const { exec } = require('child_process');

// Trigger Execution
router.post('/run', async (req, res) => {
  const { testCaseId, flowId } = req.body;
  
  const pool = req.app.get('db');
  
  try {
    // 1. Create a Test Run record
    const runResult = await pool.query("INSERT INTO test_runs (name) VALUES ($1) RETURNING id", [`Run at ${new Date().toISOString()}`]);
    const runId = runResult.rows[0].id;

    // 2. Simulate Playwright execution
    // In a real project, you might call `npx playwright test`
    console.log(`Starting mock execution for TC: ${testCaseId}, Flow: ${flowId}`);
    
    // Simulating delay and result
    setTimeout(async () => {
      const status = Math.random() > 0.1 ? 'Pass' : 'Fail';
      const logs = status === 'Pass' ? 'Step 1: Completed\nStep 2: Completed' : 'Step 1: Completed\nStep 2: Element not found';
      const executionTime = Math.floor(Math.random() * 5000) + 1000;

      await pool.query(
        "INSERT INTO test_results (test_run_id, test_case_id, status, logs, execution_time) VALUES ($1, $2, $3, $4, $5)",
        [runId, testCaseId, status, logs, executionTime]
      );
      
      await pool.query("UPDATE test_runs SET status = 'Completed' WHERE id = $1", [runId]);
    }, 2000);

    res.json({ success: true, runId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Execution failed to start' });
  }
});

router.get('/results', async (req, res) => {
  const pool = req.app.get('db');
  try {
    const result = await pool.query('SELECT * FROM test_results ORDER BY id DESC');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

module.exports = router;
