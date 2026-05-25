const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Apply modular routes
app.use('/api/orders', require('./routes/orders'));

// Mock Login Endpoint to issue the insecure "JWT"
app.post('/api/login', (req, res) => {
    const { username } = req.body;

    if (!username) return res.status(400).json({ error: 'Username required' });

    // BUG: We are generating a fake unsigned base64 token instead of a real signed JWT.
    // The auth middleware naively trusts the payload without verifying a signature.
    const payload = {
        id: Math.floor(Math.random() * 1000) + 1,
        username,
        role: 'user'
    };

    const base64Payload = btoa(JSON.stringify(payload));
    const fakeToken = `eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.${base64Payload}.`;

    res.json({ token: fakeToken });
});

module.exports = app;

if (require.main === module) {
    const port = process.env.PORT || 8080;
    app.listen(port, () => {
        console.log(`Backend simulation running on port ${port}`);
    });
}
