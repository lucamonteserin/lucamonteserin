require('dotenv').config();
const { Resend } = require('resend');
const resend = new Resend(process.env.RESEND_API_KEY);

(async () => {
  try {
    const data = await resend.emails.send({
      from: process.env.EMAIL_FROM,
      to: 'lumntsrn@gmail.com',  // ← CAMBIÁ ESTO POR TU EMAIL
      subject: 'Prueba de Resend - Tienda Luca',
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #111;">Hola Luca 👋</h1>
          <p>Si estás leyendo esto, <strong>Resend está funcionando perfecto</strong>.</p>
          <p>Los emails de bienvenida, confirmación de compra y marketing van a salir desde acá.</p>
          <p style="margin-top: 30px;">— Backend de la Tienda Digital</p>
        </div>
      `
    });
    console.log('✅ Email enviado:', data);
  } catch (error) {
    console.error('❌ Error:', error);
  }
})();