/**
 * QA Simulation API — Express Server
 *
 * This is the "production" codebase candidates will work in.
 * Contains intentional bugs and structural weaknesses that the
 * candidate must identify, debug, and fix.
 *
 * INTERNAL NOTE (not visible to candidates):
 *   BUG-001: /api/users/:id — crashes on non-numeric ID (no validation)
 *   BUG-002: /api/orders — returns 200 with wrong status code on empty result
 *   MISSING: /api/users/:id/orders — endpoint not implemented (candidate must build it)
 *   MISSING: Input sanitization across all routes
 *   STRUCTURAL WEAKNESS: No error boundary — unhandled exceptions crash the server
 */

const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// ---------------------------------------------------------------------------
// Mock Data Store
// ---------------------------------------------------------------------------

const users = [
    { id: 1, name: 'Alice Chen', email: 'alice@example.com', role: 'engineer', active: true },
    { id: 2, name: 'Bob Nguyen', email: 'bob@example.com', role: 'designer', active: true },
    { id: 3, name: 'Carol Smith', email: 'carol@example.com', role: 'engineer', active: false },
];

const orders = [
    { id: 101, userId: 1, product: 'Laptop Pro', amount: 1299.99, status: 'delivered' },
    { id: 102, userId: 1, product: 'USB Hub', amount: 49.99, status: 'shipped' },
    { id: 103, userId: 2, product: 'Monitor 4K', amount: 699.00, status: 'pending' },
];

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------

// GET /api/health
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// GET /api/users — list all users
app.get('/api/users', (req, res) => {
    const { active } = req.query;
    let result = users;

    if (active !== undefined) {
        // BUG-002 ADJACENT: Loose comparison — passes "false" as truthy
        result = users.filter(u => u.active === (active === 'true'));
    }

    res.json(result);
});

// GET /api/users/:id — get user by ID
// BUG-001: No input validation — parseInt('abc') returns NaN
//          NaN comparison crashes the find operation in some edge cases
//          Additionally returns 200 instead of 404 when user not found
app.get('/api/users/:id', (req, res) => {
    const id = parseInt(req.params.id);  // BUG: no validation of NaN
    const user = users.find(u => u.id === id);

    // BUG-002: Returns 200 with null body instead of 404
    res.json(user || null);
});

// GET /api/users/:id/orders — BUG: endpoint is completely missing
// The test suite expects this endpoint to exist and return the user's orders
// The candidate must implement this endpoint

// GET /api/orders — list all orders
app.get('/api/orders', (req, res) => {
    const { status } = req.query;

    if (status) {
        const filtered = orders.filter(o => o.status === status);
        // BUG-003: Returns 200 with empty array instead of signaling no results
        // Should return { results: [], count: 0 } but returns raw []
        return res.json(filtered);
    }

    res.json({ results: orders, count: orders.length });
});

// POST /api/users — create user
app.post('/api/users', (req, res) => {
    const { name, email, role } = req.body;

    // MISSING: Input validation — missing fields, email format, duplicate email check
    const newUser = {
        id: users.length + 1,
        name,
        email,
        role: role || 'engineer',
        active: true,
    };

    users.push(newUser);
    // BUG-004: Returns 200 instead of 201 Created
    res.json(newUser);
});

// MISSING: Global error handler — unhandled exceptions will crash express

const PORT = process.env.PORT || 3100;
app.listen(PORT, () => {
    console.log(`Simulation API running on http://localhost:${PORT}`);
});

module.exports = app;
