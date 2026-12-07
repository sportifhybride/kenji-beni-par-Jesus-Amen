/* INNÉ Coach Studio — exercise library, programs (draft → review → published, versioned), client intake,
   coach dossier, workout logs and audit trail. Everything stays on the existing D1 + R2 (no paid service).

   Admin (Bearer password)
     GET  /api/admin/studio/overview
     GET  /api/admin/studio/exercises                 custom / overridden exercises (built-in list is /app-data/exercises.json)
     PUT  /api/admin/studio/exercises/:id             { data }   create or override
     POST /api/admin/studio/exercises/:id/delete      remove the custom version (built-in comes back)
     PUT  /api/admin/studio/exercises/:id/img/:n      { data: "data:image/jpeg;base64,..." } coach photo frame 1-5
     POST /api/admin/studio/exercises/:id/img/:n/delete
     GET  /api/admin/studio/programs                  list
     GET  /api/admin/studio/programs/:id              working copy + versions
     POST /api/admin/studio/programs                  { id?, name, client_id, template, data } save working copy
     POST /api/admin/studio/programs/:id/action       { action: submit|changes|publish|archive|duplicate|restore|delete, note, ack, client_id }
     GET  /api/admin/studio/audit
     GET  /api/admin/app/:id/studio                   intake + dossier + workouts + programs of a client
     POST /api/admin/app/:id/dossier                  { dossier }
   Public / client (x-app-token)
     GET  /api/ex-img/:id/:n                          coach photo frame (public, cached)
     GET  /api/app/program                            current published program (snapshot)
     POST /api/app/intake                             { intake } client training profile + health screening (sent on purpose by the client)
     POST /api/app/workout                            { w } one finished workout (only when the client shares with the coach)
     POST /api/app/workout/delete                     { id }                                                             */

let ready = false;
export async function ensureStudio(env) {
  if (ready) return;
  await env.DB.batch([
    env.DB.prepare("CREATE TABLE IF NOT EXISTS ex_custom (id TEXT PRIMARY KEY, data TEXT NOT NULL, updated_at TEXT NOT NULL)"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS programs (id TEXT PRIMARY KEY, name TEXT NOT NULL, client_id INTEGER, template INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'draft', version INTEGER NOT NULL DEFAULT 0, data TEXT NOT NULL, note TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL, approved_at TEXT, published_at TEXT)"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS program_versions (program_id TEXT NOT NULL, version INTEGER NOT NULL, client_id INTEGER, data TEXT NOT NULL, created_at TEXT NOT NULL, PRIMARY KEY (program_id, version))"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS workouts (id TEXT NOT NULL, client_id INTEGER NOT NULL, ts TEXT NOT NULL, program_id TEXT, pain INTEGER, data TEXT NOT NULL, PRIMARY KEY (client_id, id))"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS audit (id INTEGER PRIMARY KEY AUTOINCREMENT, ts TEXT NOT NULL, action TEXT NOT NULL, ref TEXT, detail TEXT)"),
  ]);
  for (const col of ["intake", "intake_at", "dossier"]) {
    try { await env.DB.prepare("ALTER TABLE app_clients ADD COLUMN " + col + " TEXT").run(); } catch (e) { /* already there */ }
  }
  ready = true;
}

