import React, { useState, useEffect } from 'react';
import { UserCard } from './components/UserCard';
import './App.css';

function UserList() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [query, setQuery] = useState('');

    // BUG: Missing dependencies warning / infinite loop potential if not careful
    // In a real scenario, fetching inside useEffect without proper dependency array
    // handling can cause issues.
    useEffect(() => {
        fetchUsers();
    }, [/* BUG: Missing dependency or using inline function without useCallback */]);

    const fetchUsers = () => {
        // Simulating API call
        setTimeout(() => {
            setUsers([
                { id: 1, firstName: 'Alice', lastName: 'Smith', email: 'alice@example.com', transactions: [120.50, 45.00], address: { city: 'New York', zip: '10001' } },
                { id: 2, firstName: 'Bob', lastName: 'Johnson', email: 'bob@example.com', transactions: [89.99], address: { city: 'Chicago', zip: '60601' } },
                // BUG: Charlie is missing a lastName, address is a string instead of object, 
                // and transactions is empty (which will crash the reduce function in calculateTotalSpent).
                { id: 3, firstName: 'Charlie', email: 'charlie@example.com', transactions: [], address: 'San Francisco, CA' }
            ]);
            setLoading(false);
        }, 1000);
    };

    // BUG: Derived state is calculated on every render without useMemo
    // This is a common performance issue in React
    const filteredUsers = users.filter(user =>
        (user.firstName || '').toLowerCase().includes(query.toLowerCase()) ||
        (user.lastName || '').toLowerCase().includes(query.toLowerCase()) ||
        (user.email || '').toLowerCase().includes(query.toLowerCase())
    );

    if (loading) return <div>Loading users...</div>;

    return (
        <div className="user-list">
            <h2>Team Directory</h2>
            <input
                type="text"
                placeholder="Search users..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
            />
            <ul>
                {filteredUsers.map(user => (
                    // BUG: Using email as key instead of id
                    <UserCard key={user.email} user={user} />
                ))}
            </ul>
        </div>
    );
}

function Counter() {
    const [count, setCount] = useState(0);

    const increment = () => {
        // BUG: Stale closure / not using updater function for multiple state updates
        setCount(count + 1);
        setCount(count + 1); // User expects +2, but gets +1
    };

    return (
        <div className="counter-widget">
            <h3>Counter: {count}</h3>
            <button onClick={increment}>Increment (+2 expected)</button>
        </div>
    );
}

function App() {
    return (
        <div className="App">
            <header className="App-header">
                <h1>Dashboard App</h1>
            </header>
            <main>
                <Counter />
                <hr />
                <UserList />
            </main>
        </div>
    );
}

export default App;
