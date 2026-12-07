/* Portfolio : lecture publique (GET), enregistrement par la propriétaire (POST).
   Variables d'environnement (Vercel → Settings → Environments → Production) :
   - KV_REST_API_URL / KV_REST_API_TOKEN  base Upstash (ajoutée par l'intégration)
   - EDITOR_TOKENS  jetons autorisés à modifier, séparés par des virgules       */
const DB_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const DB_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const MAX = 3_500_000;

async function redis(...cmd) {
  if (!DB_URL || !DB_TOKEN) throw new Error("db-missing");
  const r = await fetch(DB_URL, { method: "POST", headers: { Authorization: `Bearer ${DB_TOKEN}`, "Content-Type": "application/json" }, body: JSON.stringify(cmd) });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}
const editors = () => (process.env.EDITOR_TOKENS || "").split(",").map((s) => s.trim()).filter(Boolean);
const body = (req) => (req.body && typeof req.body === "object" ? req.body : (() => { try { return JSON.parse(req.body || "{}"); } catch { return {}; } })());

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const tok = String(req.headers["x-cal-token"] || "");
  const canEdit = !!tok && editors().includes(tok);
  try {
    if (req.method === "GET") {
      const flat = (await redis("HGETALL", "portfolio")) || [];
      const h = {};
      for (let i = 0; i < flat.length; i += 2) { try { h[flat[i]] = JSON.parse(flat[i + 1]); } catch {} }
      return res.status(200).json({ data: h.data || null, t: h.t || 0, canEdit });
    }
    if (req.method === "POST") {
      if (!canEdit) return res.status(401).json({ error: "unauthorized" });
      const { data } = body(req);
      if (!data || typeof data !== "object") return res.status(400).json({ error: "bad-data" });
      const s = JSON.stringify(data);
      if (s.length > MAX) return res.status(413).json({ error: "too-big" });
      const t = Date.now();
      await redis("HSET", "portfolio", "data", s, "t", JSON.stringify(t));
      return res.status(200).json({ ok: true, t });
    }
    res.status(405).end();
  } catch (e) {
    res.status(503).json({ error: e.message });
  }
}
