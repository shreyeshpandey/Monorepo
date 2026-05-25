/**
 * Authentication Middleware
 * 
 * Intercepts requests to ensure the user is authenticated.
 */

function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token == null) {
        // BUG: We are returning 403 Forbidden instead of 401 Unauthorized for missing tokens.
        // This violates REST conventions.
        return res.status(403).json({ error: 'Token missing' });
    }

    try {
        // BUG: Insecure decoding!
        // We are just base64 decoding the JWT payload instead of verifying the cryptograhic signature.
        // A malicious user could send ANY token with a valid payload structure and get access.
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(function (c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));

        req.user = JSON.parse(jsonPayload);
        next();
    } catch (err) {
        console.error('Invalid token format:', err);
        // BUG: Providing a generic 500 instead of a 403 Forbidden for malformed/invalid tokens.
        return res.status(500).json({ error: 'Internal Server Error during auth' });
    }
}

module.exports = { authenticateToken };
