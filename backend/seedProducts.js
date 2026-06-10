require('dotenv').config();
const store = require('./dataStore');

async function seed() {
  try {
    const count = await store.countProducts();
    if (count > 0) {
      console.log(`Products collection already has ${count} documents. Skipping seed.`);
      process.exit(0);
    }

    const sample = {
      name: 'Sample Product',
      category: 'General',
      description: 'This is a sample product inserted by seed script.',
      price: 199,
      stock: 10,
    };

    const saved = await store.createProduct(sample);
    console.log('Seeded product:', saved);
    process.exit(0);
  } catch (err) {
    console.error('Seeding error:', err && err.message ? err.message : err);
    process.exit(1);
  }
}

seed();
