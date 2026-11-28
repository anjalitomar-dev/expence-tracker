// Tiny JSON-file database (no cloud account needed).
// Data is saved to backend/data/db.json
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIR = path.join(__dirname, "..", "data");
const FILE = path.join(DIR, "db.json");

let db = { users: [], sessions: [], transactions: [], nextId: 1 };

export function loadDb() {
  fs.mkdirSync(DIR, { recursive: true });
  if (fs.existsSync(FILE)) {
    try {
      db = { ...db, ...JSON.parse(fs.readFileSync(FILE, "utf8")) };
    } catch (e) {
      console.error("Could not read db.json, starting fresh:", e.message);
    }
  }
}

export function saveDb() {
  const tmp = FILE + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, FILE);
}

export const getDb = () => db;
export const nextId = () => db.nextId++;