const now = () => new Date().toISOString();
const J = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
async function readBody(request, max = 200000) {
  const t = await request.text();
  if (t.length > max) return null;
  try { return JSON.parse(t); } catch (e) { return null; }
}
const ID_RE = /^[a-z0-9_]{2,40}$/;
function pid() { return "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
async function audit(env, action, ref, detail) {
  await env.DB.prepare("INSERT INTO audit (ts, action, ref, detail) VALUES (?, ?, ?, ?)").bind(now(), action, ref || null, detail ? String(detail).slice(0, 500) : null).run();
}
async function builtinLibrary(env, origin) {
  const r = await env.ASSETS.fetch(new Request(origin + "/app-data/exercises.json"));
  if (!r.ok) return { ex: [] };
  return r.json();
}
async function library(env, origin) {
  const lib = await builtinLibrary(env, origin);
  const map = {};
  (lib.ex || []).forEach((e) => { map[e.id] = e; });
  const rows = await env.DB.prepare("SELECT id, data FROM ex_custom").all();
  (rows.results || []).forEach((r) => { try { const d = JSON.parse(r.data); if (d.deleted) delete map[r.id]; else map[r.id] = d; } catch (e) {} });
  return map;
}

/* ---------- routing ---------- */
export async function studioRoute(request, env, url, p, m, ctx) {
  await ensureStudio(env);
  const origin = url.origin;
  // public
  const img = p.match(/^\/api\/ex-img\/([a-z0-9_]{2,40})\/([1-5])$/);
  if (img && m === "GET") return exImage(env, img[1], img[2]);
  if (p === "/api/app/program" && m === "GET") return clientProgram(request, env, ctx);
  if (p === "/api/app/intake" && m === "POST") return clientIntake(request, env, ctx);
  if (p === "/api/app/workout" && m === "POST") return clientWorkout(request, env, ctx);
  if (p === "/api/app/workout/delete" && m === "POST") return clientWorkoutDelete(request, env, ctx);
  // admin (auth already checked by the caller)
  if (!ctx.admin) return null;
  if (p === "/api/admin/studio/overview" && m === "GET") return overview(env);
  if (p === "/api/admin/studio/exercises" && m === "GET") return exList(env);
  let r;
  if ((r = p.match(/^\/api\/admin\/studio\/exercises\/([a-z0-9_]{2,40})$/)) && m === "PUT") return exSave(request, env, r[1]);
  if ((r = p.match(/^\/api\/admin\/studio\/exercises\/([a-z0-9_]{2,40})\/delete$/)) && m === "POST") return exDelete(env, r[1], origin);
  if ((r = p.match(/^\/api\/admin\/studio\/exercises\/([a-z0-9_]{2,40})\/img\/([1-5])$/)) && m === "PUT") return exImgUp(request, env, r[1], +r[2], origin);
  if ((r = p.match(/^\/api\/admin\/studio\/exercises\/([a-z0-9_]{2,40})\/img\/([1-5])\/delete$/)) && m === "POST") return exImgDel(env, r[1], +r[2], origin);
  if (p === "/api/admin/studio/programs" && m === "GET") return progList(env);
  if (p === "/api/admin/studio/programs" && m === "POST") return progSave(request, env);
  if ((r = p.match(/^\/api\/admin\/studio\/programs\/(p[a-z0-9]{6,20})$/)) && m === "GET") return progGet(env, r[1]);
  if ((r = p.match(/^\/api\/admin\/studio\/programs\/(p[a-z0-9]{6,20})\/action$/)) && m === "POST") return progAction(request, env, r[1], origin, ctx);
  if (p === "/api/admin/studio/audit" && m === "GET") return J({ audit: (await env.DB.prepare("SELECT * FROM audit ORDER BY id DESC LIMIT 200").all()).results || [] });
  if ((r = p.match(/^\/api\/admin\/app\/(\d+)\/studio$/)) && m === "GET") return clientStudio(env, +r[1]);
  if ((r = p.match(/^\/api\/admin\/app\/(\d+)\/dossier$/)) && m === "POST") return dossierSave(request, env, +r[1]);
  return null;
}

/* ---------- exercises ---------- */
async function exList(env) {
  const rows = await env.DB.prepare("SELECT id, data, updated_at FROM ex_custom ORDER BY updated_at DESC").all();
  return J({ custom: (rows.results || []).map((r) => { let d = {}; try { d = JSON.parse(r.data); } catch (e) {} return Object.assign(d, { id: r.id, updated_at: r.updated_at }); }) });
}
function cleanEx(id, d) {
  const s = (v, n) => String(v == null ? "" : v).slice(0, n);
  const bi = (o, n) => ({ fr: s(o && o.fr, n), en: s(o && o.en, n) });
  const list = (o, k, n) => ({ fr: ((o && o.fr) || []).slice(0, k).map((x) => s(x, n)).filter(Boolean), en: ((o && o.en) || []).slice(0, k).map((x) => s(x, n)).filter(Boolean) });
  const arr = (a, k) => (Array.isArray(a) ? a : []).slice(0, k).map((x) => s(x, 30)).filter((x) => /^[a-z0-9_]+$/.test(x));
  const dd = d.d || {};
  const n = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(+v || 0)));
  return {
    id, v: n(d.v, 1, 9999), status: d.status === "draft" ? "draft" : "published",
    n: bi(d.n, 80), alias: s(d.alias, 120), eq: arr(d.eq, 6), pat: s(d.pat, 20), pm: arr(d.pm, 6), sm: arr(d.sm, 8),
    lvl: n(d.lvl, 1, 5), mode: d.mode === "t" ? "t" : "r", uni: !!d.uni,
    d: { sets: n(dd.sets, 1, 10), reps: n(dd.reps, 0, 100), sec: n(dd.sec, 0, 3600), rest: n(dd.rest, 0, 600), tempo: s(dd.tempo, 12) },
    poses: (Array.isArray(d.poses) ? d.poses : ["stand", "stand"]).slice(0, 2).map((x) => s(x, 30)), prop: d.prop ? s(d.prop, 20) : null,
    joints: arr(d.joints, 8), impact: ["low", "med", "high"].includes(d.impact) ? d.impact : "low",
    why: bi(d.why, 400), steps: list(d.steps, 8, 240), cues: list(d.cues, 6, 120), err: list(d.err, 6, 160),
    br: bi(d.br, 200), safe: bi(d.safe, 300), reg: d.reg && ID_RE.test(d.reg) ? d.reg : null, prog: d.prog && ID_RE.test(d.prog) ? d.prog : null,
    goals: arr(d.goals, 8), refs: s(d.refs, 600), img: n(d.img, 0, 5), iv: n(d.iv, 0, 1e12), custom: true,
  };
}
async function exSave(request, env, id) {
  const b = await readBody(request);
  if (!b || !b.data) return J({ error: "invalid" }, 400);
  const prev = await env.DB.prepare("SELECT data FROM ex_custom WHERE id = ?").bind(id).first();
  const old = prev ? JSON.parse(prev.data) : {};
  const ex = cleanEx(id, Object.assign({}, b.data, { img: old.img || 0, iv: old.iv || 0, v: (old.v || b.data.v || 1) + (prev ? 1 : 0) }));
  if (!ex.n.fr && !ex.n.en) return J({ error: "name" }, 400);
  await env.DB.prepare("INSERT INTO ex_custom (id, data, updated_at) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at").bind(id, JSON.stringify(ex), now()).run();
  await audit(env, "exercise.save", id, ex.n.fr || ex.n.en);
  return J({ ok: true, ex });
}
async function exDelete(env, id, origin) {
  const lib = await builtinLibrary(env, origin);
  const builtin = (lib.ex || []).some((e) => e.id === id);
  for (let n = 1; n <= 5; n++) await env.PHOTOS.delete("ex/" + id + "/" + n + ".jpg");
  if (builtin) await env.DB.prepare("DELETE FROM ex_custom WHERE id = ?").bind(id).run();
  else await env.DB.prepare("DELETE FROM ex_custom WHERE id = ?").bind(id).run();
  await audit(env, builtin ? "exercise.revert" : "exercise.delete", id);
  return J({ ok: true });
}
async function exRecord(env, id, origin) {
  const row = await env.DB.prepare("SELECT data FROM ex_custom WHERE id = ?").bind(id).first();
  if (row) return JSON.parse(row.data);
  const lib = await builtinLibrary(env, origin);
  const e = (lib.ex || []).find((x) => x.id === id);
  return e ? cleanEx(id, e) : null;
}
async function exImgUp(request, env, id, n, origin) {
  const b = await readBody(request, 3 * 1024 * 1024);
  const mt = b && typeof b.data === "string" && b.data.match(/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/);
  if (!mt) return J({ error: "invalid" }, 400);
  const ex = await exRecord(env, id, origin);
  if (!ex) return J({ error: "not_found" }, 404);
  const bin = Uint8Array.from(atob(mt[2]), (c) => c.charCodeAt(0));
  await env.PHOTOS.put("ex/" + id + "/" + n + ".jpg", bin, { httpMetadata: { contentType: "image/" + mt[1] } });
  ex.img = Math.max(ex.img || 0, n); ex.iv = Date.now();
  await env.DB.prepare("INSERT INTO ex_custom (id, data, updated_at) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at").bind(id, JSON.stringify(ex), now()).run();
  await audit(env, "exercise.image", id, "frame " + n);
  return J({ ok: true, img: ex.img, iv: ex.iv });
}
async function exImgDel(env, id, n, origin) {
  const ex = await exRecord(env, id, origin);
  if (!ex) return J({ error: "not_found" }, 404);
  // keep frames contiguous: shift the following ones down
  const count = ex.img || 0;
  for (let i = n; i < count; i++) {
    const o = await env.PHOTOS.get("ex/" + id + "/" + (i + 1) + ".jpg");
    if (o) await env.PHOTOS.put("ex/" + id + "/" + i + ".jpg", await o.arrayBuffer(), { httpMetadata: o.httpMetadata });
  }
  if (count) await env.PHOTOS.delete("ex/" + id + "/" + count + ".jpg");
  ex.img = Math.max(0, count - (n <= count ? 1 : 0)); ex.iv = Date.now();
  await env.DB.prepare("INSERT INTO ex_custom (id, data, updated_at) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at").bind(id, JSON.stringify(ex), now()).run();
  return J({ ok: true, img: ex.img, iv: ex.iv });
}
async function exImage(env, id, n) {
  const o = await env.PHOTOS.get("ex/" + id + "/" + n + ".jpg");
  if (!o) return new Response("not found", { status: 404 });
  return new Response(o.body, { headers: { "content-type": (o.httpMetadata && o.httpMetadata.contentType) || "image/jpeg", "cache-control": "public, max-age=604800" } });
}

