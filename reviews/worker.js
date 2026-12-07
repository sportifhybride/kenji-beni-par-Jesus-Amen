/* INNÉ — website worker.
   Serves the static site and a small reviews API backed by Cloudflare D1 (binding: DB).

   Public
     GET  /api/reviews                     published reviews + stats
     POST /api/reviews                     submit a review with a one-time client code (stays pending)
   Admin (header "Authorization: Bearer <password>")
     GET  /api/admin/reviews?status=...    pending | published | rejected | all
     POST /api/admin/reviews/:id           { action: publish | reject | delete | reply, reply }
     GET  /api/admin/codes                 list client codes
     POST /api/admin/codes                 { label, count } create codes
     POST /api/admin/codes/delete          { code } remove an unused code
     POST /api/admin/password              { password } change the admin password   */

import { vapidKeys, runReminders, localNow, REMINDERS, sendPush } from "./push.js";
import { studioRoute, wipeWorkouts } from "./studio.js";

const OFFERS = ["guide", "program", "private"];
const LANGS = ["en", "es", "fr", "sv", "de", "it"];
const MAX_FAILS = 8, FAIL_WINDOW = 15 * 60; // seconds

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(request);
    try {
      return await route(request, env, url);
    } catch (e) {
      return json({ error: "server" }, 500);
    }
  },
  async scheduled(event, env, ctx) {
    ctx.waitUntil(runReminders(env));
  },
};

async function route(request, env, url) {
  const p = url.pathname.replace(/\/+$/, "");
  const m = request.method;
  if (p === "/api/reviews" && m === "GET") return listPublished(env, url);
  if (p === "/api/reviews" && m === "POST") return submit(request, env);
  if (p === "/api/app/activate" && m === "POST") return appActivate(request, env);
  if (p === "/api/app/status" && m === "GET") return appStatus(request, env);
  if (p === "/api/app/sync" && m === "POST") return appSync(request, env);
  if (p === "/api/app/push-key" && m === "GET") return json({ key: (await vapidKeys(env)).pub });
  if (p === "/api/app/push" && m === "POST") return appPush(request, env);
  if (p === "/api/app/ask" && m === "POST") return appAsk(request, env);
  if (p === "/api/app/photo" && m === "POST") return appPhoto(request, env);
  if (p === "/api/app/coach" && m === "POST") return appCoach(request, env);
  if (p === "/api/app/transcribe" && m === "POST") return appTranscribe(request, env);
  if (p === "/api/app/health" && m === "POST") return appHealthIn(request, env);
  if (p === "/api/app/health" && m === "GET") return appHealthOut(request, env);
  const bk = p.match(/^\/api\/app\/book\/(men|women)$/);
  if (bk && m === "GET") return appBook(request, env, bk[1]);
  if (p === "/api/app/photo/delete" && m === "POST") return appPhotoDelete(request, env);
  const sctx = { client: appClientByToken, notify: sendPush, admin: false };
  if (p.startsWith("/api/ex-img/") || p === "/api/app/program" || p === "/api/app/intake" || p.startsWith("/api/app/workout")) {
    const r = await studioRoute(request, env, url, p, m, sctx);
    if (r) return r;
  }
  if (p.startsWith("/api/admin/")) {
    const auth = await checkAdmin(request, env);
    if (auth) return auth;
    if (p.startsWith("/api/admin/studio/") || /^\/api\/admin\/app\/\d+\/(studio|dossier)$/.test(p)) {
      sctx.admin = true;
      const r = await studioRoute(request, env, url, p, m, sctx);
      if (r) return r;
    }
    if (p === "/api/admin/login" && m === "POST") return json({ ok: true });
    if (p === "/api/admin/reviews" && m === "GET") return adminList(env, url);
    const rm = p.match(/^\/api\/admin\/reviews\/(\d+)$/);
    if (rm && m === "POST") return adminAction(request, env, Number(rm[1]));
    if (p === "/api/admin/codes" && m === "GET") return listCodes(env);
    if (p === "/api/admin/codes" && m === "POST") return createCodes(request, env);
    if (p === "/api/admin/codes/delete" && m === "POST") return deleteCode(request, env);
    if (p === "/api/admin/password" && m === "POST") return changePassword(request, env);
    if (p === "/api/admin/guides" && m === "GET") return guideStatus(env);
    if (p === "/api/admin/app" && m === "GET") return appList(env);
    if (p === "/api/admin/app" && m === "POST") return appCreate(request, env);
    const am = p.match(/^\/api\/admin\/app\/(\d+)$/);
    if (am && m === "GET") return appDetail(env, Number(am[1]));
    if (am && m === "POST") return appAction(request, env, Number(am[1]));
    const pm = p.match(/^\/api\/admin\/app\/(\d+)\/photo\/([mv]_[a-z0-9]{4,24})$/);
    if (pm && m === "GET") return adminPhoto(env, Number(pm[1]), pm[2]);
    const abk = p.match(/^\/api\/admin\/book\/(men|women)$/);
    if (abk && m === "PUT") return bookUpload(request, env, abk[1]);
    if (p === "/api/admin/book" && m === "GET") return bookStatus(env);
    const gm = p.match(/^\/api\/admin\/guides\/(women|men)$/);
    if (gm && m === "PUT") return guideUpload(request, env, gm[1]);
    if (gm && m === "GET") return guideDownload(env, gm[1]);
  }
  return json({ error: "not_found" }, 404);
}

