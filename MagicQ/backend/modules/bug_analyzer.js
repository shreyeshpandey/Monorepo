const express = require('express');
const router = express.Router();

/**
 * Bug Analyzer Module
 * Handles bug storage and similarity detection using embeddings.
 */

router.post('/analyze', async (req, res) => {
  const { description, module, severity } = req.body;
  const pool = req.app.get('db');

  try {
    // Logic to generate embedding (mocked)
    const mockEmbedding = Array.from({ length: 10 }, () => Math.random());
    
    // Store bug
    const insertQuery = `
      INSERT INTO bugs (description, module, severity, embedding)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;
    const newBug = await pool.query(insertQuery, [description, module, severity, mockEmbedding]);

    // Simple similarity check (mocked)
    // In reality, you'd use pgvector cosine similarity: SELECT * FROM bugs ORDER BY embedding <=> $1 LIMIT 3
    const similarBugsResult = await pool.query('SELECT id, description, severity FROM bugs WHERE id != $1 LIMIT 3', [newBug.rows[0].id]);

    res.json({
      bug: newBug.rows[0],
      similarBugs: similarBugsResult.rows
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Analysis failed' });
  }
});

router.get('/', async (req, res) => {
  const pool = req.app.get('db');
  try {
    const result = await pool.query('SELECT * FROM bugs ORDER BY id DESC');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

module.exports = router;