/* ---------- programs ---------- */
const STATUSES = ["draft", "review", "changes", "published", "archived"];
function cleanProgram(d) {
  const s = (v, n) => String(v == null ? "" : v).slice(0, n);
  const n = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(+v || 0)));
  const item = (it) => ({
    ex: ID_RE.test(it.ex || "") ? it.ex : "", sets: n(it.sets, 1, 12), reps: n(it.reps, 0, 200), sec: n(it.sec, 0, 3600),
    tempo: s(it.tempo, 12), rest: n(it.rest, 0, 900), load: s(it.load, 40), rpe: s(it.rpe, 12), note: s(it.note, 300), side: !!it.side,
  });
  const block = (b) => ({
    id: s(b.id, 20) || Math.random().toString(36).slice(2, 8), type: ["warmup", "main", "cooldown"].includes(b.type) ? b.type : "main",
    kind: ["straight", "superset", "circuit"].includes(b.kind) ? b.kind : "straight", rounds: n(b.rounds || 1, 1, 12),
    rest_ex: n(b.rest_ex, 0, 600), rest_round: n(b.rest_round, 0, 900), title: s(b.title, 60),
    items: (Array.isArray(b.items) ? b.items : []).slice(0, 20).map(item),
  });
  const session = (x) => ({
    id: s(x.id, 20) || Math.random().toString(36).slice(2, 8), name: s(x.name, 80), objective: s(x.objective, 300), instructions: s(x.instructions, 600),
    days: (Array.isArray(x.days) ? x.days : []).map((v) => n(v, 1, 7)).filter((v, i, a) => a.indexOf(v) === i).slice(0, 7),
    blocks: (Array.isArray(x.blocks) ? x.blocks : []).slice(0, 12).map(block),
  });
  const pr = d.progression || {};
  return {
    goal: s(d.goal, 30), phase: n(d.phase || 1, 1, 5), level: n(d.level || 1, 1, 5), weeks: n(d.weeks || 4, 1, 52), start: /^\d{4}-\d{2}-\d{2}$/.test(d.start || "") ? d.start : "",
    focus: s(d.focus, 300), notes: s(d.notes, 1500), private: s(d.private, 1500), ai: !!d.ai,
    progression: { type: ["none", "reps", "sec", "sets"].includes(pr.type) ? pr.type : "none", step: n(pr.step, 0, 20), every: n(pr.every || 1, 1, 8) },
    sessions: (Array.isArray(d.sessions) ? d.sessions : []).slice(0, 14).map(session),
  };
}
async function progList(env) {
  const rows = await env.DB.prepare("SELECT p.id, p.name, p.client_id, p.template, p.status, p.version, p.updated_at, p.published_at, p.note, c.label, c.name AS cname, c.code FROM programs p LEFT JOIN app_clients c ON c.id = p.client_id ORDER BY p.updated_at DESC LIMIT 500").all();
  return J({ programs: rows.results || [] });
}
async function progGet(env, id) {
  const p = await env.DB.prepare("SELECT * FROM programs WHERE id = ?").bind(id).first();
  if (!p) return J({ error: "not_found" }, 404);
  const v = await env.DB.prepare("SELECT version, client_id, created_at FROM program_versions WHERE program_id = ? ORDER BY version DESC").bind(id).all();
  p.data = JSON.parse(p.data);
  return J({ program: p, versions: v.results || [] });
}
async function progSave(request, env) {
  const b = await readBody(request, 400000);
  if (!b || !b.data) return J({ error: "invalid" }, 400);
  const name = String(b.name || "").trim().slice(0, 100);
  if (!name) return J({ error: "name" }, 400);
  const data = JSON.stringify(cleanProgram(b.data));
  const cid = b.client_id ? Math.round(+b.client_id) || null : null;
  const tpl = b.template ? 1 : 0;
  if (b.id) {
    const p = await env.DB.prepare("SELECT status FROM programs WHERE id = ?").bind(b.id).first();
    if (!p) return J({ error: "not_found" }, 404);
    // editing a published program creates a new draft; the client keeps the published version until the next approval
    const st = p.status === "archived" ? "archived" : p.status === "review" ? "review" : "draft";
    await env.DB.prepare("UPDATE programs SET name = ?, client_id = ?, template = ?, data = ?, status = ?, updated_at = ? WHERE id = ?").bind(name, cid, tpl, data, st, now(), b.id).run();
    await audit(env, "program.save", b.id, name);
    return J({ ok: true, id: b.id, status: st });
  }
  const id = pid();
  await env.DB.prepare("INSERT INTO programs (id, name, client_id, template, status, version, data, created_at, updated_at) VALUES (?, ?, ?, ?, 'draft', 0, ?, ?, ?)").bind(id, name, cid, tpl, data, now(), now()).run();
  await audit(env, "program.create", id, name);
  return J({ ok: true, id, status: "draft" });
}
export function validateProgram(prog, lib, client) {
  const errors = [], warnings = [];
  const d = prog.data;
  if (!prog.name) errors.push("name");
  if (!d.sessions.length) errors.push("no_sessions");
  d.sessions.forEach((s, si) => {
    const tag = (s.name || "Séance " + (si + 1));
    if (!s.days.length) warnings.push({ k: "no_days", s: tag });
    const main = s.blocks.filter((b) => b.type === "main").reduce((a, b) => a + b.items.length, 0);
    if (!main) errors.push("empty_session:" + tag);
    s.blocks.forEach((b) => b.items.forEach((it) => {
      const e = lib[it.ex];
      if (!e) { errors.push("unknown_ex:" + (it.ex || "?")); return; }
      if (!it.reps && !it.sec) errors.push("no_target:" + (e.n.fr || it.ex));
      if (e.status === "draft") errors.push("draft_ex:" + (e.n.fr || it.ex));
    }));
  });
  if (client) {
    const dos = client.dossier || {}, intake = client.intake || {};
    const flags = (intake.screen && intake.screen.flags) || [];
    if (flags.length && !dos.cleared) errors.push("screening");
    const restricted = (dos.restrict || []).concat(intake.restrict || []);
    const eq = dos.eq && dos.eq.length ? dos.eq : intake.eq || [];
    const seen = {};
    d.sessions.forEach((s) => s.blocks.forEach((b) => b.items.forEach((it) => {
      const e = lib[it.ex]; if (!e || seen[it.ex]) return; seen[it.ex] = 1;
      const hit = (e.joints || []).filter((j) => restricted.indexOf(j) >= 0);
      if (hit.length) warnings.push({ k: "joint", ex: e.n.fr, j: hit });
      if (eq.length) { const miss = (e.eq || []).filter((q) => q !== "none" && eq.indexOf(q) < 0); if (miss.length) warnings.push({ k: "equipment", ex: e.n.fr, eq: miss }); }
      if (e.impact === "high" && intake.level && +intake.level <= 1) warnings.push({ k: "impact", ex: e.n.fr });
      if ((e.lvl || 1) - (+(dos.level || intake.level || 1)) >= 2) warnings.push({ k: "level", ex: e.n.fr });
    })));
  }
  return { errors, warnings };
}
async function clientRow(env, id) {
  if (!id) return null;
  const c = await env.DB.prepare("SELECT id, label, name, push, intake, dossier FROM app_clients WHERE id = ?").bind(id).first();
  if (!c) return null;
  try { c.intake = c.intake ? JSON.parse(c.intake) : {}; } catch (e) { c.intake = {}; }
  try { c.dossier = c.dossier ? JSON.parse(c.dossier) : {}; } catch (e) { c.dossier = {}; }
  return c;
}
async function progAction(request, env, id, origin, ctx) {
  const b = (await readBody(request)) || {};
  const p = await env.DB.prepare("SELECT * FROM programs WHERE id = ?").bind(id).first();
  if (!p) return J({ error: "not_found" }, 404);
  p.data = JSON.parse(p.data);
  const note = String(b.note || "").slice(0, 500);
  const set = (st, extra) => env.DB.prepare("UPDATE programs SET status = ?, note = ?, updated_at = ?" + (extra || "") + " WHERE id = ?").bind(st, note || null, now(), id).run();
  switch (b.action) {
    case "submit": await set("review"); await audit(env, "program.submit", id, note); return J({ ok: true, status: "review" });
    case "changes": await set("changes"); await audit(env, "program.changes", id, note); return J({ ok: true, status: "changes" });
    case "archive": await set("archived"); await audit(env, "program.archive", id, note); return J({ ok: true, status: "archived" });
    case "restore": await set("draft"); await audit(env, "program.restore", id); return J({ ok: true, status: "draft" });
    case "delete":
      await env.DB.batch([env.DB.prepare("DELETE FROM programs WHERE id = ?").bind(id), env.DB.prepare("DELETE FROM program_versions WHERE program_id = ?").bind(id)]);
      await audit(env, "program.delete", id, p.name); return J({ ok: true });
    case "duplicate": {
      const nid = pid(), cid = b.client_id === undefined ? null : Math.round(+b.client_id) || null;
      const data = Object.assign({}, p.data, { start: "" });
      await env.DB.prepare("INSERT INTO programs (id, name, client_id, template, status, version, data, created_at, updated_at) VALUES (?, ?, ?, ?, 'draft', 0, ?, ?, ?)")
        .bind(nid, String(b.name || p.name + " (copie)").slice(0, 100), cid, b.template ? 1 : 0, JSON.stringify(data), now(), now()).run();
      await audit(env, "program.duplicate", nid, "from " + id);
      return J({ ok: true, id: nid });
    }
    case "check":
    case "publish": {
      const lib = await library(env, origin);
      const client = p.template ? null : await clientRow(env, p.client_id);
      const v = validateProgram(p, lib, client);
      if (!p.template && !p.client_id) v.errors.push("no_client");
      if (b.action === "check" || v.errors.length || (v.warnings.length && !b.ack)) return J({ ok: false, check: v });
      // snapshot: program + every exercise it uses (and their easier versions) as they are today
      const used = {};
      p.data.sessions.forEach((s) => s.blocks.forEach((bl) => bl.items.forEach((it) => { used[it.ex] = 1; })));
      Object.keys(used).forEach((k) => { const r = lib[k] && lib[k].reg; if (r && lib[r]) used[r] = 1; const r2 = r && lib[r] && lib[r].reg; if (r2 && lib[r2]) used[r2] = 1; });
      const ex = {};
      Object.keys(used).forEach((k) => { const e = lib[k]; ex[k] = { id: k, n: e.n, eq: e.eq, pat: e.pat, pm: e.pm, sm: e.sm, lvl: e.lvl, mode: e.mode, uni: e.uni, d: e.d, poses: e.poses, prop: e.prop, why: e.why, steps: e.steps, cues: e.cues, err: e.err, br: e.br, safe: e.safe, reg: e.reg && used[e.reg] ? e.reg : null, img: e.img || 0, iv: e.iv || 0, v: e.v || 1 }; });
      const data = Object.assign({}, p.data);
      if (!data.start) data.start = new Date().toISOString().slice(0, 10);
      delete data.private;
      const version = (p.version || 0) + 1;
      const snap = { id, version, name: p.name, published_at: now(), data, ex };
      await env.DB.batch([
        env.DB.prepare("INSERT INTO program_versions (program_id, version, client_id, data, created_at) VALUES (?, ?, ?, ?, ?)").bind(id, version, p.client_id, JSON.stringify(snap), now()),
        env.DB.prepare("UPDATE programs SET status = 'published', version = ?, note = ?, approved_at = ?, published_at = ?, updated_at = ?, data = ? WHERE id = ?").bind(version, note || null, now(), now(), now(), JSON.stringify(Object.assign({}, p.data, { start: data.start })), id),
      ]);
      // a client follows one program at a time: older published programs of the same client are archived
      if (p.client_id) await env.DB.prepare("UPDATE programs SET status = 'archived', updated_at = ? WHERE client_id = ? AND id != ? AND status = 'published'").bind(now(), p.client_id, id).run();
      await audit(env, "program.publish", id, "v" + version + (v.warnings.length ? " · " + v.warnings.length + " warning(s) acknowledged" : ""));
      if (client && client.push && ctx.notify) {
        try { await ctx.notify(env, JSON.parse(client.push), { title: "INNÉ", body: (client.name ? client.name + ", " : "") + "ton programme d'entraînement est prêt. Validé par ton coach.", url: "/app/?tab=train" }); } catch (e) {}
      }
      return J({ ok: true, status: "published", version });
    }
  }
  return J({ error: "invalid" }, 400);
}

