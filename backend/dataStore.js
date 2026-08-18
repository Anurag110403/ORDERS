const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

const dataDir = path.join(__dirname, 'data');
const productsFile = path.join(dataDir, 'products.json');
const usersFile = path.join(dataDir, 'users.json');
const adminsFile = path.join(dataDir, 'admins.json');
const transactionsFile = path.join(dataDir, 'transactions.json');
const visitorsFile = path.join(dataDir, 'visitors.json');
const countersFile = path.join(dataDir, 'counters.json');

const models = {
  Product: require('./models/Product'),
  User: require('./models/User'),
  Admin: require('./models/Admin'),
  OrderTransaction: require('./models/OrderTransaction'),
  Visitor: require('./models/Visitor'),
  OrderCounter: require('./models/OrderCounter'),
};

function ensureDataDir() {
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
}

function ensureFile(file, fallback = '[]') {
  ensureDataDir();
  if (!fs.existsSync(file)) fs.writeFileSync(file, fallback, 'utf8');
}

function readJson(file) {
  ensureFile(file);
  const raw = fs.readFileSync(file, 'utf8');
  try { return JSON.parse(raw || '[]'); } catch { return []; }
}

function writeJson(file, data) {
  ensureFile(file);
  fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');
}

function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}

function isMongoReady() {
  return mongoose && mongoose.connection && mongoose.connection.readyState === 1;
}

function useMongo(modelName) {
  return isMongoReady() && models[modelName];
}

