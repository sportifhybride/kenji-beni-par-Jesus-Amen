/* Web Push for the INNÉ app (RFC 8291 aes128gcm + RFC 8292 VAPID), WebCrypto only.
   The VAPID key pair is created on first use and kept in the D1 settings table. */

const enc = new TextEncoder();
export const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
export const unb64u = (s) => { s = s.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; return Uint8Array.from(atob(s), (c) => c.charCodeAt(0)); };
const cat = (...a) => { const out = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let o = 0; for (const x of a) { out.set(x, o); o += x.length; } return out; };

export async function vapidKeys(env) {
  const row = await env.DB.prepare("SELECT value FROM settings WHERE key = 'vapid'").first();
  if (row) return JSON.parse(row.value);
  const kp = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const v = { pub: b64u(await crypto.subtle.exportKey("raw", kp.publicKey)), priv: await crypto.subtle.exportKey("jwk", kp.privateKey) };
  await env.DB.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES ('vapid', ?)").bind(JSON.stringify(v)).run();
  const again = await env.DB.prepare("SELECT value FROM settings WHERE key = 'vapid'").first();
  return JSON.parse(again.value);
}

async function vapidHeader(endpoint, v, subject) {
  const aud = new URL(endpoint).origin;
  const h = b64u(enc.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const c = b64u(enc.encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: subject })));
  const key = await crypto.subtle.importKey("jwk", v.priv, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, enc.encode(h + "." + c));
  return `vapid t=${h}.${c}.${b64u(sig)}, k=${v.pub}`;
}

async function hkdf(salt, ikm, info, bytes) {
  const k = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, k, bytes * 8));
}

export async function encryptPayload(sub, text) {
  const uaPub = unb64u(sub.keys.p256dh), auth = unb64u(sub.keys.auth);
  const eph = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const asPub = new Uint8Array(await crypto.subtle.exportKey("raw", eph.publicKey));
  const uaKey = await crypto.subtle.importKey("raw", uaPub, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaKey }, eph.privateKey, 256));
  const ikm = await hkdf(auth, shared, cat(enc.encode("WebPush: info\0"), uaPub, asPub), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, enc.encode("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await hkdf(salt, ikm, enc.encode("Content-Encoding: nonce\0"), 12);
  const key = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, key, cat(enc.encode(text), new Uint8Array([2]))));
  const rs = new Uint8Array([0, 0, 16, 0]);
  return cat(salt, rs, new Uint8Array([asPub.length]), asPub, ct);
}

/* Returns the HTTP status from the push service (201 = sent, 404/410 = subscription gone). */
export async function sendPush(env, sub, msg) {
  const v = await vapidKeys(env);
  const body = await encryptPayload(sub, JSON.stringify(msg));
  const r = await fetch(sub.endpoint, {
    method: "POST",
    headers: { Authorization: await vapidHeader(sub.endpoint, v, "mailto:innekenji@gmail.com"), "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", TTL: "21600", Urgency: "normal" },
    body,
  });
  return r.status;
}

/* ---------- reminders ---------- */
const TXT = {
  fr: {
    morning: ["Bonjour ☀️", "Avant ton téléphone : un grand verre d'eau, puis quelques minutes de lumière dehors."],
    water1: ["Hydratation 💧", "Pense à boire un verre d'eau. Note tes verres dans l'appli."],
    water2: ["Hydratation 💧", "Encore un verre d'eau avant le soir ? Note-le dans l'appli."],
    review: ["Il est temps de faire le bilan de ta journée 🌙", "Check-in, habitudes, repas : 2 minutes pour clôturer ta journée."],
  },
  en: {
    morning: ["Good morning ☀️", "Before your phone: a big glass of water, then a few minutes of daylight outside."],
    water1: ["Hydration 💧", "Time for a glass of water. Log your glasses in the app."],
    water2: ["Hydration 💧", "One more glass of water before the evening? Log it in the app."],
    review: ["Time to review your day 🌙", "Check-in, habits, meals: 2 minutes to close your day."],
  },
};
export const REMINDERS = ["morning", "water1", "water2", "review"];

export function localNow(tz) {
  let parts;
  try { parts = new Intl.DateTimeFormat("en-GB", { timeZone: tz || "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()); }
  catch (e) { return localNow("Europe/Paris"); }
  const g = (t) => parts.find((p) => p.type === t).value;
  return { date: `${g("year")}-${g("month")}-${g("day")}`, mins: (+g("hour")) * 60 + (+g("minute")) };
}

export async function runReminders(env) {
  const rows = await env.DB.prepare("SELECT id, push, tz, rem, rem_sent FROM app_clients WHERE push IS NOT NULL AND revoked = 0").all();
  for (const c of rows.results || []) {
    let sub, rem, sent;
    try { sub = JSON.parse(c.push); rem = JSON.parse(c.rem || "{}"); sent = JSON.parse(c.rem_sent || "{}"); } catch (e) { continue; }
    const now = localNow(c.tz), lang = rem.lang === "en" ? "en" : "fr";
    let changed = false, gone = false;
    for (const r of REMINDERS) {
      const cfg = rem[r]; if (!cfg || !cfg.on) continue;
      const T = +cfg.at;
      if (!(now.mins >= T && now.mins - T < 45) || sent[r] === now.date) continue;
      sent[r] = now.date; changed = true;
      try {
        const st = await sendPush(env, sub, { title: TXT[lang][r][0], body: TXT[lang][r][1], tag: "inne-" + r, url: "/app/" });
        if (st === 404 || st === 410) { gone = true; break; }
      } catch (e) { /* try again next day */ }
    }
    if (gone) await env.DB.prepare("UPDATE app_clients SET push = NULL WHERE id = ?").bind(c.id).run();
    else if (changed) await env.DB.prepare("UPDATE app_clients SET rem_sent = ? WHERE id = ?").bind(JSON.stringify(sent), c.id).run();
  }
}
