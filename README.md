# ORDERS Project Documentation

## Overview
This repository contains a full-stack Orders application with:
- `backend/`: Express API and file-backed persistence fallback
- `frontend/`: React single-page app for customers, users, and admin controls

The backend can run without a live MongoDB instance by using JSON files stored under `backend/data/`.

---

## How to Run the Website

### 1. Start the backend

1. Open a terminal in `E:\orders\backend`
2. Install backend dependencies if needed:
   - `npm install`
3. Start the backend server:
   - `npm start`

By default, the backend runs on `http://localhost:5000`.

### 2. Start the frontend

1. Open a terminal in `E:\orders\frontend`
2. Install frontend dependencies if needed:
   - `npm install`
3. Start the React development server:
   - `npm start`

The frontend will run on `http://localhost:3000` and fetch API data from the backend.

### 3. Browse the app

- Customer / order page: `http://localhost:3000`
- Login page: `http://localhost:3000/login`
- Admin dashboard page: `http://localhost:3000/admin-dashboard`

### Default Admin Credentials
- Email: `admin@gmail.com`
- Password: `123456`

---

## Backend Architecture

### `backend/server.js`
- Sets up the Express app
- Loads API routes
- Tries to connect to `process.env.MONGO_URI` with Mongoose
- If MongoDB connection fails, it still starts the API server using the file-backed fallback

### `backend/dataStore.js`
- Central datastore abstraction used by backend routes
- Supports two modes:
  - MongoDB via Mongoose when connection succeeds
  - JSON files fallback otherwise
- JSON files live in `backend/data/`
- Handles products, users, admins, transactions, visitors, and order counters
- Functions include:
  - `getAllProducts`, `createProduct`, `updateProduct`
  - `generateOrderId`, `getAllTransactions`, `createTransaction`, `updateTransaction`, `clearTransactions`
  - `findUserByEmail`, `findUserById`, `createUser`, `updateUserById`, `deleteUserById`
  - `findAdminByEmail`, `createAdmin`
  - `incrementVisitor`, `getVisitorStats`

### `backend/routes/authRoutes.js`
- Provides authentication endpoints:
  - `POST /api/auth/admin/register`
  - `POST /api/auth/admin/login`
  - `POST /api/auth/user/register`
  - `POST /api/auth/user/login`
  - `POST /api/auth/user/logout`
  - `GET /api/auth/users`
  - `PUT /api/auth/users/:id/permissions`
  - `PUT /api/auth/users/:id/toggle`
  - `DELETE /api/auth/users/:id`
- Uses bcrypt password hashing and JWT token creation for authentication responses
- Uses `dataStore` to read/write users and admins

### `backend/routes/productRoutes.js`
- Provides product management endpoints:
  - `GET /api/products`
  - `POST /api/products`
  - `PUT /api/products/:id`
- The frontend reads products from `GET /api/products`

### `backend/routes/orderTransactionRoutes.js`
- Provides order transaction endpoints:
  - `GET /api/transactions`
  - `POST /api/transactions`
  - `PUT /api/transactions/:id`
  - `PUT /api/transactions/clear`
- On order creation, it generates a sequential order ID and stores a transaction record
- Sends SMS logs using `backend/smsService.js`

### `backend/routes/visitorRoutes.js`
- Provides visitor tracking endpoints:
  - `POST /api/visitors` to increment today’s visitor count
  - `GET /api/visitors` to read visitor statistics
- Used by the frontend to record page visits

### `backend/routes/paymentRoutes.js`
- Provides payment endpoints:
  - `POST /api/payments/create-order`
  - `POST /api/payments/verify`
- Uses `backend/paymentService.js`
- Payment integration is currently stubbed by default

### `backend/paymentService.js`
- Contains Razorpay integration placeholder code
- Uses `PAYMENT_ENABLED` environment variable
- If `PAYMENT_ENABLED=false` or undefined, it returns a mocked order and always verifies successfully
- To enable real payments, uncomment and configure Razorpay code and provide credentials in `.env`

### `backend/smsService.js`
- Contains SMS integration placeholder code
- Uses `SMS_ENABLED` environment variable
- By default it logs SMS messages to the backend console
- To enable real SMS, uncomment and configure a provider (Twilio, MSG91, Fast2SMS, etc.)

### `backend/models/*.js`
- Mongoose schema files for:
  - `Admin.js`
  - `User.js`
  - `Product.js`
  - `OrderTransaction.js`
  - `Visitor.js`
  - `OrderCounter.js`
- These are used only when MongoDB is connected successfully

---

## Backend Data Files

