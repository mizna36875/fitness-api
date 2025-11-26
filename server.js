const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Built-in middleware
app.use(cors());
app.use(express.json());

// Apply auth middleware for API routes only
const authMiddleware = require('./middlewares/auth');

// Load routes dynamically from ./routes and mount at /api/<name>
const routesDir = path.join(__dirname, 'routes');
if (fs.existsSync(routesDir)) {
    fs.readdirSync(routesDir).forEach(file => {
        if (file.endsWith('.js')) {
            const route = require(path.join(routesDir, file));
            const mountName = file.replace('.js', '');
            app.use(`/api/${mountName}`, authMiddleware, route);
        }
    });
}

// Basic root endpoint
app.get('/', (req, res) => {
    res.json({ message: 'fitness-api is running' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    // Friendly server message
    // eslint-disable-next-line no-console
    console.log(`Server is running on port ${PORT}`);
});

module.exports = app;


