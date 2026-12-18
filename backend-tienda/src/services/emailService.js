const resend = require('../config/resend');

const FROM = process.env.EMAIL_FROM;

exports.sendWelcomeEmail = async (user) => {
  try {
    await resend.emails.send({
      from: FROM,
      to: user.email,
      subject: '¡Bienvenido a la tienda de Luca Monteserin!',
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #111;">Hola ${user.nombre},</h1>
          <p>Gracias por registrarte en mi tienda digital. Desde ahora vas a poder acceder a presets, LUTs y guías creadas desde mi experiencia detrás de cámara.</p>
          <p>Cuando hagas tu primera compra, vas a recibir un correo con el link de descarga seguro.</p>
          <p style="margin-top: 30px;">— Luca Monteserin<br><small>Fotógrafo & Filmmaker</small></p>
        </div>
      `
    });
  } catch (error) {
    console.error('Error enviando email de bienvenida:', error);
  }
};

exports.sendOrderConfirmationEmail = async (user, order, downloadLinks) => {
  const productosHTML = order.productos.map((p, i) => `
    <div style="background: #f5f5f5; padding: 15px; margin: 10px 0; border-radius: 8px;">
      <strong>${p.producto.nombre}</strong><br>
      <a href="${downloadLinks[i]}" style="display: inline-block; margin-top: 10px; padding: 8px 16px; background: #111; color: white; text-decoration: none; border-radius: 4px;">Descargar</a>
      <br><small style="color: #666;">El link expira en 24 horas</small>
    </div>
  `).join('');

  try {
    await resend.emails.send({
      from: FROM,
      to: user.email,
      subject: `Confirmación de compra #${order._id.toString().slice(-6)}`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #111;">¡Gracias por tu compra!</h1>
          <p>Hola ${user.nombre}, tu pago fue acreditado correctamente.</p>
          <h3>Tus recursos:</h3>
          ${productosHTML}
          <p style="margin-top: 30px; padding: 15px; background: #fffbea; border-left: 3px solid #f59e0b;">
            <strong>Importante:</strong> Los links de descarga expiran en 24 horas. Guardá este correo o descargá los archivos ahora.
          </p>
          <p>— Luca Monteserin</p>
        </div>
      `
    });
  } catch (error) {
    console.error('Error enviando email de compra:', error);
  }
};

exports.sendMarketingEmail = async (asunto, contenidoHTML) => {
  const User = require('../models/User');
  const users = await User.find({ marketing: true });
  
  for (const user of users) {
    try {
      await resend.emails.send({
        from: FROM,
        to: user.email,
        subject: asunto,
        html: contenidoHTML.replace('{{nombre}}', user.nombre)
      });
      await new Promise(r => setTimeout(r, 1000));
    } catch (error) {
      console.error(`Error enviando a ${user.email}:`, error);
    }
  }
};