These files store persistent data when MongoDB is unavailable:
- `backend/data/products.json`
- `backend/data/users.json`
- `backend/data/admins.json`
- `backend/data/transactions.json`
- `backend/data/visitors.json`
- `backend/data/counters.json`

The app automatically creates them if they do not exist.

---

## Frontend Architecture

### `frontend/src/App.js`
- Main customer-facing page
- Loads products from `http://localhost:5000/api/products`
- Displays product list and details
- Supports cart operations, checkout, and order submission
- Tracks visitors by calling `POST /api/visitors`
- Exposes login link to `/login`

### `frontend/src/LoginPage.js`
- User/admin login page
- Tries admin login first, then user login
- Stores tokens and user info in `localStorage`
- Redirects to `/admin-dashboard` for admins or `/user-login` for user flows

### `frontend/src/UserPanel.js`
- User dashboard and order-management page
- Reads orders from `GET /api/transactions`
- Provides login/logout and user-specific controls
- Supports offline order entry and displays current orders
- Controls page sections based on permissions stored in localStorage

### `frontend/src/AdminPanel.js`
- Admin dashboard interface
- Displays summary cards and tables for orders, products, shipments, and reports
- Uses mocked UI data and order list from `GET /api/transactions`
- Requires login via `LoginPage` before showing admin controls

### `frontend/src/index.js`
- React app entry point
- Renders the main app and mounts components

### `frontend/src/App.css`, `UserPanel.css`, `AdminPanel.css`
- Provide styling for the customer page, user panel, and admin panel
- Ensure consistent layout, colors, cards, and buttons

---

## Recommended Operation Steps

### 1. Backend first
Run the backend before the frontend so React can fetch API data:
```bash
cd backend
npm install
npm start
```

### 2. Frontend second
In a separate terminal:
```bash
cd frontend
npm install
npm start
```

### 3. Test the main endpoints
- `http://localhost:5000/api/products`
- `http://localhost:5000/api/transactions`
- `http://localhost:5000/api/auth/user/login`
- `http://localhost:5000/api/visitors`

### 4. Use the UI
- Browse products at `http://localhost:3000`
- Add items to cart and go through checkout
- Login at `http://localhost:3000/login`
- Access admin dashboard at `http://localhost:3000/admin-dashboard`

---

## Notes and Caveats

- The backend is designed to work without MongoDB by default.
- If MongoDB is available and `MONGO_URI` is set, the app will prefer MongoDB.
- Payments are mocked unless `PAYMENT_ENABLED=true` and Razorpay configuration is enabled.
- SMS deliveries are mocked unless `SMS_ENABLED=true` and provider integration is configured.
- The `Order ID` generator uses a YYYYMM period token plus counter to create sequential order IDs.

---

## Optional `.env` Configuration
Create a `.env` file in `backend/` with values like:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/orders
PAYMENT_ENABLED=false
SMS_ENABLED=false
RAZORPAY_KEY_ID=your_key
RAZORPAY_KEY_SECRET=your_secret
TWILIO_SID=...
TWILIO_TOKEN=...
TWILIO_PHONE=...
MSG91_KEY=...
FAST2SMS_KEY=...
```

The project works without any `.env` file, using the file-based fallback.

---

## File Summary

### Root
- `README.md`: this documentation

### Backend
- `server.js`: starts the Express API and handles Mongo fallback
- `dataStore.js`: file-backed and Mongo-backed storage abstraction
- `routes/*.js`: API route definitions for auth, products, transactions, visitors, payments
- `paymentService.js`: payment order creation and verification stub
- `smsService.js`: SMS sending stub
- `models/*.js`: Mongoose schemas for optional Mongo use
- `data/*.json`: persistent JSON storage files
- `package.json`: backend npm configuration and scripts

### Frontend
- `src/App.js`: customer-facing product and checkout app
- `src/LoginPage.js`: login page for admin/user
- `src/UserPanel.js`: user panel and offline order entry
- `src/AdminPanel.js`: admin dashboard UI
- `src/index.js`: React entry point
- `public/`: static web manifest and HTML base
- `package.json`: frontend npm configuration and scripts

---

## Troubleshooting

- If products do not load, ensure backend is running and `http://localhost:5000/api/products` responds.
- If the frontend cannot access the backend, verify both servers and cross-origin support.
- If no JSON data exists, the backend will create empty `backend/data/*.json` files automatically.
- For issues with visitor tracking, confirm `POST /api/visitors` is reachable.

---

## Summary
This repository is built to run end-to-end with a usable fallback store, so it can work locally even without MongoDB or external payment/SMS integrations. The above commands and file descriptions explain how to operate the app and how each part contributes to the website flow.
