// Endpoint temporal de diagnóstico (borrar después)
app.get('/api/debug', async (req, res) => {
  const token = process.env.MP_ACCESS_TOKEN || '';
  let mpTest = 'no ejecutado';
  try {
    const r = await fetch('https://api.mercadopago.com/v1/payment_methods', {
      headers: { Authorization: `Bearer ${token}` }
    });
    mpTest = r.status === 200 ? 'TOKEN OK (200)' : `TOKEN FALLÓ (${r.status})`;
  } catch (e) {
    mpTest = 'error: ' + e.message;
  }
  res.json({
    longitud: token.length,
    primeros8: token.substring(0, 8),
    ultimos4: token.slice(-4),
    tieneEspacios: token !== token.trim(),
    mpTest
  });
});

module.exports = app;
