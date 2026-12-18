const fs = require('fs');
const path = require('path');

// Estructura de carpetas
const folders = [
  'src/config',
  'src/models',
  'src/routes',
  'src/controllers',
  'src/middleware',
  'src/services',
  'src/templates',
  'src/utils',
  'downloads'
];

// Crear carpetas
folders.forEach(folder => {
  if (!fs.existsSync(folder)) {
    fs.mkdirSync(folder, { recursive: true });
    console.log(`📁 Creada: ${folder}`);
  }
});

// Archivos con su contenido
const files = {
  'package.json': `{
  "name": "tienda-luca-backend",
  "version": "1.0.0",
  "description": "Backend para tienda digital de Luca Monteserin",
  "main": "src/server.js",
  "scripts": {
    "start": "node src/server.js",
    "dev": "nodemon src/server.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "mongoose": "^8.0.0",
    "bcryptjs": "^2.4.3",
    "jsonwebtoken": "^9.0.2",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "mercadopago": "^2.0.0",
    "resend": "^3.0.0",
    "crypto": "^1.0.1"
  },
  "devDependencies": {
    "nodemon": "^3.0.1"
  }
}`,

  '.env': `# Servidor
PORT=3000
NODE_ENV=development
FRONTEND_URL=http://localhost:5500

# MongoDB
MONGODB_URI=mongodb+srv://usuario:password@cluster.mongodb.net/tienda-luca

# JWT Secret (cambiar por algo random)
JWT_SECRET=cambia_esto_por_un_secreto_largo_y_raro

# MercadoPago
MP_ACCESS_TOKEN=APP_USR-tu_access_token
MP_PUBLIC_KEY=APP_USR-tu_public_key
MP_WEBHOOK_SECRET=un_secreto_para_validar_webhooks

# Resend
RESEND_API_KEY=re_tu_api_key_aqui
EMAIL_FROM="Luca Monteserin <noreply@lucamonteserin.com.ar>"

# Descargas seguras
DOWNLOAD_SECRET=otro_secret_para_links_de_descarga`,

  'src/config/db.js': `const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB conectado');
  } catch (error) {
    console.error('❌ Error MongoDB:', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;`,

  'src/config/resend.js': `const { Resend } = require('resend');
const resend = new Resend(process.env.RESEND_API_KEY);
module.exports = resend;`,

  'src/config/mercadopago.js': `const { MercadoPagoConfig } = require('mercadopago');
const client = new MercadoPagoConfig({
  accessToken: process.env.MP_ACCESS_TOKEN,
});
module.exports = client;`,

  'src/models/User.js': `const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  nombre: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  telefono: { type: String },
  marketing: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);`,

  'src/models/Product.js': `const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  tipo: { type: String, enum: ['preset', 'lut', 'guia'], required: true },
  precio: { type: Number, required: true },
  descripcion: { type: String },
  archivo: { type: String, required: true },
  activo: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Product', productSchema);`,

  'src/models/Order.js': `const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  productos: [{
    producto: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    precio: Number
  }],
  total: { type: Number, required: true },
  estado: { 
    type: String, 
    enum: ['pendiente', 'aprobado', 'rechazado', 'reembolsado'], 
    default: 'pendiente' 
  },
  mpPaymentId: { type: String },
  mpPreferenceId: { type: String },
  mpStatus: { type: String },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Order', orderSchema);`,

  'src/services/emailService.js': `const resend = require('../config/resend');

const FROM = process.env.EMAIL_FROM;

exports.sendWelcomeEmail = async (user) => {
  try {
    await resend.emails.send({
      from: FROM,
      to: user.email,
      subject: '¡Bienvenido a la tienda de Luca Monteserin!',
      html: \`
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #111;">Hola \${user.nombre},</h1>
          <p>Gracias por registrarte en mi tienda digital. Desde ahora vas a poder acceder a presets, LUTs y guías creadas desde mi experiencia detrás de cámara.</p>
          <p>Cuando hagas tu primera compra, vas a recibir un correo con el link de descarga seguro.</p>
          <p style="margin-top: 30px;">— Luca Monteserin<br><small>Fotógrafo & Filmmaker</small></p>
        </div>
      \`
    });
  } catch (error) {
    console.error('Error enviando email de bienvenida:', error);
  }
};

exports.sendOrderConfirmationEmail = async (user, order, downloadLinks) => {
  const productosHTML = order.productos.map((p, i) => \`
    <div style="background: #f5f5f5; padding: 15px; margin: 10px 0; border-radius: 8px;">
      <strong>\${p.producto.nombre}</strong><br>
      <a href="\${downloadLinks[i]}" style="display: inline-block; margin-top: 10px; padding: 8px 16px; background: #111; color: white; text-decoration: none; border-radius: 4px;">Descargar</a>
      <br><small style="color: #666;">El link expira en 24 horas</small>
    </div>
  \`).join('');

  try {
    await resend.emails.send({
      from: FROM,
      to: user.email,
      subject: \`Confirmación de compra #\${order._id.toString().slice(-6)}\`,
      html: \`
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #111;">¡Gracias por tu compra!</h1>
          <p>Hola \${user.nombre}, tu pago fue acreditado correctamente.</p>
          <h3>Tus recursos:</h3>
          \${productosHTML}
          <p style="margin-top: 30px; padding: 15px; background: #fffbea; border-left: 3px solid #f59e0b;">
            <strong>Importante:</strong> Los links de descarga expiran en 24 horas. Guardá este correo o descargá los archivos ahora.
          </p>
          <p>— Luca Monteserin</p>
        </div>
      \`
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
      console.error(\`Error enviando a \${user.email}:\`, error);
    }
  }
};`,

  'src/utils/generateDownloadLink.js': `const crypto = require('crypto');

exports.generateDownloadToken = (orderId, productId) => {
  const payload = \`\${orderId}:\${productId}:\${Date.now()}\`;
  const token = crypto
    .createHmac('sha256', process.env.DOWNLOAD_SECRET)
    .update(payload)
    .digest('hex');
  
  return {
    token,
    expiresAt: Date.now() + 24 * 60 * 60 * 1000
  };
};

exports.validateDownloadToken = (token, orderId, productId, storedToken, expiresAt) => {
  if (Date.now() > expiresAt) return false;
  return token === storedToken;
};`,

  'src/middleware/auth.js': `const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.protect = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'No autorizado' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id);
    if (!req.user) return res.status(401).json({ error: 'Usuario no encontrado' });
    
    next();
  } catch (error) {
    res.status(401).json({ error: 'Token inválido' });
  }
};`,

  'src/routes/auth.js': `const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { sendWelcomeEmail } = require('../services/emailService');

router.post('/register', async (req, res) => {
  try {
    const { nombre, email, password, telefono } = req.body;

    if (!nombre || !email || !password) {
      return res.status(400).json({ error: 'Faltan datos obligatorios' });
    }

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ error: 'Ese email ya está registrado' });

    const user = await User.create({ nombre, email, password, telefono });

    await sendWelcomeEmail(user);

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '30d' });

    res.status(201).json({
      token,
      user: { id: user._id, nombre: user.nombre, email: user.email }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al registrar' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: 'Credenciales inválidas' });

    const match = await user.comparePassword(password);
    if (!match) return res.status(401).json({ error: 'Credenciales inválidas' });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '30d' });

    res.json({
      token,
      user: { id: user._id, nombre: user.nombre, email: user.email }
    });
  } catch (error) {
    res.status(500).json({ error: 'Error al iniciar sesión' });
  }
});

module.exports = router;`,

  'src/routes/orders.js': `const express = require('express');
const router = express.Router();
const { Preference } = require('mercadopago');
const client = require('../config/mercadopago');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');

router.post('/create-preference', protect, async (req, res) => {
  try {
    const { productos } = req.body;
    
    const items = [];
    let total = 0;
    const productosDB = [];

    for (const item of productos) {
      const product = await Product.findById(item.productId);
      if (!product || !product.activo) {
        return res.status(400).json({ error: \`Producto \${item.productId} no disponible\` });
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

    const preferenceClient = new Preference(client);
    const preference = await preferenceClient.create({
      body: {
        items,
        payer: {
          name: req.user.nombre,
          email: req.user.email,
          phone: req.user.telefono ? { number: req.user.telefono } : undefined
        },
        back_urls: {
          success: \`\${process.env.FRONTEND_URL}/tienda/exito.html\`,
          failure: \`\${process.env.FRONTEND_URL}/tienda/error.html\`,
          pending: \`\${process.env.FRONTEND_URL}/tienda/pendiente.html\`
        },
        auto_return: 'approved',
        external_reference: req.user._id.toString(),
        notification_url: \`\${process.env.FRONTEND_URL}/api/webhooks/mercadopago\`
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
    console.error('Error creando preferencia:', error);
    res.status(500).json({ error: 'Error al crear la orden' });
  }
});

router.get('/mis-ordenes', protect, async (req, res) => {
  const orders = await Order.find({ usuario: req.user._id })
    .populate('productos.producto')
    .sort({ createdAt: -1 });
  res.json(orders);
});

module.exports = router;`,

  'src/routes/webhooks.js': `const express = require('express');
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
        \`\${process.env.FRONTEND_URL}/api/download/\${order._id}/\${prod.producto._id}?token=\${token}\`
      );
    }

    await sendOrderConfirmationEmail(user, order, downloadLinks);

    console.log(\`✅ Orden \${order._id} aprobada - Email enviado a \${user.email}\`);
    res.sendStatus(200);
  } catch (error) {
    console.error('Error webhook:', error);
    res.sendStatus(500);
  }
});

module.exports = router;`,

  'src/routes/download.js': `const express = require('express');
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

module.exports = router;`,

  'src/routes/marketing.js': `const express = require('express');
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

module.exports = router;`,

  'src/app.js': `const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', require('./routes/auth'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/webhooks', require('./routes/webhooks'));
app.use('/api/download', require('./routes/download'));
app.use('/api/marketing', require('./routes/marketing'));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

module.exports = app;`,

  'src/server.js': `require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 3000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(\`🚀 Servidor corriendo en puerto \${PORT}\`);
  });
});`,

  'seed.js': `require('dotenv').config();
const connectDB = require('./src/config/db');
const Product = require('./src/models/Product');

connectDB().then(async () => {
  await Product.create([
    { 
      nombre: 'Preset Collection 01', 
      slug: 'preset-collection-01', 
      tipo: 'preset', 
      precio: 18000, 
      archivo: 'preset-collection-01.zip',
      descripcion: 'Una colección de ajustes para construir una estética consistente en tus fotografías.'
    },
    { 
      nombre: 'Cinematic LUT Pack', 
      slug: 'cinematic-lut-01', 
      tipo: 'lut', 
      precio: 15000, 
      archivo: 'cinematic-luts.zip',
      descripcion: 'Perfiles de color para darle carácter a tus videos y acelerar tu edición.'
    },
    { 
      nombre: 'Guía de fotografía', 
      slug: 'guia-fotografia', 
      tipo: 'guia', 
      precio: 12000, 
      archivo: 'guia-fotografia.pdf',
      descripcion: 'Una guía práctica para organizar tu trabajo y tomar decisiones detrás de cámara.'
    }
  ]);
  console.log('✅ Productos cargados');
  process.exit();
});`,

  '.gitignore': `node_modules/
.env
downloads/*
!downloads/.gitkeep`
};

// Crear archivos
Object.entries(files).forEach(([filePath, content]) => {
  const dir = path.dirname(filePath);
  if (dir !== '.' && !fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(filePath, content);
  console.log(`📄 Creado: ${filePath}`);
});

console.log('\n✅ ¡Proyecto creado exitosamente!');
console.log('\nPróximos pasos:');
console.log('1. npm install');
console.log('2. Editar el archivo .env con tus claves reales');
console.log('3. npm run dev');