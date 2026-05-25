const express = require('express');
const router = express.Router();

/**
 * Risk Predictor Module
 * Rule-based logic for release risk scoring.
 */

router.get('/score', async (req, res) => {
  const pool = req.app.get('db');
  
  try {
    // Fetch stats
    const testsCount = await pool.query("SELECT COUNT(*) FROM test_results");
    const failedCount = await pool.query("SELECT COUNT(*) FROM test_results WHERE status = 'Fail'");
    const bugCount = await pool.query("SELECT COUNT(*) FROM bugs");

    const totalTests = parseInt(testsCount.rows[0].count) || 1;
    const totalFailed = parseInt(failedCount.rows[0].count) || 0;
    const totalBugs = parseInt(bugCount.rows[0].count) || 0;

    const passRate = ((totalTests - totalFailed) / totalTests) * 100;
    
    // Risk Score Calculation (Example Rules)
    // 1. Every bug adds 5% risk
    // 2. Pass rate < 90% adds 20% risk
    // 3. Max risk 100%
    
    let riskScore = 0;
    riskScore += totalBugs * 5;
    if (passRate < 90) riskScore += 20;
    if (passRate < 70) riskScore += 30;

    riskScore = Math.min(riskScore, 100);

    res.json({
      riskScore: riskScore.toFixed(0),
      metrics: {
        passRate: passRate.toFixed(2),
        failedTests: totalFailed,
        bugCount: totalBugs
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Metric calculation failed' });
  }
});

module.exports = router;
