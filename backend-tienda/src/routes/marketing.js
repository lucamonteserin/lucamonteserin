const express = require('express');
const router = express.Router();
const { sendMarketingEmail } = require('../services/emailService');
const { protect } = require('../middleware/auth');

router.post('/enviar', protect, async (req, res) => {
  try {
    const { asunto, contenido } = req.body;
    
    if (!asunto || !contenido) {
      return res.status(400).json({ error: 'Faltan asunto o contenido' });
    }

    await sendMarketingEmail(asunto, contenido);
    res.json({ mensaje: 'Campaña enviada' });
  } catch (error) {
    res.status(500).json({ error: 'Error al enviar campaña' });
  }
});

module.exports = router;