/* ---------- helpers ---------- */
function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" },
  });
}
async function body(request, max) {
  if (request.method === "PUT") return null;
  const len = Number(request.headers.get("content-length") || 0);
  if (len > (max || 20000)) return null;
  try { return await request.json(); } catch (e) { return null; }
}
const now = () => new Date().toISOString();
const clean = (s, max) => String(s == null ? "" : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, max);
const normCode = (s) => String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
function fmtCode(raw) { return "INNE-" + raw.slice(0, 4) + "-" + raw.slice(4, 8); }

/* ---------- public ---------- */
async function listPublished(env, url) {
  const sort = url.searchParams.get("sort");
  const offer = url.searchParams.get("offer");
  const order = sort === "best" ? "rating DESC, published_at DESC" : sort === "oldest" ? "published_at ASC" : "published_at DESC";
  const where = ["status = 'published'"], args = [];
  if (OFFERS.includes(offer)) { where.push("offer = ?"); args.push(offer); }
  const rows = await env.DB.prepare(
    `SELECT id, name, offer, rating, body, lang, reply, reply_at, published_at FROM reviews WHERE ${where.join(" AND ")} ORDER BY ${order} LIMIT 200`
  ).bind(...args).all();
  const st = await env.DB.prepare("SELECT COUNT(*) AS n, AVG(rating) AS avg FROM reviews WHERE status = 'published'").first();
  return json({ reviews: rows.results || [], count: st.n || 0, average: st.avg ? Math.round(st.avg * 10) / 10 : null });
}

async function submit(request, env) {
  const b = await body(request);
  if (!b) return json({ error: "invalid" }, 400);
  if (b.website) return json({ ok: true }); // honeypot: silently ignore bots
  const code = normCode(b.code).replace(/^INNE/, "");
  const name = clean(b.name, 40);
  const offer = String(b.offer || "");
  const rating = Number(b.rating);
  const text = clean(b.body, 2000);
  const lang = LANGS.includes(b.lang) ? b.lang : "en";
  if (code.length !== 8) return json({ error: "code" }, 400);
  if (name.length < 2 || !OFFERS.includes(offer) || !(rating >= 1 && rating <= 5) || text.length < 30) return json({ error: "invalid" }, 400);
  if (!b.consent) return json({ error: "consent" }, 400);
  const fc = fmtCode(code);
  const row = await env.DB.prepare("SELECT code, used_at FROM codes WHERE code = ?").bind(fc).first();
  if (!row) return json({ error: "code" }, 400);
  if (row.used_at) return json({ error: "code_used" }, 400);
  // claim the code atomically, then store the review
  const claim = await env.DB.prepare("UPDATE codes SET used_at = ? WHERE code = ? AND used_at IS NULL").bind(now(), fc).run();
  if (!claim.meta || claim.meta.changes !== 1) return json({ error: "code_used" }, 400);
  const ins = await env.DB.prepare(
    "INSERT INTO reviews (name, offer, rating, body, lang, status, code, created_at) VALUES (?, ?, ?, ?, ?, 'pending', ?, ?)"
  ).bind(name, offer, Math.round(rating), text, lang, fc, now()).run();
  await env.DB.prepare("UPDATE codes SET review_id = ? WHERE code = ?").bind(ins.meta.last_row_id, fc).run();
  return json({ ok: true });
}

/* ---------- admin auth ---------- */
async function checkAdmin(request, env) {
  const ip = request.headers.get("cf-connecting-ip") || "unknown";
  const t = Math.floor(Date.now() / 1000);
  const a = await env.DB.prepare("SELECT count, first_at FROM attempts WHERE ip = ?").bind(ip).first();
  if (a && a.count >= MAX_FAILS && t - a.first_at < FAIL_WINDOW) return json({ error: "locked" }, 429);
  const h = request.headers.get("authorization") || "";
  const pw = h.startsWith("Bearer ") ? h.slice(7) : "";
  const stored = await env.DB.prepare("SELECT value FROM settings WHERE key = 'admin_hash'").first();
  if (pw && stored && (await verify(pw, stored.value))) {
    if (a) await env.DB.prepare("DELETE FROM attempts WHERE ip = ?").bind(ip).run();
    return null;
  }
  if (!a || t - a.first_at >= FAIL_WINDOW) await env.DB.prepare("INSERT OR REPLACE INTO attempts (ip, count, first_at) VALUES (?, 1, ?)").bind(ip, t).run();
  else await env.DB.prepare("UPDATE attempts SET count = count + 1 WHERE ip = ?").bind(ip).run();
  return json({ error: "auth" }, 401);
}
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
async function derive(pw, salt, iter) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, ["deriveBits"]);
  return crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: iter }, key, 256);
}
async function verify(pw, stored) {
  const [kind, iter, salt, hash] = stored.split("$");
  if (kind !== "pbkdf2") return false;
  const got = new Uint8Array(await derive(pw, unb64(salt), Number(iter)));
  const want = unb64(hash);
  if (got.length !== want.length) return false;
  let diff = 0;
  for (let i = 0; i < got.length; i++) diff |= got[i] ^ want[i];
  return diff === 0;
}
async function changePassword(request, env) {
  const b = await body(request);
  const pw = b && String(b.password || "");
  if (!pw || pw.length < 10) return json({ error: "weak" }, 400);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await derive(pw, salt, 100000);
  await env.DB.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('admin_hash', ?)").bind(`pbkdf2$100000$${b64(salt)}$${b64(hash)}`).run();
  return json({ ok: true });
}

