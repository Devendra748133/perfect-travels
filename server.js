// ================================================================
// PERFECT TRAVELS - MAIN SERVER
// Public pages + protected admin dashboard + SQLite database.
// Read README.md before running this project.
// ================================================================
require("dotenv").config();

const express = require("express");
const session = require("express-session");
const SQLiteStore = require("connect-sqlite3")(session);
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const bcrypt = require("bcryptjs");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const XLSX = require("xlsx");
const db = require("./db");

const app = express();
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === "production";

if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
  console.warn("WARNING: Set a long SESSION_SECRET in .env before using this site.");
}

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(helmet({
  // Images may come from the site's own uploads and trusted remote image hosts.
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
      imgSrc: ["'self'", "data:", "https:", "blob:"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      connectSrc: ["'self'"],
      objectSrc: ["'none'"],
      upgradeInsecureRequests: isProduction ? [] : null
    }
  }
}));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.use(session({
  store: new SQLiteStore({ db: "sessions.db", dir: path.join(__dirname, "data") }),
  secret: process.env.SESSION_SECRET || "development-only-change-this-secret-please",
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: "lax",
    secure: isProduction,
    maxAge: 1000 * 60 * 60 * 8
  }
}));

// A simple session-based CSRF token protects all form submissions.
app.use((req, res, next) => {
  if (!req.session.csrfToken) req.session.csrfToken = crypto.randomBytes(32).toString("hex");
  res.locals.csrfToken = req.session.csrfToken;
  res.locals.admin = req.session.admin || null;
  res.locals.flash = req.session.flash || null;
  delete req.session.flash;

  if (["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) {
    const token = req.body && req.body._csrf;
    if (!token || token !== req.session.csrfToken) {
      return res.status(403).send("Invalid form token. Go back, refresh the page and try again.");
    }
  }
  next();
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: "Too many login attempts. Please wait 15 minutes and try again."
});

// Uploads are stored locally. Only image files are accepted, with a 5 MB limit.
const uploadDir = path.join(__dirname, "public", "uploads");
fs.mkdirSync(uploadDir, { recursive: true });
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${crypto.randomBytes(5).toString("hex")}${ext}`);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    cb(allowed.includes(file.mimetype) ? null : new Error("Only JPG, PNG, WEBP and GIF images are allowed."), allowed.includes(file.mimetype));
  }
});

function requireAdmin(req, res, next) {
  if (!req.session.admin) return res.redirect("/login");
  next();
}
function flash(req, message, kind = "success") {
  req.session.flash = { message, kind };
}
function getSetting(key, fallback = "") {
  const row = db.prepare("SELECT value FROM settings WHERE key = ?").get(key);
  return row ? row.value : fallback;
}
function saveSetting(key, value) {
  db.prepare("INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").run(key, String(value ?? ""));
}
function siteSettings() {
  return {
    business_name: getSetting("business_name", "Perfect Travels"),
    operator: getSetting("operator", "Murari Lal Sahu"),
    phone: getSetting("phone", "9340368247"),
    whatsapp: getSetting("whatsapp", "919340368247"),
    email: getSetting("email", "perfectravels23@gmail.com"),
    address: getSetting("address", "Dhamtari, Chhattisgarh, India"),
    instagram: getSetting("instagram", "https://www.instagram.com/perfectravels23"),
    hero_title: getSetting("hero_title", "Your journey, thoughtfully planned."),
    hero_text: getSetting("hero_text", "Discover meaningful journeys, comfortable travel and memories to cherish."),
    about_text: getSetting("about_text", "Perfect Travels organises pilgrimage and group journeys from Dhamtari.")
  };
}
function slugify(value) {
  return String(value || "").toLowerCase().trim()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || `tour-${Date.now()}`;
}
function safeText(value, max = 5000) {
  return String(value || "").trim().slice(0, max);
}
function packageFromBody(body, imagePath) {
  const title = safeText(body.title, 150);
  return {
    title,
    slug: slugify(body.slug || title),
    short_description: safeText(body.short_description, 500),
    description: safeText(body.description, 10000),
    duration: safeText(body.duration, 100),
    price: Math.max(0, Number(body.price) || 0),
    image: imagePath || safeText(body.existing_image, 1000),
    itinerary: safeText(body.itinerary, 10000),
    inclusions: safeText(body.inclusions, 5000),
    exclusions: safeText(body.exclusions, 5000),
    booking_notes: safeText(body.booking_notes, 5000),
    pdf_url: safeText(body.pdf_url, 1000),
    featured: body.featured ? 1 : 0,
    active: body.active ? 1 : 0
  };
}

// ---------------------------- PUBLIC PAGES ----------------------------
app.get("/", (req, res) => {
  const packages = db.prepare("SELECT * FROM packages WHERE active=1 ORDER BY featured DESC, id DESC LIMIT 6").all();
  const reviews = db.prepare("SELECT * FROM reviews WHERE approved=1 ORDER BY id DESC LIMIT 6").all();
  const gallery = db.prepare("SELECT * FROM gallery ORDER BY id DESC LIMIT 6").all();
  res.render("home", { settings: siteSettings(), packages, reviews, gallery });
});

app.get("/packages", (req, res) => {
  const packages = db.prepare("SELECT * FROM packages WHERE active=1 ORDER BY featured DESC, id DESC").all();
  res.render("packages", { settings: siteSettings(), packages });
});

app.get("/package/:slug", (req, res) => {
  const pkg = db.prepare("SELECT * FROM packages WHERE slug=? AND active=1").get(req.params.slug);
  if (!pkg) return res.status(404).render("404", { settings: siteSettings() });
  const reviews = db.prepare("SELECT * FROM reviews WHERE approved=1 ORDER BY id DESC LIMIT 8").all();
  res.render("package-detail", { settings: siteSettings(), pkg, reviews });
});

app.get("/gallery", (req, res) => {
  const gallery = db.prepare("SELECT * FROM gallery ORDER BY id DESC").all();
  res.render("gallery", { settings: siteSettings(), gallery });
});

app.get("/login", (req, res) => {
  if (req.session.admin) return res.redirect("/admin");
  res.render("login", { settings: siteSettings() });
});

app.post("/login", loginLimiter, async (req, res) => {
  const username = safeText(req.body.username, 100);
  const password = String(req.body.password || "");
  const user = db.prepare("SELECT * FROM admins WHERE username=?").get(username);

  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    flash(req, "Incorrect username or password.", "error");
    return res.redirect("/login");
  }

  // Regenerate the session after login to reduce session-fixation risk.
  req.session.regenerate(err => {
    if (err) return res.status(500).send("Could not start your session.");
    req.session.admin = { id: user.id, username: user.username };
    req.session.csrfToken = crypto.randomBytes(32).toString("hex");
    res.redirect("/admin");
  });
});

app.post("/logout", requireAdmin, (req, res) => {
  req.session.destroy(() => res.redirect("/login"));
});

// Public enquiry form: customer details are stored in SQLite for admin follow-up.
app.post("/enquiry", (req, res) => {
  const name = safeText(req.body.customer_name, 120);
  const mobile = safeText(req.body.mobile, 30);
  const destination = safeText(req.body.destination, 180);
  if (!name || !mobile || !destination) {
    flash(req, "Please enter your name, mobile number and destination.", "error");
    return res.redirect("/packages");
  }

  db.prepare(`
    INSERT INTO enquiries(customer_name,mobile,email,destination,travel_date,travellers,message)
    VALUES(?,?,?,?,?,?,?)
  `).run(
    name, mobile, safeText(req.body.email, 150), destination,
    safeText(req.body.travel_date, 30),
    Math.max(1, Math.min(100, Number(req.body.travellers) || 1)),
    safeText(req.body.message, 2000)
  );
  flash(req, "Thank you! Your enquiry has been received. Perfect Travels will contact you.");
  res.redirect("/packages");
});

// Public review submission is held for admin approval before appearing on the site.
app.post("/review", (req, res) => {
  const name = safeText(req.body.customer_name, 120);
  const review = safeText(req.body.review_text, 1500);
  const rating = Math.max(1, Math.min(5, Number(req.body.rating) || 5));
  if (name && review) {
    db.prepare("INSERT INTO reviews(customer_name,rating,review_text,approved) VALUES(?,?,?,0)")
      .run(name, rating, review);
  }
  flash(req, "Thank you for sharing your feedback. It will appear after review.");
  res.redirect(req.get("referer") || "/");
});

// ---------------------------- ADMIN DASHBOARD ----------------------------
app.get("/admin", requireAdmin, (req, res) => {
  const stats = {
    packages: db.prepare("SELECT COUNT(*) AS n FROM packages").get().n,
    enquiries: db.prepare("SELECT COUNT(*) AS n FROM enquiries").get().n,
    newEnquiries: db.prepare("SELECT COUNT(*) AS n FROM enquiries WHERE status='New'").get().n,
    reviews: db.prepare("SELECT COUNT(*) AS n FROM reviews WHERE approved=0").get().n
  };
  const latest = db.prepare("SELECT * FROM enquiries ORDER BY id DESC LIMIT 8").all();
  res.render("admin/dashboard", { settings: siteSettings(), stats, latest });
});

// Packages: list, add, edit, save and delete.
app.get("/admin/packages", requireAdmin, (req, res) => {
  const packages = db.prepare("SELECT * FROM packages ORDER BY id DESC").all();
  res.render("admin/packages", { settings: siteSettings(), packages });
});
app.get("/admin/packages/new", requireAdmin, (_req, res) => {
  res.render("admin/package-form", { settings: siteSettings(), pkg: null });
});
app.get("/admin/packages/:id/edit", requireAdmin, (req, res) => {
  const pkg = db.prepare("SELECT * FROM packages WHERE id=?").get(req.params.id);
  if (!pkg) return res.redirect("/admin/packages");
  res.render("admin/package-form", { settings: siteSettings(), pkg });
});
app.post("/admin/packages/save", requireAdmin, upload.single("image"), (req, res) => {
  const imagePath = req.file ? `/uploads/${req.file.filename}` : null;
  const item = packageFromBody(req.body, imagePath);
  if (!item.title) {
    flash(req, "Package title is required.", "error");
    return res.redirect("/admin/packages");
  }
  try {
    if (req.body.id) {
      db.prepare(`UPDATE packages SET title=@title,slug=@slug,short_description=@short_description,
        description=@description,duration=@duration,price=@price,image=@image,itinerary=@itinerary,
        inclusions=@inclusions,exclusions=@exclusions,booking_notes=@booking_notes,pdf_url=@pdf_url,
        featured=@featured,active=@active WHERE id=@id`).run({ ...item, id: Number(req.body.id) });
      flash(req, "Package updated.");
    } else {
      db.prepare(`INSERT INTO packages(title,slug,short_description,description,duration,price,image,
        itinerary,inclusions,exclusions,booking_notes,pdf_url,featured,active)
        VALUES(@title,@slug,@short_description,@description,@duration,@price,@image,@itinerary,
        @inclusions,@exclusions,@booking_notes,@pdf_url,@featured,@active)`).run(item);
      flash(req, "New package added.");
    }
  } catch (error) {
    flash(req, error.code === "SQLITE_CONSTRAINT_UNIQUE" ? "That package URL already exists. Change the slug." : "Could not save the package.", "error");
  }
  res.redirect("/admin/packages");
});
app.post("/admin/packages/:id/delete", requireAdmin, (req, res) => {
  db.prepare("DELETE FROM packages WHERE id=?").run(req.params.id);
  flash(req, "Package deleted.");
  res.redirect("/admin/packages");
});

// Gallery management.
app.get("/admin/gallery", requireAdmin, (req, res) => {
  const gallery = db.prepare("SELECT * FROM gallery ORDER BY id DESC").all();
  res.render("admin/gallery", { settings: siteSettings(), gallery });
});
app.post("/admin/gallery/add", requireAdmin, upload.single("image"), (req, res) => {
  if (!req.file) {
    flash(req, "Choose an image to upload.", "error");
    return res.redirect("/admin/gallery");
  }
  db.prepare("INSERT INTO gallery(title,image) VALUES(?,?)")
    .run(safeText(req.body.title, 150), `/uploads/${req.file.filename}`);
  flash(req, "Gallery image added.");
  res.redirect("/admin/gallery");
});
app.post("/admin/gallery/:id/delete", requireAdmin, (req, res) => {
  const row = db.prepare("SELECT image FROM gallery WHERE id=?").get(req.params.id);
  if (row && row.image.startsWith("/uploads/")) {
    const file = path.join(__dirname, "public", row.image);
    if (fs.existsSync(file) && path.resolve(file).startsWith(path.resolve(uploadDir))) fs.unlinkSync(file);
  }
  db.prepare("DELETE FROM gallery WHERE id=?").run(req.params.id);
  flash(req, "Gallery image deleted.");
  res.redirect("/admin/gallery");
});

// Reviews: approve or remove customer feedback.
app.get("/admin/reviews", requireAdmin, (req, res) => {
  const reviews = db.prepare("SELECT * FROM reviews ORDER BY id DESC").all();
  res.render("admin/reviews", { settings: siteSettings(), reviews });
});
app.post("/admin/reviews/:id/approve", requireAdmin, (req, res) => {
  db.prepare("UPDATE reviews SET approved=1 WHERE id=?").run(req.params.id);
  flash(req, "Review approved and published.");
  res.redirect("/admin/reviews");
});
app.post("/admin/reviews/:id/hide", requireAdmin, (req, res) => {
  db.prepare("UPDATE reviews SET approved=0 WHERE id=?").run(req.params.id);
  flash(req, "Review hidden.");
  res.redirect("/admin/reviews");
});
app.post("/admin/reviews/:id/delete", requireAdmin, (req, res) => {
  db.prepare("DELETE FROM reviews WHERE id=?").run(req.params.id);
  flash(req, "Review deleted.");
  res.redirect("/admin/reviews");
});

// Customer enquiries and their status.
app.get("/admin/enquiries", requireAdmin, (req, res) => {
  const enquiries = db.prepare("SELECT * FROM enquiries ORDER BY id DESC").all();
  res.render("admin/enquiries", { settings: siteSettings(), enquiries });
});
app.post("/admin/enquiries/:id/status", requireAdmin, (req, res) => {
  const allowed = ["New", "Contacted", "Booked", "Closed"];
  const status = allowed.includes(req.body.status) ? req.body.status : "New";
  db.prepare("UPDATE enquiries SET status=? WHERE id=?").run(status, req.params.id);
  flash(req, "Enquiry status updated.");
  res.redirect("/admin/enquiries");
});
app.post("/admin/enquiries/:id/delete", requireAdmin, (req, res) => {
  db.prepare("DELETE FROM enquiries WHERE id=?").run(req.params.id);
  flash(req, "Enquiry deleted.");
  res.redirect("/admin/enquiries");
});

// Export all enquiry data to CSV or Excel (.xlsx).
app.get("/admin/export/:format", requireAdmin, (req, res) => {
  const rows = db.prepare(`SELECT id,customer_name,mobile,email,destination,travel_date,travellers,message,status,created_at
    FROM enquiries ORDER BY id DESC`).all();
  const headers = ["ID","Customer name","Mobile","Email","Destination","Travel date","Travellers","Message","Status","Created at"];
  const data = [headers, ...rows.map(r => [r.id,r.customer_name,r.mobile,r.email,r.destination,r.travel_date,r.travellers,r.message,r.status,r.created_at])];

  if (req.params.format === "csv") {
    // UTF-8 BOM helps Excel display Hindi and other Unicode text correctly.
    const csv = "\uFEFF" + data.map(row => row.map(value => {
      let s = String(value ?? "");
      // Prefix spreadsheet formula starters so exported customer text is not executed as a formula.
      if (/^[=+@\\-\\t\\r]/.test(s)) s = "'" + s;
      return `"${s.replace(/"/g, '""')}"`;
    }).join(",")).join("\r\n");
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="perfect-travels-enquiries.csv"');
    return res.send(csv);
  }

  if (req.params.format === "xlsx") {
    const sheet = XLSX.utils.aoa_to_sheet(data);
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, sheet, "Customer Enquiries");
    const buffer = XLSX.write(book, { type: "buffer", bookType: "xlsx" });
    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.setHeader("Content-Disposition", 'attachment; filename="perfect-travels-enquiries.xlsx"');
    return res.send(buffer);
  }
  res.status(404).send("Export format not supported.");
});

