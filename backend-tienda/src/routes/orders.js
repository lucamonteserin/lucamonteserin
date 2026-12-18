const express = require('express');
const router = express.Router();
const { Preference } = require('mercadopago');
const client = require('../config/mercadopago');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');

// Crear preferencia de pago en MercadoPago
router.post('/create-preference', protect, async (req, res) => {
  try {
    const { productos } = req.body;

    if (!productos || !Array.isArray(productos) || productos.length === 0) {
      return res.status(400).json({ error: 'Productos inválidos' });
    }

    const items = [];
    let total = 0;
    const productosDB = [];

    for (const item of productos) {
      const product = await Product.findById(item.productId);
      if (!product || !product.activo) {
        return res.status(400).json({ error: `Producto no disponible: ${item.productId}` });
      }
      items.push({
        title: product.nombre,
        quantity: item.cantidad || 1,
        unit_price: product.precio,
        currency_id: 'ARS'
      });
      total += product.precio * (item.cantidad || 1);
      productosDB.push({ producto: product._id, precio: product.precio });
    }

    const payer = {
      name: req.user.nombre || 'Cliente',
      email: req.user.email
    };

    const preferenceClient = new Preference(client);
    const preference = await preferenceClient.create({
      body: {
        items,
        payer,
        back_urls: {
          success: 'https://example.com/exito',
          failure: 'https://example.com/error',
          pending: 'https://example.com/pendiente'
        },
        external_reference: req.user._id.toString(),
        notification_url: 'https://example.com/api/webhooks/mercadopago'
      }
    });

    const order = await Order.create({
      usuario: req.user._id,
      productos: productosDB,
      total,
      mpPreferenceId: preference.id,
      estado: 'pendiente'
    });

    res.json({
      preferenceId: preference.id,
      init_point: preference.init_point,
      orderId: order._id
    });
  } catch (error) {
    console.error('❌ Error creando preferencia:', error);
    res.status(500).json({ error: 'Error al crear la orden', detalle: error.message });
  }
});

// Ver mis órdenes (usuario logueado)
router.get('/mis-ordenes', protect, async (req, res) => {
  try {
    const orders = await Order.find({ usuario: req.user._id })
      .populate('productos.producto')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al obtener órdenes' });
  }
});

module.exports = router;