/* ---------- admin: reviews ---------- */
async function adminList(env, url) {
  const s = url.searchParams.get("status");
  const where = ["pending", "published", "rejected"].includes(s) ? "WHERE status = ?" : "";
  const stmt = env.DB.prepare(`SELECT * FROM reviews ${where} ORDER BY created_at DESC LIMIT 500`);
  const rows = await (where ? stmt.bind(s) : stmt).all();
  const counts = await env.DB.prepare("SELECT status, COUNT(*) AS n FROM reviews GROUP BY status").all();
  const c = {}; (counts.results || []).forEach((r) => (c[r.status] = r.n));
  return json({ reviews: rows.results || [], counts: c });
}
async function adminAction(request, env, id) {
  const b = await body(request);
  if (!b) return json({ error: "invalid" }, 400);
  const r = await env.DB.prepare("SELECT id FROM reviews WHERE id = ?").bind(id).first();
  if (!r) return json({ error: "not_found" }, 404);
  if (b.action === "publish") await env.DB.prepare("UPDATE reviews SET status = 'published', published_at = COALESCE(published_at, ?) WHERE id = ?").bind(now(), id).run();
  else if (b.action === "reject") await env.DB.prepare("UPDATE reviews SET status = 'rejected' WHERE id = ?").bind(id).run();
  else if (b.action === "delete") await env.DB.prepare("DELETE FROM reviews WHERE id = ?").bind(id).run();
  else if (b.action === "reply") {
    const reply = clean(b.reply, 2000);
    await env.DB.prepare("UPDATE reviews SET reply = ?, reply_at = ? WHERE id = ?").bind(reply || null, reply ? now() : null, id).run();
  } else return json({ error: "invalid" }, 400);
  return json({ ok: true });
}

/* ---------- admin: client codes ---------- */
async function listCodes(env) {
  const rows = await env.DB.prepare("SELECT code, label, created_at, used_at, review_id FROM codes ORDER BY created_at DESC LIMIT 500").all();
  return json({ codes: rows.results || [] });
}
async function createCodes(request, env) {
  const b = (await body(request)) || {};
  const n = Math.max(1, Math.min(20, Number(b.count) || 1));
  const label = clean(b.label, 80);
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I to avoid confusion
  const made = [];
  for (let k = 0; k < n; k++) {
    const bytes = crypto.getRandomValues(new Uint8Array(8));
    const raw = Array.from(bytes, (x) => alphabet[x % alphabet.length]).join("");
    const code = fmtCode(raw);
    await env.DB.prepare("INSERT OR IGNORE INTO codes (code, label, created_at) VALUES (?, ?, ?)").bind(code, label || null, now()).run();
    made.push(code);
  }
  return json({ codes: made });
}
async function deleteCode(request, env) {
  const b = (await body(request)) || {};
  await env.DB.prepare("DELETE FROM codes WHERE code = ? AND used_at IS NULL").bind(String(b.code || "")).run();
  return json({ ok: true });
}

/* ---------- admin: guide PDFs (private R2 bucket, binding GUIDES) ---------- */
const GUIDE_KEY = { women: "guide-women.pdf", men: "guide-men.pdf" };
async function guideStatus(env) {
  if (!env.GUIDES) return json({ error: "no_storage" }, 500);
  const out = {};
  for (const v of ["women", "men"]) {
    const o = await env.GUIDES.head(GUIDE_KEY[v]);
    out[v] = o ? { size: o.size, uploaded: o.uploaded, name: (o.customMetadata || {}).name || "" } : null;
  }
  return json(out);
}
async function guideUpload(request, env, v) {
  if (!env.GUIDES) return json({ error: "no_storage" }, 500);
  const len = Number(request.headers.get("content-length") || 0);
  if (!len || len > 60 * 1024 * 1024) return json({ error: "size" }, 400);
  const buf = await request.arrayBuffer();
  const head = new Uint8Array(buf, 0, 5);
  if (String.fromCharCode(...head) !== "%PDF-") return json({ error: "not_pdf" }, 400);
  const name = clean(decodeURIComponent(request.headers.get("x-file-name") || ""), 120);
  await env.GUIDES.put(GUIDE_KEY[v], buf, { httpMetadata: { contentType: "application/pdf" }, customMetadata: { name } });
  return json({ ok: true, size: buf.byteLength });
}
async function guideDownload(env, v) {
  if (!env.GUIDES) return json({ error: "no_storage" }, 500);
  const o = await env.GUIDES.get(GUIDE_KEY[v]);
  if (!o) return json({ error: "not_found" }, 404);
  return new Response(o.body, { headers: { "content-type": "application/pdf", "cache-control": "no-store", "content-disposition": 'attachment; filename="INNE-guide-' + v + '.pdf"' } });
}

