Submission README
=================

Overview
--------
This repo is prepared to run without a local MongoDB server by using a file-backed fallback for products. That means the app will work immediately — no admin/Mongo installation required.

Quick steps to run locally (recommended, fast)
--------------------------------------------
1. Open a terminal and start the backend:

```powershell
cd E:\orders\backend
npm install
node server.js
```

2. (Optional) Seed the sample product (the backend uses a file store at `backend/data/products.json`):

```powershell
cd E:\orders\backend
node seedProducts.js
```

3. Verify the API (should return the seeded product):

```powershell
curl.exe http://127.0.0.1:5000/api/products
```

4. Start the frontend (development):

```powershell
cd E:\orders\frontend
npm install
npm start
# open http://localhost:3000
```

Production build (optional)
---------------------------
To build the frontend for production:

```powershell
cd E:\orders\frontend
npm install
npm run build
# serve the build folder (e.g., `npx serve -s build` or any static host)
```

About MongoDB
------------
- The project includes a persistent file fallback so you can run and submit immediately.
- If you prefer a real MongoDB server, install MongoDB and set `MONGO_URI` in `backend/.env` to `mongodb://127.0.0.1:27017/ordersdb`.
- Installing/starting the MongoDB Windows service requires Administrator privileges; if you want, run these commands in an elevated PowerShell (see below).

Optional: install MongoDB service (Admin required)
-------------------------------------------------

```powershell
# Run as Administrator
New-Item -ItemType Directory -Path 'C:\data\db' -Force
New-Item -ItemType Directory -Path 'C:\data\log' -Force
$cfg = 'C:\Program Files\MongoDB\Server\8.3\mongod.cfg'
@"
systemLog:
  destination: file
  path: C:\data\log\mongod.log
  logAppend: true
storage:
  dbPath: C:\data\db
net:
  bindIp: 127.0.0.1
  port: 27017
"@ | Set-Content -Path $cfg -Encoding UTF8 -Force
& 'C:\Program Files\MongoDB\Server\8.3\bin\mongod.exe' --config "$cfg" --install
net start MongoDB
```

If you hit "Access denied" on `net start MongoDB`, run the previous commands in an Administrator PowerShell.

If you want, I can:
- Build the frontend now and verify the static build (this may take a few minutes), or
- Attempt further MongoDB service/start retries (may still fail without elevation).

Tell me which of those you want me to do next.