/* ---------- client side ---------- */
async function clientProgram(request, env, ctx) {
  const c = await ctx.client(request, env);
  if (!c) return J({ error: "auth" }, 401);
  if (c.revoked) return J({ error: "revoked" }, 403);
  const p = await env.DB.prepare("SELECT id, version FROM programs WHERE client_id = ? AND status IN ('published','draft','review','changes') AND version > 0 ORDER BY published_at DESC LIMIT 1").bind(c.id).first();
  if (!p) return J({ ok: true, program: null });
  const v = await env.DB.prepare("SELECT data FROM program_versions WHERE program_id = ? AND version = ?").bind(p.id, p.version).first();
  if (!v) return J({ ok: true, program: null });
  return new Response('{"ok":true,"program":' + v.data + "}", { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
}
async function clientIntake(request, env, ctx) {
  const c = await ctx.client(request, env);
  if (!c) return J({ error: "auth" }, 401);
  if (c.revoked) return J({ error: "revoked" }, 403);
  const b = await readBody(request, 30000);
  if (!b || !b.intake) return J({ error: "invalid" }, 400);
  if (b.intake === "delete") { await env.DB.prepare("UPDATE app_clients SET intake = NULL, intake_at = NULL WHERE id = ?").bind(c.id).run(); return J({ ok: true }); }
  const i = b.intake, s = (v, n) => String(v == null ? "" : v).slice(0, n), arr = (a, k) => (Array.isArray(a) ? a : []).slice(0, k).map((x) => s(x, 30));
  const scr = i.screen || {};
  const clean = {
    goal: s(i.goal, 30), level: Math.max(1, Math.min(5, Math.round(+i.level || 1))), freq: Math.max(1, Math.min(7, Math.round(+i.freq || 3))), dur: Math.max(10, Math.min(120, Math.round(+i.dur || 45))),
    place: s(i.place, 20), eq: arr(i.eq, 16), restrict: arr(i.restrict, 8), injuries: s(i.injuries, 600), pain: s(i.pain, 400), prefs: s(i.prefs, 400),
    age: Math.max(0, Math.min(110, Math.round(+i.age || 0))), activity: s(i.activity, 20), days: arr(i.days, 7),
    screen: { answers: (scr.answers || []).slice(0, 12).map((x) => !!x), flags: arr(scr.flags, 12), at: now() },
  };
  await env.DB.prepare("UPDATE app_clients SET intake = ?, intake_at = ? WHERE id = ?").bind(JSON.stringify(clean), now(), c.id).run();
  await audit(env, "intake.received", "client:" + c.id, clean.screen.flags.length ? "screening flags: " + clean.screen.flags.join(",") : "");
  return J({ ok: true });
}
async function clientWorkout(request, env, ctx) {
  const c = await ctx.client(request, env);
  if (!c) return J({ error: "auth" }, 401);
  if (c.revoked) return J({ error: "revoked" }, 403);
  if (!c.share) return J({ error: "consent" }, 403);
  const b = await readBody(request, 120000);
  const w = b && b.w;
  if (!w || !/^[a-z0-9]{6,24}$/.test(w.id || "")) return J({ error: "invalid" }, 400);
  const pain = Math.max(0, Math.min(10, Math.round(+((w.fb && w.fb.pain) || (w.ready && w.ready.pain) || 0))));
  await env.DB.prepare("INSERT INTO workouts (id, client_id, ts, program_id, pain, data) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(client_id, id) DO UPDATE SET data = excluded.data, pain = excluded.pain")
    .bind(w.id, c.id, String(w.end || w.start || now()).slice(0, 30), String(w.pid || "").slice(0, 30) || null, pain, JSON.stringify(w)).run();
  return J({ ok: true });
}
async function clientWorkoutDelete(request, env, ctx) {
  const c = await ctx.client(request, env);
  if (!c) return J({ error: "auth" }, 401);
  const b = await readBody(request);
  if (b && b.id === "*") await env.DB.prepare("DELETE FROM workouts WHERE client_id = ?").bind(c.id).run();
  else if (b && b.id) await env.DB.prepare("DELETE FROM workouts WHERE client_id = ? AND id = ?").bind(c.id, String(b.id)).run();
  return J({ ok: true });
}
export async function wipeWorkouts(env, clientId) {
  await ensureStudio(env);
  await env.DB.prepare("DELETE FROM workouts WHERE client_id = ?").bind(clientId).run();
}

/* ---------- coach views ---------- */
async function clientStudio(env, id) {
  const c = await clientRow(env, id);
  if (!c) return J({ error: "not_found" }, 404);
  const row = await env.DB.prepare("SELECT intake_at FROM app_clients WHERE id = ?").bind(id).first();
  const w = await env.DB.prepare("SELECT data FROM workouts WHERE client_id = ? ORDER BY ts DESC LIMIT 120").bind(id).all();
  const p = await env.DB.prepare("SELECT id, name, status, version, updated_at, published_at FROM programs WHERE client_id = ? ORDER BY updated_at DESC").bind(id).all();
  return J({ intake: c.intake, intake_at: row && row.intake_at, dossier: c.dossier, workouts: (w.results || []).map((r) => JSON.parse(r.data)), programs: p.results || [] });
}
async function dossierSave(request, env, id) {
  const b = await readBody(request, 40000);
  if (!b || !b.dossier) return J({ error: "invalid" }, 400);
  const d = b.dossier, s = (v, n) => String(v == null ? "" : v).slice(0, n), arr = (a, k) => (Array.isArray(a) ? a : []).slice(0, k).map((x) => s(x, 30));
  const clean = {
    goal: s(d.goal, 30), level: Math.max(1, Math.min(5, Math.round(+d.level || 1))), phase: Math.max(1, Math.min(5, Math.round(+d.phase || 1))), eq: arr(d.eq, 16), restrict: arr(d.restrict, 8),
    notes: s(d.notes, 3000), health: s(d.health, 2000), cleared: !!d.cleared, cleared_note: s(d.cleared_note, 300), reassess: /^\d{4}-\d{2}-\d{2}$/.test(d.reassess || "") ? d.reassess : "",
    updated_at: now(),
  };
  await env.DB.prepare("UPDATE app_clients SET dossier = ? WHERE id = ?").bind(JSON.stringify(clean), id).run();
  await audit(env, "dossier.save", "client:" + id, clean.cleared ? "clearance confirmed" : "");
  return J({ ok: true });
}
async function overview(env) {
  const q = (sql, ...a) => env.DB.prepare(sql).bind(...a).first();
  const since = new Date(Date.now() - 14 * 86400000).toISOString();
  const [clients, intake, drafts, review, changes, published, wk, pain] = await Promise.all([
    q("SELECT COUNT(*) AS n FROM app_clients WHERE activated_at IS NOT NULL AND revoked = 0"),
    q("SELECT COUNT(*) AS n FROM app_clients c WHERE c.intake IS NOT NULL AND c.revoked = 0 AND NOT EXISTS (SELECT 1 FROM programs p WHERE p.client_id = c.id AND p.version > 0 AND p.status != 'archived')"),
    q("SELECT COUNT(*) AS n FROM programs WHERE status = 'draft'"),
    q("SELECT COUNT(*) AS n FROM programs WHERE status = 'review'"),
    q("SELECT COUNT(*) AS n FROM programs WHERE status = 'changes'"),
    q("SELECT COUNT(*) AS n FROM programs WHERE status = 'published' AND template = 0"),
    q("SELECT COUNT(*) AS n FROM workouts WHERE ts >= ?", since),
    q("SELECT COUNT(*) AS n FROM workouts WHERE ts >= ? AND pain >= 4", since),
  ]);
  const flagged = await env.DB.prepare("SELECT id, label, name, intake, dossier FROM app_clients WHERE intake IS NOT NULL AND revoked = 0").all();
  const screen = (flagged.results || []).filter((c) => { try { const i = JSON.parse(c.intake), d = c.dossier ? JSON.parse(c.dossier) : {}; return i.screen && i.screen.flags && i.screen.flags.length && !d.cleared; } catch (e) { return false; } }).map((c) => ({ id: c.id, name: c.name || c.label }));
  const recent = await env.DB.prepare("SELECT w.client_id, w.ts, w.pain, w.data, c.name, c.label FROM workouts w LEFT JOIN app_clients c ON c.id = w.client_id ORDER BY w.ts DESC LIMIT 12").all();
  const due = await env.DB.prepare("SELECT id, name, label, dossier FROM app_clients WHERE dossier IS NOT NULL AND revoked = 0").all();
  const today = new Date().toISOString().slice(0, 10), soon = new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 10);
  const reassess = (due.results || []).map((c) => { try { return { id: c.id, name: c.name || c.label, date: JSON.parse(c.dossier).reassess }; } catch (e) { return null; } }).filter((x) => x && x.date && x.date <= soon).sort((a, b) => (a.date < b.date ? -1 : 1));
  return J({
    clients: clients.n, awaiting_program: intake.n, drafts: drafts.n, review: review.n, changes: changes.n, published: published.n, workouts14: wk.n, pain14: pain.n,
    screening: screen, reassess, today,
    recent: (recent.results || []).map((r) => { let d = {}; try { d = JSON.parse(r.data); } catch (e) {} return { client_id: r.client_id, name: r.name || r.label, ts: r.ts, pain: r.pain, title: d.title, dur: d.dur, done: d.done, total: d.total, msg: d.fb && d.fb.msg }; }),
  });
}
