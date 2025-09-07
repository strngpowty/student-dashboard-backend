const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
require('dotenv').config();
const db = require('./src/db');
const app = express();
const cookieParser = require('cookie-parser'); 
const path = require("path");

app.use(cors());
app.use(bodyParser.json());
app.use(cookieParser());
app.use("/static", express.static(path.join(__dirname, "config")));

app.use((req, res, next) => {
  console.log('=== NEW REQUEST ===');
  console.log('Method:', req.method);
  console.log('URL:', req.url);
  console.log('Headers:', req.headers);
  console.log('Body:', req.body);
  console.log('===================');
  console.log('token', req.cookies);
  next();
});

const authRoutes = require('./src/routes/auth');
app.use('/api/auth', authRoutes);

const dashboardRoutes = require('./src/routes/api');
app.use('/api/dashboard', dashboardRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
