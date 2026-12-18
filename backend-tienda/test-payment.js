require('dotenv').config();

(async () => {
  try {
    // 1. Login con el usuario que ya creamos
    const loginRes = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'lumntsrn@gmail.com',
        password: 'clave123'
      })
    });
    const loginData = await loginRes.json();
    console.log('✅ Login OK');

    const token = loginData.token;

    // 2. Crear preferencia de pago para el Preset Collection
    const orderRes = await fetch('http://localhost:3000/api/orders/create-preference', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        productos: [
          { productId: '6b255225a9a950170ad34a7d', cantidad: 1 }
        ]
      })
    });
    const orderData = await orderRes.json();
    console.log('Status:', orderRes.status);
    console.log('Respuesta:', orderData);
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
})();