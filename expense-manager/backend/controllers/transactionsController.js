import { getDb, saveDb, nextId } from "../config/db.js";

export const CATEGORIES = {
  expense: ["Food", "Travel", "Bills", "Shopping", "Health", "Entertainment", "Education", "Other"],
  income: ["Salary", "Freelance", "Gift", "Investment", "Other"],
};
export const ACCOUNTS = ["Cash", "UPI", "Bank", "Card"];

export function list(req, res) {
  const { type, category, from, to } = req.query;
  let rows = getDb().transactions.filter((t) => t.userId === req.userId);
  if (type) rows = rows.filter((t) => t.type === type);
  if (category) rows = rows.filter((t) => t.category === category);
  if (from) rows = rows.filter((t) => t.date >= from);
  if (to) rows = rows.filter((t) => t.date <= to);
  rows.sort((a, b) => (a.date === b.date ? b.id - a.id : a.date < b.date ? 1 : -1));
  res.json(rows);
}

export function create(req, res) {
  const { type, category, account, note } = req.body || {};
  const amount = Number(req.body?.amount);
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  const date = req.body?.date || `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  if (!["income", "expense"].includes(type)) return res.status(400).json({ message: "Type must be income or expense." });
  if (!Number.isFinite(amount) || amount <= 0) return res.status(400).json({ message: "Amount must be a positive number." });
  if (!category) return res.status(400).json({ message: "Please choose a category." });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return res.status(400).json({ message: "Invalid date." });
  const t = {
    id: nextId(),
    userId: req.userId,
    type,
    amount: Math.round(amount * 100) / 100,
    category: String(category).slice(0, 40),
    account: String(account || "Cash").slice(0, 20),
    note: String(note || "").slice(0, 200),
    date,
    createdAt: new Date().toISOString(),
  };
  getDb().transactions.push(t);
  saveDb();
  res.status(201).json(t);
}

export function remove(req, res) {
  const id = Number(req.params.id);
  const db = getDb();
  const idx = db.transactions.findIndex((t) => t.id === id && t.userId === req.userId);
  if (idx === -1) return res.status(404).json({ message: "Transaction not found." });
  db.transactions.splice(idx, 1);
  saveDb();
  res.json({ message: "Transaction deleted." });
}

export function summary(req, res) {
  const rows = getDb().transactions.filter((t) => t.userId === req.userId);
  let income = 0, expense = 0;
  const byCategory = {};
  const byMonth = {};
  for (const t of rows) {
    const m = t.date.slice(0, 7);
    byMonth[m] ||= { income: 0, expense: 0 };
    byMonth[m][t.type] += t.amount;
    if (t.type === "income") income += t.amount;
    else {
      expense += t.amount;
      byCategory[t.category] = (byCategory[t.category] || 0) + t.amount;
    }
  }
  const r = (n) => Math.round(n * 100) / 100;
  res.json({
    balance: r(income - expense),
    income: r(income),
    expense: r(expense),
    byCategory: Object.fromEntries(Object.entries(byCategory).map(([k, v]) => [k, r(v)])),
    byMonth,
  });
}

export function meta(_req, res) {
  res.json({ categories: CATEGORIES, accounts: ACCOUNTS });
}
