import React from 'react';
import { formatFullName, calculateTotalSpent } from '../utils/formatting';
import './UserCard.css';

/**
 * Displays a summary card for a single user.
 */
export const UserCard = ({ user }) => {
    // BUG: Trying to destructure properties that might not exist 
    // without default fallback values, risking crash if user is undefined or malformed.
    const { firstName, lastName, email, transactions, address } = user;

    return (
        <div className="user-card">
            <div className="user-card-header">
                <h3>{formatFullName(firstName, lastName)}</h3>
                <span className="email">{email}</span>
            </div>

            <div className="user-card-body">
                {/* BUG: React state crash. Trying to render an object directly without stringifying */}
                <div className="address-block">
                    {address}
                </div>

                <div className="stats-block">
                    <strong>Total Spent:</strong>
                    ${calculateTotalSpent(transactions)}
                </div>
            </div>
        </div>
    );
};
