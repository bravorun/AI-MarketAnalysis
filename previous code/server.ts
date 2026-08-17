import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import Database from "better-sqlite3";
import fs from "fs";

const db = new Database("equityhut.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    password TEXT,
    name TEXT
  );

  CREATE TABLE IF NOT EXISTS portfolio (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    symbol TEXT,
    shares INTEGER,
    avg_price REAL,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS watchlist (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    symbol TEXT,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );
`);

// Seed default user and portfolio if empty
const userCount = db.prepare("SELECT COUNT(*) as count FROM users").get() as { count: number };
if (userCount.count === 0) {
  db.prepare("INSERT INTO users (id, email, password, name) VALUES (1, 'demo@equityhut.com', 'password', 'Guest Investor')").run();
  
  // Seed portfolio holdings
  db.prepare("INSERT INTO portfolio (user_id, symbol, shares, avg_price) VALUES (1, 'RELIANCE', 10, 2450.00)").run();
  db.prepare("INSERT INTO portfolio (user_id, symbol, shares, avg_price) VALUES (1, 'HDFCBANK', 15, 1520.50)").run();
  db.prepare("INSERT INTO portfolio (user_id, symbol, shares, avg_price) VALUES (1, 'TCS', 5, 3850.00)").run();
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Simple Auth Middleware (Mock for demo, but functional)
  // In a real app, use JWT or express-session
  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE email = ? AND password = ?").get(email, password);
    if (user) {
      res.json({ success: true, user: { id: user.id, email: user.email, name: user.name } });
    } else {
      res.status(401).json({ success: false, message: "Invalid credentials" });
    }
  });

  app.post("/api/auth/signup", (req, res) => {
    const { email, password, name } = req.body;
    try {
      const info = db.prepare("INSERT INTO users (email, password, name) VALUES (?, ?, ?)").run(email, password, name);
      res.json({ success: true, user: { id: info.lastInsertRowid, email, name } });
    } catch (e) {
      res.status(400).json({ success: false, message: "Email already exists" });
    }
  });

  // Portfolio API
  app.get("/api/portfolio/:userId", (req, res) => {
    const holdings = db.prepare("SELECT * FROM portfolio WHERE user_id = ?").all(req.params.userId);
    res.json(holdings);
  });

  app.post("/api/portfolio/add", (req, res) => {
    const { userId, symbol, shares, avgPrice } = req.body;
    db.prepare("INSERT INTO portfolio (user_id, symbol, shares, avg_price) VALUES (?, ?, ?, ?)").run(userId, symbol, shares, avgPrice);
    res.json({ success: true });
  });

  // Mock Market Data (In real app, fetch from an API)
  app.get("/api/market/recommendations", (req, res) => {
    const recommendations = [
      { symbol: "RELIANCE", name: "Reliance Industries", price: 2950.45, change: 1.2, rating: "Strong Buy", horizon: "5+ Years" },
      { symbol: "HDFCBANK", name: "HDFC Bank", price: 1645.20, change: -0.5, rating: "Buy", horizon: "3-5 Years" },
      { symbol: "TCS", name: "Tata Consultancy Services", price: 4120.10, change: 0.8, rating: "Hold", horizon: "Long Term" },
      { symbol: "INFY", name: "Infosys", price: 1580.30, change: 2.1, rating: "Strong Buy", horizon: "5+ Years" },
      { symbol: "ICICIBANK", name: "ICICI Bank", price: 1120.50, change: 0.4, rating: "Buy", horizon: "3+ Years" },
    ];
    res.json(recommendations);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(process.cwd(), "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(process.cwd(), "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
