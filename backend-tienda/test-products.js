require('dotenv').config();

(async () => {
  try {
    const res = await fetch('http://localhost:3000/api/products');
    const data = await res.json();
    console.log('Productos:', data);
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
})();