async function getAllProducts() {
  if (useMongo('Product')) {
    return models.Product.find().sort({ createdAt: -1 }).lean();
  }
  return readJson(productsFile).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

async function createProduct(data) {
  if (useMongo('Product')) {
    const p = new models.Product(data);
    return p.save();
  }
  const all = readJson(productsFile);
  const now = new Date().toISOString();
  const prod = { ...data, _id: genId(), createdAt: now, updatedAt: now };
  all.push(prod);
  writeJson(productsFile, all);
  return prod;
}

async function updateProduct(id, data) {
  if (useMongo('Product')) {
    return models.Product.findByIdAndUpdate(id, data, { new: true });
  }
  const all = readJson(productsFile);
  const idx = all.findIndex(p => String(p._id) === String(id));
  if (idx === -1) return null;
  all[idx] = { ...all[idx], ...data, updatedAt: new Date().toISOString() };
  writeJson(productsFile, all);
  return all[idx];
}

async function deleteProduct(id) {
  if (useMongo('Product')) {
    return models.Product.findByIdAndDelete(id);
  }
  const all = readJson(productsFile);
  const remaining = all.filter(p => String(p._id) !== String(id));
  writeJson(productsFile, remaining);
  return remaining.length !== all.length;
}

async function countProducts() {
  if (useMongo('Product')) return models.Product.countDocuments();
  return readJson(productsFile).length;
}

async function generateOrderId() {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const period = `${yy}${mm}`;
  const count = await incrementCounter(period);
  return `${period}${String(count).padStart(6, '0')}`;
}

async function incrementCounter(period) {
  if (useMongo('OrderCounter')) {
    const counter = await models.OrderCounter.findOneAndUpdate(
      { period },
      { $inc: { count: 1 } },
      { new: true, upsert: true }
    );
    return counter.count;
  }

  const all = readJson(countersFile);
  const idx = all.findIndex(item => item.period === period);
  if (idx === -1) {
    const nextCount = 1;
    all.push({ period, count: nextCount });
    writeJson(countersFile, all);
    return nextCount;
  }
  all[idx].count += 1;
  writeJson(countersFile, all);
  return all[idx].count;
}

async function getAllTransactions() {
  if (useMongo('OrderTransaction')) {
    return models.OrderTransaction.find({ isCleared: { $ne: true } }).sort({ createdAt: 1 }).lean();
  }
  return readJson(transactionsFile)
    .filter(item => item.isCleared !== true)
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
}

async function createTransaction(data) {
  if (useMongo('OrderTransaction')) {
    const tx = new models.OrderTransaction(data);
    return tx.save();
  }

  const all = readJson(transactionsFile);
  const now = new Date().toISOString();
  const tx = {
    ...data,
    _id: genId(),
    createdAt: now,
    updatedAt: now,
    isCleared: data.isCleared || false,
    status: data.status || 'Pending',
    mode: data.mode || 'Online',
  };
  all.push(tx);
  writeJson(transactionsFile, all);
  return tx;
}

async function updateTransaction(id, updates) {
  if (useMongo('OrderTransaction')) {
    return models.OrderTransaction.findByIdAndUpdate(id, updates, { new: true });
  }
  const all = readJson(transactionsFile);
  const idx = all.findIndex(item => String(item._id) === String(id));
  if (idx === -1) return null;
  all[idx] = { ...all[idx], ...updates, updatedAt: new Date().toISOString() };
  writeJson(transactionsFile, all);
  return all[idx];
}

async function clearTransactions() {
  if (useMongo('OrderTransaction')) {
    return models.OrderTransaction.updateMany({ isCleared: { $ne: true } }, { $set: { isCleared: true } });
  }
  const all = readJson(transactionsFile).map(item => ({ ...item, isCleared: true, updatedAt: new Date().toISOString() }));
  writeJson(transactionsFile, all);
  return all;
}

async function findUserByEmail(email) {
  if (useMongo('User')) {
    return models.User.findOne({ email: { $regex: new RegExp(`^${email}$`, 'i') } });
  }
  return readJson(usersFile).find(user => String(user.email).toLowerCase() === String(email).toLowerCase()) || null;
}

async function findUserById(id) {
  if (useMongo('User')) {
    return models.User.findById(id);
  }
  return readJson(usersFile).find(user => String(user._id) === String(id)) || null;
}

async function getAllUsers() {
  if (useMongo('User')) {
    return models.User.find().lean();
  }
  return readJson(usersFile);
}

async function findAdminByEmail(email) {
  if (useMongo('Admin')) {
    return models.Admin.findOne({ email: { $regex: new RegExp(`^${email}$`, 'i') } });
  }
  return readJson(adminsFile).find(admin => String(admin.email).toLowerCase() === String(email).toLowerCase()) || null;
}

async function createAdmin(data) {
  if (useMongo('Admin')) {
    const admin = new models.Admin(data);
    return admin.save();
  }
  const all = readJson(adminsFile);
  const now = new Date().toISOString();
  const admin = {
    ...data,
    _id: genId(),
    createdAt: now,
    updatedAt: now,
  };
  all.push(admin);
  writeJson(adminsFile, all);
  return admin;
}

async function createUser(data) {
  if (useMongo('User')) {
    const user = new models.User(data);
    return user.save();
  }

  const all = readJson(usersFile);
  const now = new Date().toISOString();
  const user = {
    ...data,
    _id: genId(),
    createdAt: now,
    updatedAt: now,
    isLoggedIn: data.isLoggedIn || false,
    isActive: data.isActive !== false,
    lastLogin: data.lastLogin || null,
  };
  all.push(user);
  writeJson(usersFile, all);
  return user;
}

async function updateUserById(id, updates) {
  if (useMongo('User')) {
    return models.User.findByIdAndUpdate(id, updates, { new: true });
  }
  const all = readJson(usersFile);
  const idx = all.findIndex(user => String(user._id) === String(id));
  if (idx === -1) return null;
  all[idx] = { ...all[idx], ...updates, updatedAt: new Date().toISOString() };
  writeJson(usersFile, all);
  return all[idx];
}

async function updateUserByEmail(email, updates) {
  if (useMongo('User')) {
    return models.User.findOneAndUpdate({ email: { $regex: new RegExp(`^${email}$`, 'i') } }, updates, { new: true });
  }
  const all = readJson(usersFile);
  const idx = all.findIndex(user => String(user.email).toLowerCase() === String(email).toLowerCase());
  if (idx === -1) return null;
  all[idx] = { ...all[idx], ...updates, updatedAt: new Date().toISOString() };
  writeJson(usersFile, all);
  return all[idx];
}

async function deleteUserById(id) {
  if (useMongo('User')) {
    return models.User.findByIdAndDelete(id);
  }
  const all = readJson(usersFile);
  const remaining = all.filter(user => String(user._id) !== String(id));
  writeJson(usersFile, remaining);
  return remaining.length !== all.length;
}

async function incrementVisitor() {
  const today = new Date().toISOString().split('T')[0];
  if (useMongo('Visitor')) {
    return models.Visitor.findOneAndUpdate(
      { date: today },
      { $inc: { count: 1 } },
      { upsert: true, new: true }
    );
  }
  const all = readJson(visitorsFile);
  const idx = all.findIndex(item => item.date === today);
  if (idx === -1) {
    all.push({ date: today, count: 1 });
  } else {
    all[idx].count += 1;
    all[idx].updatedAt = new Date().toISOString();
  }
  writeJson(visitorsFile, all);
  return all.find(item => item.date === today);
}

async function getVisitorStats() {
  const now = new Date();
  const today = now.toISOString().split('T')[0];
  if (useMongo('Visitor')) {
    const todayDoc = await models.Visitor.findOne({ date: today });
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - 6);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const weekDocs = await models.Visitor.find({ date: { $gte: weekStart.toISOString().split('T')[0] } });
    const monthDocs = await models.Visitor.find({ date: { $gte: monthStart.toISOString().split('T')[0] } });
    return {
      today: todayDoc ? todayDoc.count : 0,
      week: weekDocs.reduce((sum, d) => sum + d.count, 0),
      month: monthDocs.reduce((sum, d) => sum + d.count, 0),
    };
  }
  const all = readJson(visitorsFile);
  const todayCount = all.find(item => item.date === today)?.count || 0;
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - 6);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const weekCount = all
    .filter(item => new Date(item.date) >= weekStart)
    .reduce((sum, item) => sum + item.count, 0);
  const monthCount = all
    .filter(item => new Date(item.date) >= monthStart)
    .reduce((sum, item) => sum + item.count, 0);
  return { today: todayCount, week: weekCount, month: monthCount };
}

module.exports = {
  getAllProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  countProducts,
  generateOrderId,
  getAllTransactions,
  createTransaction,
  updateTransaction,
  clearTransactions,
  findUserByEmail,
  findUserById,
  getAllUsers,
  createUser,
  updateUserById,
  updateUserByEmail,
  deleteUserById,
  findAdminByEmail,
  createAdmin,
  incrementVisitor,
  getVisitorStats,
};