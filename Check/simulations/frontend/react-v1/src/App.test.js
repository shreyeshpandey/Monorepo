import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from './App';

describe('Frontend Engineering Simulation Tests', () => {

    test('Counter increments correctly', () => {
        render(<App />);
        const button = screen.getByText(/Increment/i);
        const counterDisplay = screen.getByText(/Counter: 0/i);

        // BUG REPORT: Clicking once should increment by 2 according to button text
        // The candidate needs to fix the stale closure bug in App.js
        fireEvent.click(button);

        // This test will FAIL until the candidate fixes the bug
        expect(screen.getByText(/Counter: 2/i)).toBeInTheDocument();
    });

    test('User list loads and displays users', async () => {
        render(<App />);

        // Should show loading state initially
        expect(screen.getByText(/Loading users.../i)).toBeInTheDocument();

        // Wait for the async fetch to complete
        await waitFor(() => {
            expect(screen.getByText('Alice Smith')).toBeInTheDocument();
        }, { timeout: 2000 });
    });

    test('User search filtering works', async () => {
        render(<App />);

        // Wait for users to load
        await waitFor(() => screen.getByText('Alice Smith'), { timeout: 2000 });

        const searchInput = screen.getByPlaceholderText(/Search users.../i);

        // Search for Bob
        fireEvent.change(searchInput, { target: { value: 'bob' } });

        expect(screen.getByText(/Bob Johnson/i)).toBeInTheDocument();
        expect(screen.queryByText(/Alice Smith/i)).not.toBeInTheDocument();
    });

    // -------------------------------------------------------------
    // Utility Function Bug Tests
    // -------------------------------------------------------------
    describe('formatting utils', () => {
        let formatting;
        beforeAll(() => {
            formatting = require('./utils/formatting');
        });

        test('formatFullName handles missing last names gracefully', () => {
            // BUG IN UTILS: The candidate needs to fix this so it returns just "Charlie" instead of "Charlie undefined"
            expect(formatting.formatFullName('Charlie')).toBe('Charlie');
        });

        test('calculateTotalSpent handles empty transactions array', () => {
            // BUG IN UTILS: This crashes with "Reduce of empty array with no initial value"
            expect(formatting.calculateTotalSpent([])).toBe(0);
        });

        test('calculateTotalSpent handles floating point addition correctly', () => {
            // BUG IN UTILS: Returns 0.30000000000000004
            expect(formatting.calculateTotalSpent([0.1, 0.2])).toBe(0.3);
        });
    });

    // -------------------------------------------------------------
    // UserCard Bug Tests
    // -------------------------------------------------------------
    describe('UserCard Component', () => {
        let UserCard;
        beforeAll(() => {
            UserCard = require('./components/UserCard').UserCard;
        });

        test('handles user object with string address instead of object', () => {
            const user = { firstName: 'Sam', email: 'sam@x.com', transactions: [10], address: '123 Main St' };
            // BUG IN UI: React crashes when trying to render an object recursively. 
            // The component expects an object but we gave a string, OR vice-versa depending on the prop type assumption.
            // If address is an object, rendering {address} directly crashes.
            render(<UserCard user={user} />);
            expect(screen.getByText('Sam')).toBeInTheDocument();
        });
    });
});
