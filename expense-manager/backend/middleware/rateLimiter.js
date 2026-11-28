// Sliding-window rate limiter (in-memory replacement for Upstash Redis).
// 100 requests / 60 seconds per IP, like the report's configuration.
const WINDOW_MS = 60_000;
const MAX = 100;
const hits = new Map();

const rateLimiter = (req, res, next) => {
  const key = req.ip || "unknown";
  const now = Date.now();
  const list = (hits.get(key) || []).filter((t) => now - t < WINDOW_MS);
  if (list.length >= MAX) {
    return res.status(429).json({ message: "Too many requests, please try again later." });
  }
  list.push(now);
  hits.set(key, list);
  next();
};

setInterval(() => {
  const now = Date.now();
  for (const [k, v] of hits) {
    const f = v.filter((t) => now - t < WINDOW_MS);
    f.length ? hits.set(k, f) : hits.delete(k);
  }
}, WINDOW_MS).unref();

export default rateLimiter;