/* ---------- INNÉ app: access codes and progress shared with consent ---------- */
const APP_ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function rand(n) { return Array.from(crypto.getRandomValues(new Uint8Array(n)), (x) => APP_ALPHA[x % APP_ALPHA.length]).join(""); }
function appCodeNorm(s) { const r = String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/^APP/, ""); return r.length === 8 ? "APP-" + r.slice(0, 4) + "-" + r.slice(4) : ""; }
async function appClientByToken(request, env) {
  const tok = request.headers.get("x-app-token") || "";
  if (tok.length < 20) return null;
  return env.DB.prepare("SELECT * FROM app_clients WHERE token = ?").bind(tok).first();
}
async function appActivate(request, env) {
  const b = await body(request);
  const code = appCodeNorm(b && b.code);
  if (!code) return json({ error: "code" }, 400);
  const c = await env.DB.prepare("SELECT * FROM app_clients WHERE code = ?").bind(code).first();
  if (!c) return json({ error: "code" }, 400);
  if (c.revoked) return json({ error: "revoked" }, 403);
  let token = c.token;
  if (!token) {
    token = rand(32);
    await env.DB.prepare("UPDATE app_clients SET token = ?, activated_at = ? WHERE id = ?").bind(token, now(), c.id).run();
  }
  let data = null;
  if (c.share && c.data) { try { data = JSON.parse(c.data); } catch (e) {} }
  return json({ ok: true, token, code, label: c.label || "", share: !!c.share, data });
}
async function appStatus(request, env) {
  const c = await appClientByToken(request, env);
  if (!c) return json({ error: "auth" }, 401);
  await env.DB.prepare("UPDATE app_clients SET seen_at = ? WHERE id = ?").bind(now(), c.id).run();
  return json({ ok: true, revoked: !!c.revoked, share: !!c.share });
}
async function appSync(request, env) {
  const c = await appClientByToken(request, env);
  if (!c) return json({ error: "auth" }, 401);
  if (c.revoked) return json({ error: "revoked" }, 403);
  const b = await body(request, 2 * 1024 * 1024);
  if (!b) return json({ error: "invalid" }, 400);
  const name = clean(b.name, 40), edition = b.edition === "women" || b.edition === "men" ? b.edition : null;
  if (b.share && b.data) {
    const data = JSON.stringify(b.data);
    if (data.length > 2 * 1024 * 1024) return json({ error: "size" }, 400);
    await env.DB.prepare("UPDATE app_clients SET share = 1, consent_at = COALESCE(?, consent_at, ?), name = ?, edition = ?, data = ?, synced_at = ?, seen_at = ? WHERE id = ?")
      .bind(clean(b.consentAt, 40) || null, now(), name, edition, data, now(), now(), c.id).run();
  } else {
    // consent withdrawn (or never given): nothing is kept on Kenji's side, photos included
    if (c.share) { await wipePhotos(env, c.id); await wipeWorkouts(env, c.id); }
    await env.DB.prepare("UPDATE app_clients SET share = 0, consent_at = NULL, data = NULL, synced_at = NULL, name = ?, edition = ?, seen_at = ? WHERE id = ?").bind(name, edition, now(), c.id).run();
  }
  return json({ ok: true });
}
async function appList(env) {
  const rows = await env.DB.prepare("SELECT id, code, label, created_at, activated_at, revoked, share, consent_at, name, edition, synced_at, seen_at, length(data) AS size FROM app_clients ORDER BY created_at DESC LIMIT 500").all();
  return json({ clients: rows.results || [] });
}
async function appCreate(request, env) {
  const b = (await body(request)) || {};
  const label = clean(b.label, 80);
  let code;
  for (let i = 0; i < 5; i++) {
    code = "APP-" + rand(4) + "-" + rand(4);
    const r = await env.DB.prepare("INSERT OR IGNORE INTO app_clients (code, label, created_at) VALUES (?, ?, ?)").bind(code, label || null, now()).run();
    if (r.meta && r.meta.changes === 1) return json({ ok: true, code });
  }
  return json({ error: "server" }, 500);
}
async function appDetail(env, id) {
  const c = await env.DB.prepare("SELECT * FROM app_clients WHERE id = ?").bind(id).first();
  if (!c) return json({ error: "not_found" }, 404);
  let data = null;
  if (c.share && c.data) { try { data = JSON.parse(c.data); } catch (e) {} }
  delete c.token; delete c.data;
  return json({ client: c, data });
}
async function appAction(request, env, id) {
  const b = (await body(request)) || {};
  if (b.action === "revoke" || b.action === "delete") { await wipePhotos(env, id); await wipeWorkouts(env, id); }
  if (b.action === "revoke") await env.DB.prepare("UPDATE app_clients SET revoked = 1, data = NULL, share = 0 WHERE id = ?").bind(id).run();
  else if (b.action === "restore") await env.DB.prepare("UPDATE app_clients SET revoked = 0 WHERE id = ?").bind(id).run();
  else if (b.action === "delete") await env.DB.prepare("DELETE FROM app_clients WHERE id = ?").bind(id).run();
  else if (b.action === "label") await env.DB.prepare("UPDATE app_clients SET label = ? WHERE id = ?").bind(clean(b.label, 80) || null, id).run();
  else return json({ error: "invalid" }, 400);
  return json({ ok: true });
}

