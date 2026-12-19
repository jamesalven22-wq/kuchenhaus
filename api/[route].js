// Küchenhaus API — Vercel serverless function, deployed as /api/[route].js
// Routes: /api/health, /api/login, /api/products, /api/orders
// Env: KV_REST_API_URL + KV_REST_API_TOKEN (or UPSTASH_REDIS_REST_URL/TOKEN), ADMIN_PASSWORD
const crypto = require("crypto");

const DB_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const DB_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const PASS = process.env.ADMIN_PASSWORD || "";

const STATUSES = ["nouvelle", "confirmée", "expédiée", "livrée", "annulée"];
const DEFAULT_PRODUCTS = [
  { id: "tajine", name: "Tajine en terre cuite", desc: "Le vrai tajine traditionnel, idéal pour vos plats du vendredi. (Le dessin ne lui rend pas justice.)", price: 189, stock: 25, active: true, art: "tajine" },
  { id: "pan", name: "Poêle antiadhésive 28 cm", desc: "Les œufs glissent tout seuls. Revêtement résistant, manche qui ne chauffe pas.", price: 249, stock: 40, active: true, art: "pan" },
  { id: "knife", name: "Couteau de chef + planche", desc: "Lame en inox bien aiguisée et planche en bois massif. Coupe tout, sauf vos doigts.", price: 329, stock: 15, active: true, art: "knife" },
  { id: "teapot", name: "Théière marocaine", desc: "Théière en inox pour un atay bien mousseux. Elle sourit, comme vos invités.", price: 219, stock: 30, active: true, art: "teapot" }
];

class HttpError extends Error { constructor(code, msg) { super(msg); this.code = code; } }

async function db(...cmd) {
  if (!DB_URL || !DB_TOKEN) throw new HttpError(503, "Base de données non configurée");
  const r = await fetch(DB_URL, {
    method: "POST",
    headers: { Authorization: "Bearer " + DB_TOKEN, "Content-Type": "application/json" },
    body: JSON.stringify(cmd)
  });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}

