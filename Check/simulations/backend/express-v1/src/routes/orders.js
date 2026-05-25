const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');

// In-memory 'database' for the simulation
let orders = [
    { id: 1, userId: 101, total: 250.00, status: 'pending' },
    { id: 2, userId: 102, total: 89.99, status: 'shipped' }
];

// Apply authentication middleware to all order routes
router.use(authenticateToken);

// Intentionally buggy route: N+1 query simulation or unpaginated dangerous return
router.get('/', (req, res) => {
    // BUG: Returns all orders without pagination. Bad practice for production APIs.
    // BUG: Doesn't filter by req.user.id. Users can see everyone's orders!
    res.json(orders);
});

// Intentionally buggy route: Missing validation, susceptible to type coercion issues
router.get('/:id', (req, res) => {
    // BUG: Loose equality -> '1' == 1, but order.id might be numeric. 
    // What if req.params.id is undefined or maliciously formatted?
    const order = orders.find(o => o.id == req.params.id);

    if (order) {
        // BUG: Authorization check missing. Is this order owned by req.user?
        res.json(order);
    } else {
        // BUG: Hardcoded status code text instead of standard JSON error
        res.status(404).send('Not Found');
    }
});

// Intentionally buggy route: Race condition / lack of transaction logic
router.post('/', (req, res) => {
    const { total } = req.body;

    // BUG: Doesn't validate total presence or if it's a valid number.

    const newOrder = {
        id: orders.length + 1, // BUG: Concurrency issue if multiple requests arrive at once
        userId: req.user.id,
        total: parseFloat(total),
        status: 'pending'
    };

    orders.push(newOrder);
    res.status(201).json(newOrder);
});

// Intentionally buggy route: State machine violation
router.patch('/:id/status', (req, res) => {
    const { status } = req.body;
    const order = orders.find(o => o.id == req.params.id);

    if (!order) return res.status(404).json({ error: 'Order not found' });

    // BUG: No validation on allowed state transitions. 
    // E.g., a "shipped" order can be changed back to "pending", or to a random invalid string.
    order.status = status;

    res.json(order);
});

module.exports = router;