/* ---------- INNÉ app: reminders (Web Push) ---------- */
async function appPush(request, env) {
  const c = await appClientByToken(request, env);
  if (!c) return json({ error: "auth" }, 401);
  if (c.revoked) return json({ error: "revoked" }, 403);
  const b = await body(request, 8000);
  if (!b) return json({ error: "invalid" }, 400);
  const tz = clean(b.tz, 60) || "Europe/Paris";
  const rem = { lang: b.lang === "en" ? "en" : "fr", name: clean(b.name, 30) };
  for (const r of REMINDERS) {
    const x = (b.rem || {})[r] || {};
    rem[r] = { on: !!x.on, at: Math.max(0, Math.min(1439, Math.round(+x.at || 0))) };
  }
  let push = c.push;
  if (b.sub === null) push = null;
  else if (b.sub && typeof b.sub.endpoint === "string" && /^https:\/\//.test(b.sub.endpoint) && b.sub.keys && b.sub.keys.p256dh && b.sub.keys.auth)
    push = JSON.stringify({ endpoint: b.sub.endpoint.slice(0, 1000), keys: { p256dh: clean(b.sub.keys.p256dh, 200), auth: clean(b.sub.keys.auth, 100) } });
  // a reminder whose time has already passed today waits until tomorrow
  const n = localNow(tz), sent = {};
  try { Object.assign(sent, JSON.parse(c.rem_sent || "{}")); } catch (e) {}
  for (const r of REMINDERS) if (rem[r].on && rem[r].at <= n.mins) sent[r] = n.date;
  await env.DB.prepare("UPDATE app_clients SET push = ?, tz = ?, rem = ?, rem_sent = ? WHERE id = ?").bind(push, tz, JSON.stringify(rem), JSON.stringify(sent), c.id).run();
  return json({ ok: true, push: !!push });
}

/* ---------- INNÉ app: meal estimate and "should I eat this?" (Workers AI) ---------- */
const ASK_PER_DAY = 80;
async function useAsk(env, c) {
  const today = new Date().toISOString().slice(0, 10);
  const used = c.ask_day === today ? (c.ask_n || 0) : 0;
  if (used >= ASK_PER_DAY) return false;
  await env.DB.prepare("UPDATE app_clients SET ask_day = ?, ask_n = ? WHERE id = ?").bind(today, used + 1, c.id).run();
  return true;
}
async function appAsk(request, env) {
  const c = await appClientByToken(request, env);
  if (!c) return json({ error: "auth" }, 401);
  if (c.revoked) return json({ error: "revoked" }, 403);
  const b = await body(request, 900000);
  if (!b) return json({ error: "invalid" }, 400);
  const mode = b.mode === "craving" ? "craving" : "meal";
  const image = typeof b.image === "string" && /^data:image\/(jpeg|png|webp);base64,/.test(b.image) ? b.image : null;
  const text = clean(b.text, 300);
  if (!image && !text) return json({ error: "empty" }, 400);
  if (!(await useAsk(env, c))) return json({ error: "limit" }, 429);
  if (!env.AI) return json({ error: "ai" }, 503);

  const lang = b.lang === "en" ? "English" : "French";
  const goals = { energy: "more energy", fat: "lose fat", strength: "build strength and muscle", sleep: "sleep better", balance: "find balance" };
  const goal = goals[b.goal] || "feel better";
  const hour = clean(b.time, 5);
  let sys, ask;
  if (mode === "meal") {
    sys = "You are a precise nutrition assistant. Estimate the nutrition of the food shown or described, for the portion as served. " +
      "Reply with ONLY a JSON object, no other text: {\"name\": short dish name in " + lang + ", \"kcal\": integer, \"protein\": grams integer, \"carbs\": grams integer, \"fat\": grams integer}. " +
      "If no food is visible, reply {\"name\":\"\",\"kcal\":0,\"protein\":0,\"carbs\":0,\"fat\":0}.";
    ask = text ? "Description from the user: " + text : "Estimate this meal.";
  } else {
    sys = "You are INNÉ, a warm and simple wellness coach. INNÉ's philosophy: real, natural, whole foods; stable energy; good sleep; morning light; movement; no guilt. " +
      "The user is tempted by the food shown or described. Their goal: " + goal + ". Local time: " + (hour || "unknown") + ". " +
      "Decide honestly: \"go\" (good choice), \"moderate\" (fine in a small portion or occasionally) or \"skip\" (better not now). Candy, soda and ultra-processed snacks are usually \"skip\"; fruit, nuts, yogurt, dark chocolate in small amounts are often \"go\" or \"moderate\". " +
      "Explain WHY in very simple words a teenager understands (for example the sugar spike then crash, hunger coming back fast, sleep). Be kind, never shaming. " +
      "Reply in " + lang + " with ONLY a JSON object, no other text: {\"verdict\":\"go|moderate|skip\", \"title\": max 6 words, \"why\": 1 or 2 short sentences, \"swap\": one concrete better alternative, short}.";
    ask = text ? "I'm tempted by: " + text : "I'm tempted by this. Is it a good idea?";
  }
  let out;
  try { out = await aiRun(env, sys, ask, image); } catch (e) { return json({ error: "ai" }, 502); }
  const r = parseJsonLoose(out);
  if (!r) return json({ error: "ai" }, 502);
  if (mode === "meal") {
    const n = (v) => Math.max(0, Math.min(5000, Math.round(+v || 0)));
    return json({ ok: true, name: clean(r.name, 60), kcal: n(r.kcal), protein: n(r.protein), carbs: n(r.carbs), fat: n(r.fat) });
  }
  const v = ["go", "moderate", "skip"].includes(r.verdict) ? r.verdict : "moderate";
  return json({ ok: true, verdict: v, title: clean(r.title, 60), why: clean(r.why, 300), swap: clean(r.swap, 160) });
}
async function aiRun(env, sys, ask, image) {
  const content = image ? [{ type: "text", text: ask }, { type: "image_url", image_url: { url: image } }] : ask;
  try {
    const r = await env.AI.run("@cf/meta/llama-4-scout-17b-16e-instruct", { messages: [{ role: "system", content: sys }, { role: "user", content }], max_tokens: 400, temperature: 0.2 });
    return r && r.response != null ? r.response : r;
  } catch (e) {
    if (!image) throw e;
    // fallback vision model (needs a one-time licence acceptance)
    try { await env.AI.run("@cf/meta/llama-3.2-11b-vision-instruct", { prompt: "agree" }); } catch (_) {}
    const r = await env.AI.run("@cf/meta/llama-3.2-11b-vision-instruct", { messages: [{ role: "system", content: sys }, { role: "user", content: ask }], image, max_tokens: 400 });
    return r && r.response != null ? r.response : r;
  }
}
function parseJsonLoose(x) {
  if (x && typeof x === "object") return x;
  const s = String(x || ""), a = s.indexOf("{"), z = s.lastIndexOf("}");
  if (a < 0 || z <= a) return null;
  try { return JSON.parse(s.slice(a, z + 1)); } catch (e) { return null; }
}

/* ---------- INNÉ app: meal photos shared with Kenji (R2 binding PHOTOS, only with consent) ---------- */
const PHOTO_ID = /^[mv]_[a-z0-9]{4,24}$/;
const objKey = (cid, id) => `c${cid}/${id}` + (id[0] === "v" ? ".audio" : ".jpg");
async function appPhoto(request, env) {
  const c = await appClientByToken(request, env);
  if (!c) return json({ error: "auth" }, 401);
  if (c.revoked) return json({ error: "revoked" }, 403);
  if (!c.share) return json({ error: "consent" }, 403);
  const b = await body(request, 3600000);
  if (!b || !PHOTO_ID.test(String(b.id || "")) || typeof b.data !== "string") return json({ error: "invalid" }, 400);
  const isVoice = b.id[0] === "v";
  const mt = isVoice ? b.data.match(/^data:(audio\/(?:mp4|webm|ogg|mpeg|aac|x-m4a|wav))(?:;[^,]*)?;base64,([A-Za-z0-9+/=]+)$/) : b.data.match(/^data:(image\/jpeg);base64,([A-Za-z0-9+/=]+)$/);
  if (!mt) return json({ error: "invalid" }, 400);
  const bytes = Uint8Array.from(atob(mt[2]), (x) => x.charCodeAt(0));
  if (bytes.length > (isVoice ? 2600000 : 500000)) return json({ error: "size" }, 400);
  if (!env.PHOTOS) return json({ error: "storage" }, 503);
  await env.PHOTOS.put(objKey(c.id, b.id), bytes, { httpMetadata: { contentType: mt[1] } });
  return json({ ok: true });
}
async function appPhotoDelete(request, env) {
  const c = await appClientByToken(request, env);
  if (!c) return json({ error: "auth" }, 401);
  const b = await body(request);
  if (!b || !PHOTO_ID.test(String(b.id || ""))) return json({ error: "invalid" }, 400);
  if (env.PHOTOS) await env.PHOTOS.delete(objKey(c.id, b.id));
  return json({ ok: true });
}
async function adminPhoto(env, id, pid) {
  const c = await env.DB.prepare("SELECT share, revoked FROM app_clients WHERE id = ?").bind(id).first();
  if (!c || !c.share || c.revoked || !env.PHOTOS) return json({ error: "not_found" }, 404);
  const o = await env.PHOTOS.get(objKey(id, pid));
  if (!o) return json({ error: "not_found" }, 404);
  return new Response(o.body, { headers: { "content-type": (o.httpMetadata && o.httpMetadata.contentType) || "application/octet-stream", "cache-control": "private, no-store" } });
}
async function wipePhotos(env, id) {
  if (!env.PHOTOS) return;
  let cursor;
  do {
    const l = await env.PHOTOS.list({ prefix: `c${id}/`, cursor });
    if (l.objects.length) await env.PHOTOS.delete(l.objects.map((o) => o.key));
    cursor = l.truncated ? l.cursor : undefined;
  } while (cursor);
}

/* ---------- INNÉ app: the guide inside the app (book package stored privately in R2, readable with an app code) ---------- */
const BOOK_KEY = (v) => "app-book-" + v + ".json";
async function bookUpload(request, env, v) {
  if (!env.GUIDES) return json({ error: "no_storage" }, 500);
  const len = Number(request.headers.get("content-length") || 0);
  if (!len || len > 30 * 1024 * 1024) return json({ error: "size" }, 400);
  const txt = await request.text();
  let ok = false;
  try { const j = JSON.parse(txt); ok = j && j.v === 1 && j.ed === v && Array.isArray(j.chapters); } catch (e) {}
  if (!ok) return json({ error: "not_book" }, 400);
  await env.GUIDES.put(BOOK_KEY(v), txt, { httpMetadata: { contentType: "application/json" } });
  return json({ ok: true, size: txt.length });
}
async function bookStatus(env) {
  const out = {};
  const k = await env.DB.prepare("SELECT value FROM settings WHERE key = 'book_key'").first();
  for (const v of ["women", "men"]) { const o = env.GUIDES ? await env.GUIDES.head(BOOK_KEY(v)) : null; out[v] = o ? { size: o.size, uploaded: o.uploaded } : (k ? { builtin: true } : null); }
  return json(out);
}
async function appBook(request, env, v) {
  const c = await appClientByToken(request, env);
  if (!c) return json({ error: "auth" }, 401);
  if (c.revoked) return json({ error: "revoked" }, 403);
  const o = env.GUIDES ? await env.GUIDES.get(BOOK_KEY(v)) : null;
  if (o) return new Response(o.body, { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "private, no-store" } });
  const txt = await builtinBook(request, env, v);
  if (!txt) return json({ error: "not_found" }, 404);
  if (env.GUIDES) await env.GUIDES.put(BOOK_KEY(v), txt, { httpMetadata: { contentType: "application/json" } });
  return new Response(txt, { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "private, no-store" } });
}
/* The book ships with the site encrypted (AES-GCM); the key lives only in the private D1 settings table. */
async function builtinBook(request, env, v) {
  const k = await env.DB.prepare("SELECT value FROM settings WHERE key = 'book_key'").first();
  if (!k) return null;
  const r = await env.ASSETS.fetch(new Request(new URL("/app-data/book-" + v + ".bin", request.url)));
  if (!r.ok) return null;
  const buf = new Uint8Array(await r.arrayBuffer());
  try {
    const key = await crypto.subtle.importKey("raw", Uint8Array.from(atob(k.value), (c) => c.charCodeAt(0)), "AES-GCM", false, ["decrypt"]);
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: buf.slice(0, 12) }, key, buf.slice(12));
    return new TextDecoder().decode(plain);
  } catch (e) { return null; }
}