// ---- auth: signed, expiring token derived from ADMIN_PASSWORD ----
const sign = s => crypto.createHmac("sha256", "kh:" + PASS).update(s).digest("base64url");
function makeToken() { const exp = String(Date.now() + 1000 * 60 * 60 * 12); return exp + "." + sign(exp); }
function isAdmin(req) {
  if (!PASS) return false;
  const t = (req.headers.authorization || "").replace(/^Bearer /, "");
  const [exp, sig] = t.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const a = Buffer.from(sig), b = Buffer.from(sign(exp));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
function requireAdmin(req) { if (!isAdmin(req)) throw new HttpError(401, "Non autorisé"); }

const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");

async function getProducts() {
  const raw = await db("GET", "products");
  if (!raw) { await db("SET", "products", JSON.stringify(DEFAULT_PRODUCTS)); return DEFAULT_PRODUCTS; }
  return JSON.parse(raw);
}

function cleanProduct(p, i) {
  const id = str(p.id, 40).toLowerCase().replace(/[^a-z0-9-]/g, "-") || "p" + Date.now().toString(36) + i;
  const price = Math.round(Number(p.price) * 100) / 100;
  if (!str(p.name, 80)) throw new HttpError(400, "Chaque produit doit avoir un nom");
  if (!(price >= 0)) throw new HttpError(400, "Prix invalide pour " + p.name);
  return { id, name: str(p.name, 80), desc: str(p.desc, 400), price, stock: Math.max(0, parseInt(p.stock, 10) || 0), active: p.active !== false, art: str(p.art, 500) || "tajine" };
}

async function getOrders() {
  const flat = (await db("HGETALL", "orders")) || [];
  const out = [];
  for (let i = 1; i < flat.length; i += 2) { try { out.push(JSON.parse(flat[i])); } catch (e) {} }
  return out.sort((a, b) => b.createdAt - a.createdAt);
}

async function handler(req, res) {
  const route = String(req.query.route || "");
  const m = req.method;
  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});

  if (route === "health") return { db: !!(DB_URL && DB_TOKEN), password: !!PASS };

  if (route === "login" && m === "POST") {
    if (!PASS) throw new HttpError(503, "ADMIN_PASSWORD n'est pas configuré dans Vercel");
    const ip = String(req.headers["x-forwarded-for"] || "x").split(",")[0].trim();
    const key = "rl:" + ip;
    const tries = await db("INCR", key);
    if (tries === 1) await db("EXPIRE", key, 900);
    if (tries > 10) throw new HttpError(429, "Trop d'essais, réessayez dans 15 minutes");
    const a = Buffer.from(sign(String(body.password || ""))), b = Buffer.from(sign(PASS));
    if (!crypto.timingSafeEqual(a, b)) throw new HttpError(401, "Mot de passe incorrect");
    await db("DEL", key);
    return { token: makeToken() };
  }

  if (route === "products") {
    if (m === "GET") {
      const all = await getProducts();
      return isAdmin(req) ? all : all.filter(p => p.active);
    }
    if (m === "PUT") {
      requireAdmin(req);
      if (!Array.isArray(body.products) || body.products.length > 200) throw new HttpError(400, "Liste invalide");
      const list = body.products.map(cleanProduct);
      const ids = new Set(list.map(p => p.id));
      if (ids.size !== list.length) throw new HttpError(400, "Deux produits ont le même identifiant");
      await db("SET", "products", JSON.stringify(list));
      return list;
    }
  }

  if (route === "orders") {
    if (m === "POST") {
      const name = str(body.name, 80), phone = str(body.phone, 30).replace(/[^\d+ ]/g, ""), city = str(body.city, 60), address = str(body.address, 200);
      if (!name || phone.replace(/\D/g, "").length < 8 || !city || !address) throw new HttpError(400, "Merci de remplir nom, téléphone, ville et adresse");
      if (!Array.isArray(body.items) || !body.items.length || body.items.length > 50) throw new HttpError(400, "Panier vide");
      const products = await getProducts();
      const items = body.items.map(it => {
        const p = products.find(x => x.id === it.id && x.active);
        const qty = Math.min(99, Math.max(1, parseInt(it.qty, 10) || 1));
        if (!p) throw new HttpError(400, "Produit indisponible");
        return { id: p.id, name: p.name, price: p.price, qty };
      });
      const total = items.reduce((s, i) => s + i.price * i.qty, 0);
      const id = "KH-" + Date.now().toString(36).toUpperCase().slice(-5) + crypto.randomBytes(2).toString("hex").toUpperCase();
      const order = { id, name, phone, city, address, note: str(body.note, 300), items, total, status: "nouvelle", createdAt: Date.now() };
      await db("HSET", "orders", id, JSON.stringify(order));
      // decrement stock
      for (const it of items) { const p = products.find(x => x.id === it.id); p.stock = Math.max(0, (p.stock || 0) - it.qty); }
      await db("SET", "products", JSON.stringify(products));
      return { id, total };
    }
    requireAdmin(req);
    if (m === "GET") return getOrders();
    if (m === "PATCH") {
      const raw = await db("HGET", "orders", str(body.id, 40));
      if (!raw) throw new HttpError(404, "Commande introuvable");
      const o = JSON.parse(raw);
      if (body.status !== undefined) { if (!STATUSES.includes(body.status)) throw new HttpError(400, "Statut invalide"); o.status = body.status; }
      if (body.adminNote !== undefined) o.adminNote = str(body.adminNote, 500);
      o.updatedAt = Date.now();
      await db("HSET", "orders", o.id, JSON.stringify(o));
      return o;
    }
    if (m === "DELETE") { await db("HDEL", "orders", str(String(req.query.id || ""), 40)); return { ok: true }; }
  }

  throw new HttpError(404, "Route inconnue");
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  try {
    res.status(200).json(await handler(req, res));
  } catch (e) {
    res.status(e.code && e.code >= 400 && e.code < 600 ? e.code : 500).json({ error: e.code ? e.message : "Erreur serveur" });
  }
};
