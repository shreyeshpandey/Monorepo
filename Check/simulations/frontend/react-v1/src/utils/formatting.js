/**
 * Utility functions for user data formatting
 */

/**
 * Formats a user's full name from first and last name.
 * 
 * BUG: This fails if lastName is missing/undefined, printing "John undefined" 
 * instead of just "John".
 */
export const formatFullName = (firstName, lastName) => {
    return `${firstName} ${lastName}`;
};

/**
 * Calculates the total value of all user transactions.
 * 
 * BUG: This is vulnerable to floating point math errors (e.g., 0.1 + 0.2 = 0.30000000000000004).
 * It calculates the sum naively without converting to cents or rounding.
 * 
 * BUG: It also fails if the transactions array is empty (reduce without initial value).
 */
export const calculateTotalSpent = (transactions) => {
    return transactions.reduce((total, amount) => total + amount);
};
