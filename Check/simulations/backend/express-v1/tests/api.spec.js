const request = require('supertest');
const app = require('../src/index');

describe('Backend API Tests', () => {

    it('GET /api/orders should return all orders', async () => {
        const res = await request(app).get('/api/orders');
        expect(res.statusCode).toEqual(200);
        expect(Array.isArray(res.body)).toBeTruthy();
        expect(res.body.length).toBeGreaterThanOrEqual(2);
    });

    it('GET /api/orders/:id should return a specific order', async () => {
        const res = await request(app).get('/api/orders/1');
        expect(res.statusCode).toEqual(200);
        expect(res.body.id).toEqual(1);
    });

    it('GET /api/orders/:id should return 404 for non-existent order', async () => {
        const res = await request(app).get('/api/orders/999');
        expect(res.statusCode).toEqual(404);
    });

    // NOTE: The candidate should write tests for POST /api/orders 
    // and identify the concurrency/validation bugs.
});
