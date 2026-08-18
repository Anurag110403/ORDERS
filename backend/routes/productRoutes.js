const express = require('express');
const router = express.Router();
const store = require('../dataStore');

// Get all products
router.get('/', async (req, res) => {
  try {
    const products = await store.getAllProducts();
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add new product with validation
router.post('/', async (req, res) => {
  try {
    const { name, price, stock, category, description } = req.body;

    // Validate required fields
    if (!name || name.trim() === '') {
      return res.status(400).json({ message: 'Product name is required.' });
    }

    if (price === undefined || isNaN(price) || Number(price) < 0) {
      return res.status(400).json({ message: 'Valid positive price is required.' });
    }

    const productData = {
      name: name.trim(),
      price: Number(price),
      stock: stock !== undefined && !isNaN(stock) ? Math.max(0, Number(stock)) : 0,
      inStock: stock !== undefined ? Number(stock) > 0 : true,
      category: category ? category.trim() : 'General',
      description: description ? description.trim() : ''
    };

    const product = await store.createProduct(productData);
    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update product details or stock count
router.put('/:id', async (req, res) => {
  try {
    const { name, price, stock, category, description, inStock } = req.body;
    const updateFields = {};

    if (name !== undefined) updateFields.name = name.trim();
    if (price !== undefined) {
      if (isNaN(price) || Number(price) < 0) {
        return res.status(400).json({ message: 'Price must be a valid positive number.' });
      }
      updateFields.price = Number(price);
    }
    if (stock !== undefined) {
      if (isNaN(stock) || Number(stock) < 0) {
        return res.status(400).json({ message: 'Stock must be a valid positive number.' });
      }
      const numStock = Number(stock);
      updateFields.stock = numStock;
      updateFields.inStock = numStock > 0;
    } else if (inStock !== undefined) {
      updateFields.inStock = Boolean(inStock);
    }
    if (category !== undefined) updateFields.category = category.trim();
    if (description !== undefined) updateFields.description = description.trim();

    const product = await store.updateProduct(req.params.id, updateFields);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete product
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await store.deleteProduct(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;