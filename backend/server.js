const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const todoRoutes = require('./routes/todos');
const analysisRoutes = require('./routes/analysis');
const diaryRoutes    = require('./routes/diary');
const healthRoutes   = require('./routes/health');
const goalRoutes     = require('./routes/goals');
const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/todos', todoRoutes);
app.use('/api/analysis', analysisRoutes);
app.use('/api/diary',    diaryRoutes);
app.use('/api/health',   healthRoutes);
app.use('/api/goals',    goalRoutes);

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(process.env.PORT, () => {
      console.log('Server running on port ' + process.env.PORT);
    });
  })
  .catch((err) => console.log(err));