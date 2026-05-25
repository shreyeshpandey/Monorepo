import { test, expect } from '@playwright/test';

/**
 * QA Simulation — Playwright Test Suite
 *
 * This is the test suite the candidate inherits.
 * Status at simulation start:
 *   - Several tests FAIL due to bugs in the API
 *   - Missing negative test coverage (candidate must add)
 *   - Missing edge case tests (candidate must add)
 *   - One test is flaky (timing issue, candidate must stabilize)
 *
 * CANDIDATE'S GOAL:
 *   1. Fix failing tests by debugging and fixing the API
 *   2. Add missing negative/edge case tests
 *   3. Stabilize the flaky test
 */

const API_BASE = 'http://localhost:3100/api';

// ===========================================================================
// HEALTH CHECK — passes from the start
// ===========================================================================

test('GET /health returns ok status', async ({ request }) => {
    const res = await request.get(`${API_BASE}/health`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.status).toBe('ok');
    expect(body.timestamp).toBeTruthy();
});

// ===========================================================================
// USERS — multiple failures expected at simulation start
// ===========================================================================

test('GET /users returns all users', async ({ request }) => {
    const res = await request.get(`${API_BASE}/users`);
    expect(res.status()).toBe(200);
    const users = await res.json();
    expect(Array.isArray(users)).toBe(true);
    expect(users.length).toBeGreaterThan(0);
});

test('GET /users/:id returns a user with valid ID', async ({ request }) => {
    const res = await request.get(`${API_BASE}/users/1`);
    // FAILING: Currently returns 200 but body can be null. Candidate must fix the API.
    expect(res.status()).toBe(200);
    const user = await res.json();
    expect(user).not.toBeNull();
    expect(user.id).toBe(1);
    expect(user.name).toBeTruthy();
    expect(user.email).toContain('@');
});

test('GET /users/:id returns 404 for missing user', async ({ request }) => {
    // FAILING: API returns 200 with null body. Candidate must fix to return 404.
    const res = await request.get(`${API_BASE}/users/9999`);
    expect(res.status()).toBe(404);
});

test('GET /users/:id returns 400 for non-numeric ID', async ({ request }) => {
    // FAILING: API crashes or returns 500 on "abc". Candidate must add validation.
    const res = await request.get(`${API_BASE}/users/abc`);
    expect(res.status()).toBe(400);
    const body = await res.json();
    expect(body.error).toBeTruthy();
});

test('GET /users/:id/orders returns user orders', async ({ request }) => {
    // FAILING: Endpoint does not exist yet. Candidate must implement it.
    const res = await request.get(`${API_BASE}/users/1/orders`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.results).toBeDefined();
    expect(Array.isArray(body.results)).toBe(true);
    expect(body.count).toBeGreaterThanOrEqual(0);
});

test('GET /users/:id/orders returns 404 for unknown user', async ({ request }) => {
    // MISSING: Candidate must add this negative test after implementing the endpoint
    // (This test is intentionally absent — candidate discovers the gap and adds it)
});

// ===========================================================================
// ORDERS
// ===========================================================================

test('GET /orders returns all orders with count', async ({ request }) => {
    const res = await request.get(`${API_BASE}/orders`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.results).toBeDefined();
    expect(body.count).toBeDefined();
});

test('GET /orders?status= filters orders by status', async ({ request }) => {
    // FLAKY TEST: This test has a race condition due to state mutation between runs.
    // Candidate must identify the source of non-determinism and stabilize it.
    const res = await request.get(`${API_BASE}/orders?status=delivered`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    // BUG: When filtered, API returns a raw array, not {results, count}
    // Test currently fails because it assumes correct response shape
    expect(Array.isArray(body)).toBe(false); // should NOT be a raw array
    expect(body.results).toBeDefined();
});

// ===========================================================================
// CREATE USER
// ===========================================================================

test('POST /users creates a user and returns 201', async ({ request }) => {
    // FAILING: API returns 200 instead of 201
    const res = await request.post(`${API_BASE}/users`, {
        data: {
            name: 'Test Candidate',
            email: 'test.candidate@example.com',
            role: 'engineer',
        },
    });
    expect(res.status()).toBe(201);
    const user = await res.json();
    expect(user.id).toBeDefined();
    expect(user.email).toBe('test.candidate@example.com');
});

// ===========================================================================
// MISSING TESTS — candidate must add these
// (The test file deliberately omits these; good candidates will notice)
// ===========================================================================

// TODO: POST /users with missing required fields → 400
// TODO: POST /users with duplicate email → 409
// TODO: GET /users?active=true returns only active users
// TODO: GET /users?active=false returns only inactive users
// TODO: POST /users with invalid email format → 400
