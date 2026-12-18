const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', require('./routes/auth'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/webhooks', require('./routes/webhooks'));
app.use('/api/download', require('./routes/download'));
app.use('/api/marketing', require('./routes/marketing'));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/products', require('./routes/products'));

module.exports = app;