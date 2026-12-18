require('dotenv').config();

(async () => {
  try {
    const res = await fetch('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre: 'Cliente Prueba',
        email: 'lumntsrn@gmail.com',   // ← poné TU email
        password: 'clave123',
        telefono: '3492591128'
      })
    });
    const data = await res.json();
    console.log('Status:', res.status);
    console.log('Respuesta:', data);
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
})();