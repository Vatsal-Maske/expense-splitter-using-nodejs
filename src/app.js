const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('./db/db');
const authMiddleware = require('./middleware/auth.middleware');

// Load environment variables
dotenv.config();

// Connect to database
connectDB();

const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// Routes
const authRoutes = require('./routes/authRoutes');
const groupRoutes = require('./routes/groupRoutes');
const expenseRoutes = require('./routes/expenseRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/groups', authMiddleware, groupRoutes);
app.use('/api/expenses', expenseRoutes);

module.exports = app;
