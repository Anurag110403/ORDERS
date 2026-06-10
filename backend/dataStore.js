const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

const productsFile = path.join(__dirname, 'data', 'products.json');

function ensureDataDir() {
  const dir = path.dirname(productsFile);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(productsFile)) fs.writeFileSync(productsFile, '[]', 'utf8');
}

function readFile() {
  ensureDataDir();
  const raw = fs.readFileSync(productsFile, 'utf8');
  try { return JSON.parse(raw || '[]'); } catch (e) { return []; }
}

function writeFile(data) {
  ensureDataDir();
  fs.writeFileSync(productsFile, JSON.stringify(data, null, 2), 'utf8');
}

function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2,8);
}

const ProductModel = (() => {
  try {
    return require('./models/Product');
  } catch (e) {
    return null;
  }
})();

async function useMongo() {
  return mongoose && mongoose.connection && mongoose.connection.readyState === 1 && ProductModel;
}

async function getAllProducts() {
  if (await useMongo()) {
    return ProductModel.find().sort({ createdAt: -1 }).lean();
  }
  return readFile().sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
}

async function createProduct(data) {
  if (await useMongo()) {
    const p = new ProductModel(data);
    return p.save();
  }
  const all = readFile();
  const now = new Date().toISOString();
  const prod = Object.assign({}, data, { _id: genId(), createdAt: now, updatedAt: now });
  all.push(prod);
  writeFile(all);
  return prod;
}

async function updateProduct(id, data) {
  if (await useMongo()) {
    return ProductModel.findByIdAndUpdate(id, data, { new: true });
  }
  const all = readFile();
  const idx = all.findIndex(p => String(p._id) === String(id));
  if (idx === -1) return null;
  all[idx] = Object.assign({}, all[idx], data, { updatedAt: new Date().toISOString() });
  writeFile(all);
  return all[idx];
}

async function countProducts() {
  if (await useMongo()) return ProductModel.countDocuments();
  return readFile().length;
}

module.exports = {
  getAllProducts,
  createProduct,
  updateProduct,
  countProducts,
  productsFile,
};
