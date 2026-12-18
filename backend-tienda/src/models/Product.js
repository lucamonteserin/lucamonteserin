const mongoose = require('mongoose');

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

module.exports = mongoose.model('Product', productSchema);