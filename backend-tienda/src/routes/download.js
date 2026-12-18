const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');

router.get('/:orderId/:productId', protect, async (req, res) => {
  try {
    const { orderId, productId } = req.params;
    
    const order = await Order.findOne({ 
      _id: orderId, 
      usuario: req.user._id, 
      estado: 'aprobado' 
    });
    
    if (!order) return res.status(403).json({ error: 'No tenés acceso a este archivo' });

    const tieneProducto = order.productos.some(
      p => p.producto._id.toString() === productId
    );
    if (!tieneProducto) return res.status(403).json({ error: 'Producto no incluido en tu compra' });

    const product = await Product.findById(productId);
    const filePath = path.join(__dirname, '../../downloads', product.archivo);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Archivo no encontrado' });
    }

    res.download(filePath);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al descargar' });
  }
});

module.exports = router;