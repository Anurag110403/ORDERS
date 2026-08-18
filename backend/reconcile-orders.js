/**
 * reconcile-orders.js
 *
 * Checks whether orders/order IDs that exist in the file-based fallback
 * (backend/data/transactions.json) also exist in MongoDB, and flags any
 * duplicate order IDs or gaps.
 *
 * USAGE (run from your `backend` folder, where node_modules and .env live):
 *   node reconcile-orders.js
 *
 * It does NOT modify any data. It only reads and reports.
 */

const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
require('dotenv').config();

const OrderTransaction = require('./models/OrderTransaction');
const OrderCounter = require('./models/OrderCounter');

const transactionsFile = path.join(__dirname, 'data', 'transactions.json');
const countersFile = path.join(__dirname, 'data', 'counters.json');

function readJsonSafe(file) {
  if (!fs.existsSync(file)) return [];
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8') || '[]');
  } catch (e) {
    console.error(`Failed to parse ${file}:`, e.message);
    return [];
  }
}

async function main() {
  console.log('--- Order Reconciliation Report ---\n');

  // 1. Load file-based data
  const fileOrders = readJsonSafe(transactionsFile);
  const fileCounters = readJsonSafe(countersFile);

  console.log(`File-based orders found: ${fileOrders.length}`);
  console.log(`File-based counters: ${JSON.stringify(fileCounters)}\n`);

  // 2. Connect to MongoDB
  if (!process.env.MONGO_URI) {
    console.error('MONGO_URI not set in .env — cannot check MongoDB. Exiting.');
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000 });
    console.log('Connected to MongoDB.\n');

    // 3. Pull Mongo-side orders and counters
    const mongoOrders = await OrderTransaction.find().lean();
    const mongoCounters = await OrderCounter.find().lean();

    console.log(`MongoDB orders found: ${mongoOrders.length}`);
    console.log(`MongoDB counters: ${JSON.stringify(mongoCounters.map(c => ({ period: c.period, count: c.count })))}\n`);

    // 4. Build lookup of Mongo orderIds
    const mongoOrderIds = new Set(mongoOrders.map(o => o.orderId || o.transactionId));

    // 5. Check each file order against Mongo
    console.log('--- Checking file-based orders against MongoDB ---');
    let collisions = 0;
    let missingFromMongo = 0;

    for (const fo of fileOrders) {
      const id = fo.orderId || fo.transactionId;
      if (mongoOrderIds.has(id)) {
        collisions++;
        console.log(`⚠️  COLLISION: orderId ${id} exists in BOTH file and MongoDB.`);
        console.log(`    File record customer: ${fo.name}, phone: ${fo.phone}, createdAt: ${fo.createdAt}`);
        const mongoMatch = mongoOrders.find(o => (o.orderId || o.transactionId) === id);
        console.log(`    Mongo record customer: ${mongoMatch.name}, phone: ${mongoMatch.phone}, createdAt: ${mongoMatch.createdAt}`);
      } else {
        missingFromMongo++;
        console.log(`ℹ️  orderId ${id} exists ONLY in the file fallback (not in MongoDB). Customer: ${fo.name}, phone: ${fo.phone}`);
      }
    }

    // 6. Cross-check counters per period
    console.log('\n--- Counter comparison by period ---');
    const periods = new Set([
      ...fileCounters.map(c => c.period),
      ...mongoCounters.map(c => c.period),
    ]);
    for (const period of periods) {
      const fileCount = fileCounters.find(c => c.period === period)?.count ?? 0;
      const mongoCount = mongoCounters.find(c => c.period === period)?.count ?? 0;
      const flag = fileCount !== mongoCount ? '⚠️  MISMATCH' : '✅ match';
      console.log(`Period ${period}: file=${fileCount}, mongo=${mongoCount}  ${flag}`);
    }

    console.log('\n--- Summary ---');
    console.log(`Total file orders: ${fileOrders.length}`);
    console.log(`Collisions (same orderId in both stores): ${collisions}`);
    console.log(`File-only orders (missing from MongoDB): ${missingFromMongo}`);

    if (collisions > 0) {
      console.log('\n🚨 ACTION NEEDED: You have duplicate order IDs referring to different customers.');
      console.log('   Do not rely on orderId alone to look up these orders until resolved.');
    }
    if (missingFromMongo > 0) {
      console.log('\n🚨 ACTION NEEDED: The orders above are NOT visible in your live admin panel (which reads from MongoDB).');
      console.log('   Consider manually inserting them into MongoDB, adjusting orderId if it collides with a future Mongo-generated ID.');
    }
  } catch (err) {
    console.error('Could not run reconciliation:', err.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
  }
}

main();