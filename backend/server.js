require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const registerNotificationListener = require('./listeners/notificationListener');

if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is required');
const app = express();

app.use(requestLogger);
app.use(cors({ origin: [process.env.FRONTEND_URL || 'http://localhost:5173', 'http://127.0.0.1:5173'] }));
app.use(express.json());
app.get('/api/v1/health', (req, res) => res.json({ success: true, message: 'SwiftParcel API is running.' }));
app.use('/api/v1/auth', require('./routes/authRoutes'));
app.use('/api/v1/hubs', require('./routes/hubRoutes'));
app.use('/api/v1/parcels', require('./routes/parcelRoutes'));
app.use(notFoundHandler);
app.use(errorHandler);

async function start() {
  await connectDB();
  registerNotificationListener();
  const port = Number(process.env.PORT) || 5000;
  app.listen(port, () => console.log(`[SERVER] Listening on port ${port}`));
}

if (require.main === module) start().catch((error) => {
  console.error('[SERVER] Startup failed:', error.message);
  process.exit(1);
});

module.exports = app;
