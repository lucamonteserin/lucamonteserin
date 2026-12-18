require('dotenv').config();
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
});