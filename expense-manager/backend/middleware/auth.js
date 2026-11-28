import { getDb } from "../config/db.js";

export default function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: "Not logged in." });
  const db = getDb();
  const session = db.sessions.find((s) => s.token === token);
  if (!session) return res.status(401).json({ message: "Session expired. Please log in again." });
  req.userId = session.userId;
  req.token = token;
  next();
}