// Business text and contact details are editable from the dashboard.
app.get("/admin/settings", requireAdmin, (_req, res) => {
  res.render("admin/settings", { settings: siteSettings() });
});
app.post("/admin/settings", requireAdmin, (req, res) => {
  for (const key of ["business_name","operator","phone","whatsapp","email","address","instagram","hero_title","hero_text","about_text"]) {
    saveSetting(key, safeText(req.body[key], 2000));
  }
  flash(req, "Website settings saved.");
  res.redirect("/admin/settings");
});

// Admin can change their password while logged in.
app.get("/admin/password", requireAdmin, (_req, res) => {
  res.render("admin/password", { settings: siteSettings() });
});
app.post("/admin/password", requireAdmin, (req, res) => {
  const current = String(req.body.current_password || "");
  const next = String(req.body.new_password || "");
  const row = db.prepare("SELECT password_hash FROM admins WHERE id=?").get(req.session.admin.id);
  if (!row || !bcrypt.compareSync(current, row.password_hash)) {
    flash(req, "Current password is incorrect.", "error");
    return res.redirect("/admin/password");
  }
  if (next.length < 12) {
    flash(req, "New password must contain at least 12 characters.", "error");
    return res.redirect("/admin/password");
  }
  db.prepare("UPDATE admins SET password_hash=? WHERE id=?").run(bcrypt.hashSync(next, 12), req.session.admin.id);
  flash(req, "Password changed. Please log in again.");
  req.session.destroy(() => res.redirect("/login"));
});

app.use((req, res) => res.status(404).render("404", { settings: siteSettings() }));

// Friendly upload errors instead of a raw stack trace.
app.use((err, req, res, _next) => {
  console.error(err.message);
  if (err instanceof multer.MulterError || err.message.includes("Only JPG")) {
    flash(req, err.message, "error");
    return res.redirect(req.get("referer") || "/admin");
  }
  res.status(500).send("Something went wrong. Please check the server terminal.");
});

app.listen(PORT, () => {
  console.log(`Perfect Travels is running at http://localhost:${PORT}`);
});
