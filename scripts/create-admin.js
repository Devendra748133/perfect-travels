// Run once after creating .env: npm run create-admin
// This script creates or updates the administrator account using the .env values.
require("dotenv").config();
const bcrypt = require("bcryptjs");
const db = require("../db");

const username = (process.env.ADMIN_USERNAME || "").trim();
const password = process.env.ADMIN_PASSWORD || "";

if (!username || password.length < 12) {
  console.error("Set ADMIN_USERNAME and an ADMIN_PASSWORD of at least 12 characters in .env.");
  process.exit(1);
}

const hash = bcrypt.hashSync(password, 12);
db.prepare(`
  INSERT INTO admins (username, password_hash) VALUES (?, ?)
  ON CONFLICT(username) DO UPDATE SET password_hash = excluded.password_hash
`).run(username, hash);

console.log(`Admin account "${username}" is ready. Keep the password private.`);
db.close();
