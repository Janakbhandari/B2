const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { initDatabase } = require('./database');
const equipmentRoutes = require('./routes/equipment');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Middleware
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// Root route
app.get('/', (req, res) => {
  res.json({
    message: 'Gym Equipment Management API',
    version: '1.0.0',
    endpoints: {
      equipment: '/api/equipment',
      categories: '/api/equipment/categories',
      documentation: 'See /apidoc for full API documentation'
    }
  });
});

// Routes
app.use('/api/equipment', equipmentRoutes);

// 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: `Route ${req.method} ${req.originalUrl} not found`
  });
});

// Error handling middleware
app.use(errorHandler);

/**
 * Initialize database before the app is used.
 * Returns a promise that resolves with the app.
 */
async function createApp() {
  await initDatabase();
  return app;
}

module.exports = { app, createApp };
