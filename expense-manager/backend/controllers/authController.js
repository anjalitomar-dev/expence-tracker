import crypto from "node:crypto";
import { getDb, saveDb, nextId } from "../config/db.js";

const hashPassword = (password, salt = crypto.randomBytes(16).toString("hex")) => {
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
};

const verifyPassword = (password, stored) => {
  const [salt, hash] = stored.split(":");
  const test = crypto.scryptSync(password, salt, 64);
  const orig = Buffer.from(hash, "hex");
  return test.length === orig.length && crypto.timingSafeEqual(test, orig);
};

const startSession = (db, userId) => {
  const token = crypto.randomBytes(32).toString("hex");
  db.sessions.push({ token, userId, createdAt: new Date().toISOString() });
  return token;
};

export function signup(req, res) {
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = String(req.body?.password || "");
  if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ message: "Enter a valid email." });
  if (password.length < 6) return res.status(400).json({ message: "Password must be at least 6 characters." });
  const db = getDb();
  if (db.users.some((u) => u.email === email)) {
    return res.status(409).json({ message: "Email already exists. Please try another." });
  }
  const user = { id: nextId(), email, password: hashPassword(password), createdAt: new Date().toISOString() };
  db.users.push(user);
  const token = startSession(db, user.id);
  saveDb();
  res.status(201).json({ token, user: { id: user.id, email } });
}

export function login(req, res) {
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = String(req.body?.password || "");
  const db = getDb();
  const user = db.users.find((u) => u.email === email);
  if (!user) return res.status(401).json({ message: "No account found with this email." });
  if (!verifyPassword(password, user.password)) {
    return res.status(401).json({ message: "Password is incorrect. Please try again." });
  }
  const token = startSession(db, user.id);
  saveDb();
  res.json({ token, user: { id: user.id, email } });
}

export function logout(req, res) {
  const db = getDb();
  db.sessions = db.sessions.filter((s) => s.token !== req.token);
  saveDb();
  res.json({ message: "Logged out." });
}

export function me(req, res) {
  const user = getDb().users.find((u) => u.id === req.userId);
  res.json({ user: { id: user.id, email: user.email } });
}
