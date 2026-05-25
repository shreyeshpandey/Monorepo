const express = require('express');
const router = express.Router();

// Mock conversion logic (Test Case -> Automation Flow)
router.post('/convert', async (req, res) => {
  const { testCaseId, steps } = req.body;
  
  // Logic to convert steps into nodes and edges for a graph
  const nodes = steps.map((s, idx) => ({
    id: `node-${idx}`,
    type: 'action',
    data: { label: s.action }
  }));

  const edges = nodes.slice(0, -1).map((n, idx) => ({
    id: `edge-${idx}`,
    source: n.id,
    target: nodes[idx + 1].id
  }));

  const flowData = { nodes, edges };

  const pool = req.app.get('db');
  try {
    const query = `
      INSERT INTO automation_flows (test_case_id, flow_data)
      VALUES ($1, $2)
      RETURNING *
    `;
    const result = await pool.query(query, [testCaseId, JSON.stringify(flowData)]);
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// Get flows
router.get('/', async (req, res) => {
  const pool = req.app.get('db');
  try {
    const result = await pool.query('SELECT * FROM automation_flows');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

module.exports = router;
