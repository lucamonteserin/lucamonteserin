const mongoose = require('mongoose');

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

module.exports = mongoose.model('Order', orderSchema);