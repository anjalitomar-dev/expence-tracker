# Expense Manager

Track income and expenses: sign up / log in, add and delete transactions,
see your balance, spending by category, and a filterable history.

## Run it (2 minutes)

1. Install Node.js 18 or newer: https://nodejs.org
2. Open a terminal in this folder and run:

```
npm install
npm start
```

3. Open http://localhost:5001 in your browser (works on a phone too if it is on
   the same Wi-Fi: use http://<your-computer-ip>:5001).

To use another port: `PORT=3000 npm start` (Windows PowerShell: `$env:PORT=3000; npm start`).

## What is inside

```
backend/
  index.js                 Express server (also serves the web app)
  config/db.js             JSON-file database (backend/data/db.json)
  middleware/auth.js       Bearer-token session check
  middleware/rateLimiter.js  100 requests / 60 s per IP
  controllers/             auth + transactions logic
  routes/                  /api/auth/*  and  /api/transactions/*
public/index.html          The whole front-end (login, dashboard, add, history, chart)
```

### API
- POST /api/auth/signup, POST /api/auth/login, POST /api/auth/logout, GET /api/auth/me
- GET /api/transactions (filters: type, category, from, to)
- GET /api/transactions/summary
- POST /api/transactions
- DELETE /api/transactions/:id

## Differences from the report
The report describes React Native + Expo, Clerk, Neon PostgreSQL and Upstash Redis.
Those need personal cloud accounts and keys, so this version runs fully locally:
- Front-end: web app (responsive, works on mobile browsers) instead of Expo
- Auth: email + password with hashed passwords (scrypt) instead of Clerk email codes
- Database: local JSON file instead of Neon
- Rate limiting: in-memory instead of Upstash Redis
