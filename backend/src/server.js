require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const http = require('http');
const { Server } = require('socket.io');
const { connectDB } = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const projectRoutes = require('./routes/projectRoutes');
const marketRoutes = require('./routes/marketRoutes');
const calculatorRoutes = require('./routes/calculatorRoutes');
const adminRoutes = require('./routes/adminRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const esgRoutes = require('./routes/esgRoutes');
const { startTicker } = require('./socket/marketSocket');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (req, res) => res.json({ status: 'ok', service: 'C6 Exchange API' }));

app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/market', marketRoutes);
app.use('/api/calculator', calculatorRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/esg', esgRoutes);

startTicker(io);

const PORT = process.env.PORT || 5001;

connectDB()
  .then(() => {
    server.listen(PORT, () => {
      console.log(`C6 backend running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('Failed to connect DB', error.message || error);
    if (error.code === 'ECONNREFUSED' && String(error.syscall || '').includes('querySrv')) {
      console.error(
        'SRV DNS still failing. Set MONGO_DNS_SERVERS=8.8.8.8,1.1.1.1 in .env, or use Atlas “standard connection string” (mongodb://… not mongodb+srv://), or local MONGO_URI=mongodb://127.0.0.1:27017/c6'
      );
    }
    process.exit(1);
  });
