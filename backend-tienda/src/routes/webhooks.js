const express = require('express');
const router = express.Router();
const { Payment } = require('mercadopago');
const client = require('../config/mercadopago');
const Order = require('../models/Order');
const User = require('../models/User');
const { sendOrderConfirmationEmail } = require('../services/emailService');
const { generateDownloadToken } = require('../utils/generateDownloadLink');

router.post('/mercadopago', express.json(), async (req, res) => {
  try {
    const event = req.body;
    
    if (event.type !== 'payment') {
      return res.sendStatus(200);
    }

    const paymentId = event.data?.id;
    if (!paymentId) return res.sendStatus(200);

    const paymentClient = new Payment(client);
    const payment = await paymentClient.get({ id: paymentId });

    if (payment.status !== 'approved') {
      return res.sendStatus(200);
    }

    const order = await Order.findOne({ mpPreferenceId: payment.preference_id });
    if (!order) return res.sendStatus(200);

    if (order.estado === 'aprobado') return res.sendStatus(200);

    order.estado = 'aprobado';
    order.mpPaymentId = payment.id.toString();
    order.mpStatus = payment.status;
    await order.save();

    const user = await User.findById(order.usuario);
    const downloadLinks = [];
    
    for (const prod of order.productos) {
      const { token, expiresAt } = generateDownloadToken(order._id, prod.producto._id);
      downloadLinks.push(
        `${process.env.FRONTEND_URL}/api/download/${order._id}/${prod.producto._id}?token=${token}`
      );
    }

    await sendOrderConfirmationEmail(user, order, downloadLinks);

    console.log(`✅ Orden ${order._id} aprobada - Email enviado a ${user.email}`);
    res.sendStatus(200);
  } catch (error) {
    console.error('Error webhook:', error);
    res.sendStatus(500);
  }
});

module.exports = router;