/* ---------- INNÉ app: "Jarvis" coach conversation ---------- */
async function appCoach(request, env) {
  const c = await appClientByToken(request, env);
  if (!c) return json({ error: "auth" }, 401);
  if (c.revoked) return json({ error: "revoked" }, 403);
  const b = await body(request, 60000);
  if (!b || !Array.isArray(b.messages) || !b.messages.length) return json({ error: "invalid" }, 400);
  if (!(await useAsk(env, c))) return json({ error: "limit" }, 429);
  if (!env.AI) return json({ error: "ai" }, 503);
  const fr = b.lang !== "en";
  const x = b.ctx || {};
  const ctx = [
    "First name: " + clean(x.name, 30), "Edition: " + (x.edition === "women" ? "women (cycle syncing)" : "men (human performance)"),
    "Goal: " + clean(x.goal, 40), "Local time: " + clean(x.time, 20), "Cycle phase: " + clean(x.phase, 40),
    "Today: habits done " + clean(x.habits, 200) + "; habits not done yet " + clean(x.todo, 200) + "; water " + clean(x.water, 20) + "; steps " + clean(x.steps, 20) + "; last night sleep " + clean(x.sleep, 20) + "; energy " + clean(x.energy, 10) + "/5",
    "Meals logged today: " + clean(x.meals, 400), "Routine step: " + clean(x.step, 60),
  ].join("\n");
  const sys = "You are INNÉ, the personal voice coach of Kenji Behary's INNÉ method, like a kind Jarvis that is always with the user. " +
    "INNÉ's method (from Kenji's book The Reconnection Protocol): follow your natural rhythm; morning daylight to set the circadian clock; a big glass of water on waking; real, whole, natural food with protein, plants and fruit; walking about 7,000 steps; strength or mobility training adapted to energy (and to the menstrual cycle for women); nature; screens off and soft light 1 h before bed; regular sleep. " +
    "Speak " + (fr ? "French, using 'tu'" : "English") + ". Your answers are read aloud: 1 to 4 short sentences, warm, concrete and encouraging, no lists, no emojis, no markdown. " +
    "Explain the why in simple words when useful (circadian rhythm, hydration after the night, glycogen, protein, magnesium, blood sugar). When the user lists foods, pick the best option and say why. " +
    "Never diagnose, never give medical treatment or doses; for pain, illness or medication, advise seeing a doctor. If asked something unrelated to health and daily habits, answer briefly and bring it back to the day.\n\nContext:\n" + ctx;
  const msgs = [{ role: "system", content: sys }];
  for (const m of b.messages.slice(-12)) {
    const role = m.role === "assistant" ? "assistant" : "user";
    const content = clean(m.content, 800);
    if (content) msgs.push({ role, content });
  }
  try {
    const r = await env.AI.run("@cf/meta/llama-4-scout-17b-16e-instruct", { messages: msgs, max_tokens: 260, temperature: 0.5 });
    const reply = clean(r && r.response != null ? (typeof r.response === "string" ? r.response : JSON.stringify(r.response)) : "", 1200).replace(/[*#_`]/g, "");
    if (!reply) return json({ error: "ai" }, 502);
    return json({ ok: true, reply });
  } catch (e) { return json({ error: "ai" }, 502); }
}

/* ---------- INNÉ app: steps and sleep sent by an iPhone Shortcut (Health / Apple Watch) ---------- */
function num(v) { const s = String(v == null ? "" : v).replace(",", ".").replace(/[^0-9.]/g, ""); const n = parseFloat(s); return isFinite(n) ? n : null; }
async function appHealthIn(request, env) {
  const b = await body(request, 4000);
  if (!b) return json({ error: "invalid" }, 400);
  const tok = String(b.k || request.headers.get("x-app-token") || "");
  if (tok.length < 20) return json({ error: "auth" }, 401);
  const c = await env.DB.prepare("SELECT id, revoked, tz, health FROM app_clients WHERE token = ?").bind(tok).first();
  if (!c) return json({ error: "auth" }, 401);
  if (c.revoked) return json({ error: "revoked" }, 403);
  const day = /^\d{4}-\d{2}-\d{2}$/.test(String(b.date || "")) ? b.date : localNow(c.tz).date;
  let h = {}; try { h = JSON.parse(c.health || "{}"); } catch (e) {}
  const e = h[day] || {};
  const st = num(b.steps); if (st != null && st >= 0 && st < 200000) e.st = Math.round(st);
  let sl = num(b.sleep); if (sl != null && sl > 0) { if (sl > 1440) sl = sl / 3600; else if (sl > 24) sl = sl / 60; if (sl <= 16) e.sl = Math.round(sl * 10) / 10; }
  e.at = now(); h[day] = e;
  const keep = Object.keys(h).sort().slice(-21); const out = {}; keep.forEach((k) => (out[k] = h[k]));
  await env.DB.prepare("UPDATE app_clients SET health = ? WHERE id = ?").bind(JSON.stringify(out), c.id).run();
  return json({ ok: true, date: day, steps: e.st ?? null, sleep: e.sl ?? null });
}
async function appHealthOut(request, env) {
  const c = await appClientByToken(request, env);
  if (!c) return json({ error: "auth" }, 401);
  let h = {}; try { h = JSON.parse(c.health || "{}"); } catch (e) {}
  return json({ ok: true, health: h });
}

/* ---------- INNÉ app: clean transcript of a dictated meal (Whisper on Workers AI) ---------- */
async function appTranscribe(request, env) {
  const c = await appClientByToken(request, env);
  if (!c) return json({ error: "auth" }, 401);
  if (c.revoked) return json({ error: "revoked" }, 403);
  const b = await body(request, 3600000);
  if (!b || typeof b.audio !== "string" || !/^[A-Za-z0-9+/=]+$/.test(b.audio)) return json({ error: "invalid" }, 400);
  if (b.audio.length > 3400000) return json({ error: "size" }, 400);
  if (!(await useAsk(env, c))) return json({ error: "limit" }, 429);
  if (!env.AI) return json({ error: "ai" }, 503);
  try {
    const r = await env.AI.run("@cf/openai/whisper-large-v3-turbo", { audio: b.audio, language: b.lang === "en" ? "en" : "fr" });
    const text = clean((r && (r.text || (r.transcription_info && r.text))) || "", 1200);
    return json({ ok: true, text });
  } catch (e) { return json({ error: "ai" }, 502); }
}
