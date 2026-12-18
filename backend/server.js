require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const roomRoutes = require('./routes/roomRoutes');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/rooms', roomRoutes);

// Basic error handler (handles duplicate roomNumber & invalid ObjectId)
app.use((err, req, res, next) => {
  if (err.code === 11000) {
    return res.status(409).json({ message: 'roomNumber already exists' });
  }
  if (err.name === 'CastError' || err.name === 'ValidationError') {
    return res.status(400).json({ message: err.message });
  }
  res.status(500).json({ message: 'Server error' });
});

const PORT = process.env.PORT || 5000;
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on ${PORT}`));
});
