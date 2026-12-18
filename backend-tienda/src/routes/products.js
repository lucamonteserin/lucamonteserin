const express = require('express');
const router = express.Router();
const Product = require('../models/Product');

// Listar todos los productos activos
router.get('/', async (req, res) => {
  try {
    const products = await Product.find({ activo: true });
    res.json(products);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al listar productos' });
  }
});

module.exports = router;