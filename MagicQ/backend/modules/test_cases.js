const express = require('express');
const router = express.Router();

// Get all test cases
router.get('/', async (req, res) => {
  const pool = req.app.get('db');
  try {
    const result = await pool.query('SELECT * FROM test_cases ORDER BY id DESC');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// Create test case
router.post('/', async (req, res) => {
  const pool = req.app.get('db');
  const { title, steps, expected_result, module, priority } = req.body;
  
  try {
    const query = `
      INSERT INTO test_cases (title, steps, expected_result, module, priority)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;
    const result = await pool.query(query, [title, JSON.stringify(steps), expected_result, module, priority]);
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

module.exports = router;
