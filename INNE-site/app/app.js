/* INNÉ — the companion app. Data lives on the phone (localStorage + IndexedDB for photos).
   If the client turns on sharing, a copy without photos is sent to Kenji (/api/app/sync). */
(function () {
  "use strict";
  var C = window.INNE_APP, KEY = "inne_app_v1", HABITS = C.habits;
  var root = document.getElementById("app");

  /* ---------- state ---------- */
  function blank() { return { v: 1, auth: null, profile: {}, days: {}, metrics: [], cycle: { starts: [], len: 28 }, weekly: {}, read: {}, share: false, consentAt: null, lastSync: null, tab: "today", logTab: "cal" }; }
  var S = blank();
  try { var raw = localStorage.getItem(KEY); if (raw) S = Object.assign(blank(), JSON.parse(raw)); } catch (e) {}
  function save(noSync) { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} if (!noSync) scheduleSync(); }

  var LANG = S.profile.lang || (/^fr/i.test(navigator.language || "") ? "fr" : (function () { try { return localStorage.getItem("inne_language") === "fr" ? "fr" : "en"; } catch (e) { return "en"; } })());
  function t(k) { var d = C.ui[LANG] || C.ui.en; return d[k] != null ? d[k] : (C.ui.en[k] || k); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  /* ---------- dates ---------- */
  function dkey(d) { d = d || new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function parse(k) { var p = k.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function diffDays(a, b) { return Math.round((parse(dkey(a)) - parse(dkey(b))) / 86400000); }
  function fmtDay(k, long) {
    var d = parse(k), today = dkey();
    if (k === today) return t("today");
    if (k === dkey(addDays(new Date(), -1))) return t("yesterday");
    return d.toLocaleDateString(LANG === "fr" ? "fr-FR" : "en-GB", long ? { weekday: "long", day: "numeric", month: "long" } : { weekday: "short", day: "numeric", month: "short" });
  }
  function weekKey(d) { var x = new Date(d); x.setHours(0, 0, 0, 0); var day = (x.getDay() + 6) % 7; x.setDate(x.getDate() - day); return dkey(x); }
  function day(k) { k = k || dkey(); if (!S.days[k]) S.days[k] = { h: {}, w: 0, e: 0, m: 0, sq: 0, bed: "", wake: "", meals: [], tr: [] }; return S.days[k]; }
  function peek(k) { return S.days[k] || null; }
  function habitsDone(k) { var d = peek(k); if (!d) return 0; return HABITS.filter(function (h) { return d.h[h]; }).length; }
  function sleepHours(d) {
    if (!d || !d.bed || !d.wake) return null;
    var b = d.bed.split(":"), w = d.wake.split(":"); var bm = +b[0] * 60 + +b[1], wm = +w[0] * 60 + +w[1];
    var m = wm - bm; if (m <= 0) m += 1440; return Math.round(m / 6) / 10;
  }
  function streak() {
    var n = 0, d = new Date(); if (habitsDone(dkey(d)) < 4) d = addDays(d, -1);
    while (habitsDone(dkey(d)) >= 4) { n++; d = addDays(d, -1); }
    return n;
  }

  /* ---------- icons ---------- */
  var I = {
    wake: '<rect x="7" y="2" width="10" height="20" rx="2.5"/><path d="M11 18h2M3 3l18 18"/>',
    apple: '<path d="M12 7.5c-1.2-2-3.4-2.8-5.4-1.8-3 1.6-3 6.2-1 10 1.6 3 3.6 4.4 6.4 3.3 2.8 1.1 4.8-.3 6.4-3.3 2-3.8 2-8.4-1-10-2-1-4.2-.2-5.4 1.8z"/><path d="M12 7.5c0-2 1-3.6 3-4.5"/>',
    bell: '<path d="M6 16v-5a6 6 0 0112 0v5l2 2H4z"/><path d="M10 21h4"/>', cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    left: '<path d="M15 6l-6 6 6 6"/>', spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>',
    light: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    water: '<path d="M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z"/>',
    move: '<circle cx="13" cy="4.5" r="1.8"/><path d="M9 21l2.5-6 2.5 2.5V21M8 12l3-4 3 2 3 1M11 8l-2 4"/>',
    train: '<path d="M4 9v6M7 7v10M17 7v10M20 9v6M7 12h10"/>',
    nourish: '<path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14"/><path d="M5 19l8-8"/>',
    nature: '<path d="M2 19l6-10 4 6 3-4 7 8z"/>',
    screens: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M4 4l16 12"/>',
    sleep: '<path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"/>',
    today: '<path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z"/>',
    log: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>',
    progress: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    learn: '<path d="M2 6c3-1.5 7-1.5 10 1 3-2.5 7-2.5 10-1v13c-3-1.5-7-1.5-10 1-3-2.5-7-2.5-10-1z"/><path d="M12 7v13"/>',
    me: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    meal: '<path d="M7 3v8M5 3v5a2 2 0 004 0V3M7 11v10M17 3c-2 0-3 3-3 6s1 4 3 4v8"/>',
    measure: '<path d="M3 17l14-14 4 4-14 14H3z"/><path d="M7 13l2 2M10 10l2 2M13 7l2 2"/>',
    photo: '<rect x="3" y="6" width="18" height="14" rx="2"/><circle cx="12" cy="13" r="3.5"/><path d="M8 6l2-3h4l2 3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', chev: '<path d="M9 6l6 6-6 6"/>', trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    flame: '<path d="M12 2c1 4 5 5.5 5 11a5 5 0 01-10 0c0-3 2-4.5 2-7 2 1 3 2.5 3 4 0-3 0-6 0-8z"/>',
    cycle: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 010 16"/>', check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    food: '<path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14"/>', mind: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>',
    wa: '<path d="M4 20l1.3-4A8 8 0 1112 20a8 8 0 01-4-1.1z"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M4 7l8 6 8-6"/>'
  };
  function ic(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (I[n] || "") + "</svg>"; }

  /* ---------- photos (IndexedDB) ---------- */
  var dbp = null;
  function db() {
    if (dbp) return dbp;
    dbp = new Promise(function (res, rej) {
      var r = indexedDB.open("inne_app", 1);
      r.onupgradeneeded = function () { r.result.createObjectStore("photos", { keyPath: "id" }); };
      r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); };
    });
    return dbp;
  }
  function pPut(o) { return db().then(function (d) { return new Promise(function (res) { var tx = d.transaction("photos", "readwrite"); tx.objectStore("photos").put(o); tx.oncomplete = function () { res(o); }; }); }); }
  function pGet(id) { return db().then(function (d) { return new Promise(function (res) { var r = d.transaction("photos").objectStore("photos").get(id); r.onsuccess = function () { res(r.result); }; r.onerror = function () { res(null); }; }); }); }
  function pAll() { return db().then(function (d) { return new Promise(function (res) { var r = d.transaction("photos").objectStore("photos").getAll(); r.onsuccess = function () { res(r.result || []); }; r.onerror = function () { res([]); }; }); }); }
  function pDel(id) { return db().then(function (d) { return new Promise(function (res) { var tx = d.transaction("photos", "readwrite"); tx.objectStore("photos").delete(id); tx.oncomplete = res; }); }); }
  function shrink(file) {
    return new Promise(function (res, rej) {
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () {
        var m = 1100, w = img.width, h = img.height, k = Math.min(1, m / Math.max(w, h));
        var c = document.createElement("canvas"); c.width = Math.round(w * k); c.height = Math.round(h * k);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        res(c.toDataURL("image/jpeg", 0.78));
      };
      img.onerror = function () { URL.revokeObjectURL(url); rej(); };
      img.src = url;
    });
  }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  /* ---------- UI helpers ---------- */
  function toast(msg) {
    var old = document.querySelector(".toast"); if (old) old.remove();
    var el = document.createElement("div"); el.className = "toast"; el.textContent = msg; document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 2200);
  }
  function sheet(html, onReady) {
    var bg = document.createElement("div"); bg.className = "sheet-bg";
    bg.innerHTML = '<div class="sheet" role="dialog" aria-modal="true">' + html + "</div>";
    function close() { bg.remove(); document.removeEventListener("keydown", key); }
    function key(e) { if (e.key === "Escape") close(); }
    bg.addEventListener("click", function (e) { if (e.target === bg) close(); });
    document.addEventListener("keydown", key);
    document.body.appendChild(bg);
    var first = bg.querySelector("input,select,textarea,button"); if (first && first.focus) try { first.focus({ preventScroll: true }); } catch (e) {}
    if (onReady) onReady(bg.querySelector(".sheet"), close);
    return close;
  }
  function dots(name, val) {
    var s = '<div class="dots" data-dots="' + name + '">';
    for (var i = 1; i <= 5; i++) s += '<button type="button" data-v="' + i + '" class="' + (val === i ? "on" : "") + '" aria-label="' + i + '/5">' + i + "</button>";
    return s + "</div>";
  }
  function chips(name, opts, val, multi) {
    return '<div class="chips" data-chips="' + name + '"' + (multi ? ' data-multi="1"' : "") + ">" + opts.map(function (o) {
      var on = multi ? (val || []).indexOf(o[0]) > -1 : val === o[0];
      return '<button type="button" data-v="' + o[0] + '" class="' + (on ? "on" : "") + '">' + esc(o[1]) + "</button>";
    }).join("") + "</div>";
  }
  function bindChips(scope) {
    scope.querySelectorAll("[data-chips]").forEach(function (g) {
      g.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        if (g.dataset.multi) b.classList.toggle("on");
        else g.querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", x === b); });
      });
    });
  }
  function chipVal(scope, name) { var g = scope.querySelector('[data-chips="' + name + '"]'); if (!g) return null; var on = [].map.call(g.querySelectorAll("button.on"), function (b) { return b.dataset.v; }); return g.dataset.multi ? on : (on[0] || null); }

  /* ---------- sync with Kenji (only with consent) ---------- */
  var syncTimer = null, syncState = "";
  function payload() {
    var days = {};
    Object.keys(S.days).forEach(function (k) {
      var d = S.days[k];
      days[k] = { h: d.h, w: d.w, e: d.e, m: d.m, sq: d.sq, bed: d.bed, wake: d.wake,
        meals: (d.meals || []).map(function (x) { return { type: x.type, tags: x.tags, note: x.note, t: x.t, name: x.name, kcal: x.kcal, p: x.p, c: x.c, f: x.f, photo: x.photo }; }),
        tr: d.tr || [], cr: d.cr || [], st: d.st || 0 };
    });
    var p = S.profile;
    return { profile: { name: p.name, edition: p.edition, goal: p.goal, wake: p.wake, bed: p.bed, water: p.water }, days: days, metrics: S.metrics, cycle: S.cycle, weekly: S.weekly, read: S.read };
  }
  function scheduleSync() { if (!S.auth) return; clearTimeout(syncTimer); syncTimer = setTimeout(sync, 2500); }
  function sync() {
    if (!S.auth) return Promise.resolve();
    var body = { share: !!S.share, consentAt: S.consentAt, name: S.profile.name || "", edition: S.profile.edition || "" };
    if (S.share) body.data = payload();
    return fetch("/api/app/sync", { method: "POST", headers: { "content-type": "application/json", "x-app-token": S.auth.token }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (j) { return { s: r.status, j: j }; }); })
      .then(function (res) {
        if (res.s === 403 && res.j.error === "revoked") { S.auth.revoked = true; save(true); render(); return; }
        if (res.j.ok) { S.lastSync = new Date().toISOString(); syncState = ""; save(true); if (S.share) uploadPhotos(); }
      }).catch(function () { syncState = "pending"; });
  }

  /* meal photos go to Kenji only while sharing is on */
  var upBusy = false;
  function uploadPhotos() {
    if (upBusy || !S.share || !S.auth) return;
    S.up = S.up || {};
    var ids = [];
    Object.keys(S.days).forEach(function (k) { (S.days[k].meals || []).forEach(function (m) { if (m.photo && !S.up[m.photo]) ids.push(m.photo); }); });
    if (!ids.length) return;
    upBusy = true;
    var next = function () {
      var id = ids.shift(); if (!id || !S.share) { upBusy = false; return; }
      pGet(id).then(function (ph) { return ph ? small(ph.data, 900) : null; }).then(function (data) {
        if (!data) { S.up[id] = 1; return; }
        return fetch("/api/app/photo", { method: "POST", headers: { "content-type": "application/json", "x-app-token": S.auth.token }, body: JSON.stringify({ id: id, data: data }) })
          .then(function (r) { if (r.ok) S.up[id] = 1; });
      }).then(function () { save(true); next(); }).catch(function () { upBusy = false; });
    };
    next();
  }
  function forgetPhoto(id) {
    if (!id) return; if (S.up) delete S.up[id];
    if (S.share && S.auth) fetch("/api/app/photo/delete", { method: "POST", headers: { "content-type": "application/json", "x-app-token": S.auth.token }, body: JSON.stringify({ id: id }) }).catch(function () {});
  }

  /* ---------- screens ---------- */
  var obStep = 0, ob = {};
  function render() {
    document.documentElement.lang = LANG;
    if (!S.auth) return renderActivate();
    if (S.auth.revoked) return renderRevoked();
    if (!S.profile.done) return renderOnboarding();
    var tabs = [["today", "today"], ["log", "log"], ["progress", "progress"], ["learn", "learn"], ["me", "me"]];
    var body = { today: viewToday, log: viewLog, progress: viewProgress, learn: viewLearn, me: viewMe }[S.tab] || viewToday;
    root.innerHTML = '<main class="screen" id="screen"></main><nav class="tabs" aria-label="Menu">' + tabs.map(function (x) {
      return '<button type="button" data-tab="' + x[0] + '" class="' + (S.tab === x[0] ? "on" : "") + '"' + (S.tab === x[0] ? ' aria-current="page"' : "") + ">" + ic(x[1]) + "<span>" + t("tab_" + x[0]) + "</span></button>";
    }).join("") + "</nav>";
    root.querySelector(".tabs").addEventListener("click", function (e) {
      var b = e.target.closest("[data-tab]"); if (!b) return; S.tab = b.dataset.tab; save(true); render(); window.scrollTo(0, 0);
      var sc = document.getElementById("screen"); if (sc) sc.scrollTop = 0;
    });
    body(document.getElementById("screen"));
  }

  function renderActivate() {
    root.innerHTML = '<main class="screen no-tabs"><div class="welcome">' +
      '<img class="tree" src="icons/tree.png" alt=""><div class="brand">INNÉ</div><div class="tag">' + t("tagline") + "</div>" +
      "<h1>" + t("act_title") + "</h1><p>" + t("act_sub") + "</p>" +
      '<form id="act" novalidate><label class="field" style="text-align:left"><span>' + t("act_code") + '</span><input class="input code-input" name="code" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="APP-XXXX-XXXX" maxlength="20" required></label>' +
      '<p class="small muted" style="margin:8px 0 18px">' + t("act_help") + '</p><button class="btn btn-gold" type="submit">' + t("act_btn") + '</button><p class="err" id="act-err" hidden></p></form>' +
      '<div class="chips" style="justify-content:center;margin-top:22px">' + ["fr", "en"].map(function (l) { return '<button type="button" data-lang="' + l + '" class="' + (LANG === l ? "on" : "") + '">' + C.ui[l].lang + "</button>"; }).join("") + "</div>" +
      "</div></main>";
    root.querySelectorAll("[data-lang]").forEach(function (b) { b.addEventListener("click", function () { LANG = b.dataset.lang; S.profile.lang = LANG; save(true); render(); }); });
    var f = root.querySelector("#act");
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var code = f.code.value.trim(), err = root.querySelector("#act-err"), btn = f.querySelector("button");
      if (!code) return;
      btn.disabled = true; err.hidden = true;
      fetch("/api/app/activate", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code: code }) })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (res) {
          if (res.ok && res.j.ok) {
            S.auth = { token: res.j.token, code: res.j.code, label: res.j.label || "" };
            if (res.j.data && res.j.data.profile && !S.profile.done) restore(res.j.data, res.j.share);
            save(true); render(); return;
          }
          err.textContent = t(res.j.error === "revoked" ? "act_revoked" : "act_bad"); err.hidden = false;
        }).catch(function () { err.textContent = t("act_off"); err.hidden = false; })
        .then(function () { btn.disabled = false; });
    });
  }
  function restore(d, share) {
    S.days = d.days || {}; S.metrics = d.metrics || []; S.cycle = d.cycle || S.cycle; S.weekly = d.weekly || {}; S.read = d.read || {};
    S.profile = Object.assign({}, d.profile || {}, { done: true, lang: LANG }); S.share = !!share; S.consentAt = share ? new Date().toISOString() : null;
  }
  function renderRevoked() {
    root.innerHTML = '<main class="screen no-tabs"><div class="welcome"><img class="tree" src="icons/tree.png" alt=""><div class="brand">INNÉ</div><p style="margin-top:24px">' + t("act_revoked") + '</p><button class="btn btn-ghost" id="retry">' + t("act_btn") + "</button></div></main>";
    root.querySelector("#retry").addEventListener("click", function () { S.auth = null; save(true); render(); });
  }

  /* ---------- onboarding ---------- */
  function renderOnboarding() {
    var steps = 5, p = S.profile;
    ob = Object.assign({ name: p.name || "", edition: p.edition || "", goal: p.goal || "", wake: p.wake || "07:00", bed: p.bed || "23:00", water: p.water || 8, share: false, accept: false }, ob);
    var html = '<main class="screen no-tabs ob"><div class="ob-steps">' + Array.from({ length: steps }, function (_, i) { return '<i class="' + (i <= obStep ? "on" : "") + '"></i>'; }).join("") + "</div>";
    if (obStep === 0) html += "<h1>" + t("ob1_t") + '</h1><label class="field"><span>' + t("ob1_p") + '</span><input class="input" id="ob-name" maxlength="30" autocomplete="given-name" value="' + esc(ob.name) + '"></label>';
    if (obStep === 1) html += "<h1>" + t("ob2_t") + '</h1><p class="lead">' + t("ob2_s") + "</p>" + ["women", "men"].map(function (e) { return '<button type="button" class="choice ' + (ob.edition === e ? "on" : "") + '" data-ed="' + e + '"><b>' + t("ed_" + e) + "</b><small>" + t("ed_" + e + "_d") + "</small></button>"; }).join("");
    if (obStep === 2) html += "<h1>" + t("ob3_t") + "</h1>" + ["energy", "fat", "strength", "sleep", "balance"].map(function (g) { return '<button type="button" class="choice ' + (ob.goal === g ? "on" : "") + '" data-goal="' + g + '"><b>' + t("g_" + g) + "</b></button>"; }).join("");
    if (obStep === 3) html += "<h1>" + t("ob4_t") + '</h1><p class="lead">' + t("ob4_s") + '</p><div class="grid2"><label class="field"><span>' + t("wake") + '</span><input type="time" id="ob-wake" value="' + ob.wake + '"></label><label class="field"><span>' + t("bed") + '</span><input type="time" id="ob-bed" value="' + ob.bed + '"></label></div><label class="field" style="margin-top:12px"><span>' + t("water_t") + " (" + t("glasses") + ')</span><input type="number" id="ob-water" min="4" max="16" value="' + ob.water + '"></label>';
    if (obStep === 4) html += "<h1>" + t("ob5_t") + '</h1><p class="lead">' + t("ob5_p1") + '</p><p class="lead">' + t("ob5_p2") + '</p><div class="toggle"><div><b>' + t("share_label") + "</b><small>" + t("share_desc") + '</small></div><label class="switch"><input type="checkbox" id="ob-share"' + (ob.share ? " checked" : "") + '><i></i></label></div><label class="check-line"><input type="checkbox" id="ob-accept"' + (ob.accept ? " checked" : "") + "><span>" + t("accept_label") + "</span></label>";
    html += '<div class="ob-foot">' + (obStep > 0 ? '<button class="btn btn-ghost" id="ob-back" type="button">' + t("ob_back") + "</button>" : "") + '<button class="btn btn-gold" id="ob-next" type="button">' + t(obStep === steps - 1 ? "ob_start" : "ob_next") + "</button></div></main>";
    root.innerHTML = html;
    var next = root.querySelector("#ob-next");
    function valid() {
      if (obStep === 0) return (root.querySelector("#ob-name").value || "").trim().length > 0;
      if (obStep === 1) return !!ob.edition;
      if (obStep === 2) return !!ob.goal;
      if (obStep === 4) return root.querySelector("#ob-accept").checked;
      return true;
    }
    function upd() { next.disabled = !valid(); }
    root.querySelectorAll("[data-ed]").forEach(function (b) { b.addEventListener("click", function () { ob.edition = b.dataset.ed; renderOnboarding(); }); });
    root.querySelectorAll("[data-goal]").forEach(function (b) { b.addEventListener("click", function () { ob.goal = b.dataset.goal; renderOnboarding(); }); });
    root.querySelectorAll("input").forEach(function (i) { i.addEventListener("input", upd); i.addEventListener("change", upd); });
    upd();
    var back = root.querySelector("#ob-back"); if (back) back.addEventListener("click", function () { collect(); obStep--; renderOnboarding(); });
    next.addEventListener("click", function () {
      if (!valid()) return; collect();
      if (obStep < steps - 1) { obStep++; renderOnboarding(); return; }
      S.profile = { done: true, lang: LANG, name: ob.name.trim(), edition: ob.edition, goal: ob.goal, wake: ob.wake, bed: ob.bed, water: Math.max(4, Math.min(16, +ob.water || 8)), started: dkey() };
      S.share = !!ob.share; S.consentAt = S.share ? new Date().toISOString() : null;
      save(); sync(); render();
    });
    function collect() {
      var n = root.querySelector("#ob-name"); if (n) ob.name = n.value;
      var w = root.querySelector("#ob-wake"); if (w) ob.wake = w.value || "07:00";
      var b = root.querySelector("#ob-bed"); if (b) ob.bed = b.value || "23:00";
      var wa = root.querySelector("#ob-water"); if (wa) ob.water = +wa.value || 8;
      var sh = root.querySelector("#ob-share"); if (sh) ob.share = sh.checked;
      var ac = root.querySelector("#ob-accept"); if (ac) ob.accept = ac.checked;
    }
  }

  /* ---------- cycle ---------- */
  function cycleInfo() {
    if (S.profile.edition !== "women" || !S.cycle.starts.length) return null;
    var last = S.cycle.starts.slice().sort().pop(), len = Math.max(21, Math.min(40, +S.cycle.len || 28));
    var n = diffDays(new Date(), parse(last)); if (n < 0) return null;
    var dayN = (n % len) + 1, ov = len - 14, phase;
    if (dayN <= 5) phase = "menstrual"; else if (dayN < ov - 1) phase = "follicular"; else if (dayN <= ov + 1) phase = "ovulatory"; else phase = "luteal";
    var next = addDays(parse(last), (Math.floor(n / len) + 1) * len);
    return { day: dayN, len: len, phase: phase, ov: ov, next: dkey(next) };
  }
  function cycleCard() {
    var ci = cycleInfo();
    if (!ci) return '<section class="card hero"><span class="eyebrow">' + t("log_cycle") + '</span><p class="small" style="margin:8px 0 12px">' + t("cycle_set") + '</p><button class="btn btn-ghost" data-act="cycle-start">' + t("cycle_log") + "</button></section>";
    var P = C.phases[LANG][ci.phase], L = ci.len, ov = ci.ov;
    var seg = function (cls, a, b) { return '<i class="' + cls + '" style="width:' + ((b - a + 1) / L * 100) + '%"></i>'; };
    return '<section class="card hero"><div class="row between"><div><span class="eyebrow">' + t("cycle_day") + " " + ci.day + " " + t("of_cycle") + '</span><div class="big" style="margin-top:6px">' + t("phase_" + ci.phase) + '</div></div><span class="phase-pill">' + esc(P.mood) + "</span></div>" +
      '<div class="cycle-bar">' + seg("m", 1, 5) + seg("f", 6, ov - 2) + seg("o", ov - 1, ov + 1) + seg("l", ov + 2, L) + '</div><div class="cycle-mark"><b style="left:' + ((ci.day - .5) / L * 100) + '%"></b></div>' +
      '<div class="small muted" style="margin-top:4px">' + t("next_period") + " : " + fmtDay(ci.next) + "</div>" +
      '<div class="needs"><span class="eyebrow" style="margin-top:6px">' + t("body_needs") + "</span>" +
      "<div>" + ic("train") + "<span>" + esc(P.train) + "</span></div><div>" + ic("food") + "<span>" + esc(P.food) + "</span></div><div>" + ic("mind") + "<span>" + esc(P.mind) + "</span></div></div></section>";
  }

  /* ---------- Today ---------- */
  function viewToday(el) {
    var k = dkey(), d = day(k), h = new Date().getHours(), p = S.profile;
    var hello = t(h < 12 ? "hello_m" : h < 18 ? "hello_a" : "hello_e");
    var done = habitsDone(k), pct = done / HABITS.length, st = streak();
    var CIRC = 2 * Math.PI * 26;
    var tips = (C.tips[LANG].all || []).concat(C.tips[LANG][p.edition] || []);
    var tip = tips[Math.floor(parse(k) / 86400000) % tips.length];
    var html = '<header class="top"><div><h1>' + hello + ", " + esc(p.name) + '</h1><div class="sub">' + fmtDay(k, true) + '</div></div><button class="avatar" data-tab-go="me" aria-label="' + t("tab_me") + '">' + esc((p.name || "?").charAt(0).toUpperCase()) + "</button></header>";
    if (p.edition === "women") html += cycleCard();
    html += '<section class="card"><h2>' + t("checkin") + "</h2>" +
      '<div class="scale"><span>' + t("energy") + "</span>" + dots("e", d.e) + "</div>" +
      '<div class="scale"><span>' + t("mood") + "</span>" + dots("m", d.m) + "</div>" +
      '<div class="scale"><span>' + t("sleep_q") + "</span>" + dots("sq", d.sq) + "</div>" +
      '<div class="small muted" style="margin-top:10px">' + t("slept") + (sleepHours(d) ? " · " + String(sleepHours(d)).replace(".", ",") + " " + t("hours") : "") + '</div><div class="sleep-row"><label class="field"><span>' + t("bed") + '</span><input type="time" data-f="bed" value="' + (d.bed || "") + '"></label><label class="field"><span>' + t("wake") + '</span><input type="time" data-f="wake" value="' + (d.wake || "") + '"></label></div></section>';
    html += '<section class="card"><div class="row between" style="margin-bottom:6px"><div><h2 style="margin:0">' + t("habits_t") + '</h2><div class="streak" style="margin-top:4px">' + ic("flame") + st + " " + (st === 1 ? t("streak1") : t("streak")) + '</div></div><div class="progress-ring"><svg viewBox="0 0 62 62"><circle cx="31" cy="31" r="26" fill="none" stroke="rgba(245,240,229,.1)" stroke-width="6"/><circle cx="31" cy="31" r="26" fill="none" stroke="#dcc27c" stroke-width="6" stroke-linecap="round" stroke-dasharray="' + CIRC + '" stroke-dashoffset="' + (CIRC * (1 - pct)) + '"/></svg><b>' + done + "/" + HABITS.length + "</b></div></div>";
    HABITS.forEach(function (hk) {
      var tx = C.habitText[LANG][hk];
      html += '<button type="button" class="habit ' + (d.h[hk] ? "done" : "") + '" data-habit="' + hk + '" aria-pressed="' + (d.h[hk] ? "true" : "false") + '"><span class="ic">' + ic(hk) + "</span><span><b>" + esc(tx[0]) + "</b><small>" + esc(tx[1]) + '</small></span><span class="check">' + ic("check") + "</span></button>";
    });
    html += "</section>";
    var target = p.water || 8, gl = "";
    for (var i = 0; i < target; i++) gl += '<i class="' + (i < d.w ? "on" : "") + '"></i>';
    html += '<section class="card"><div class="row between"><h2 style="margin:0">' + t("water") + '</h2><span class="small muted">' + d.w + " / " + target + " " + t("glass") + '</span></div><div class="water" style="margin-top:12px"><button class="round" data-water="-1" aria-label="-1">−</button><div class="glasses">' + gl + '</div><button class="round" data-water="1" aria-label="+1">+</button></div></section>';
    html += '<section class="card"><div class="row between"><h2 style="margin:0">' + t("steps_t") + '</h2><span class="small muted">' + t("steps_goal") + '</span></div><div class="steps-row"><input type="number" inputmode="numeric" min="0" max="100000" class="input" id="steps" placeholder="' + t("steps_ph") + '" value="' + (d.st || "") + '"><div class="steps-bar"><i style="width:' + Math.min(100, Math.round((d.st || 0) / 70)) + '%"></i></div></div><p class="small muted" style="margin:8px 0 0">' + t("steps_hint") + "</p></section>";
    html += altCard(d, p);
    var nt = nutTotals(d);
    if (nt.kcal) html += '<section class="card"><div class="row between"><h2 style="margin:0">' + t("nut_t") + '</h2><span class="small muted">' + t("nut_today") + "</span></div>" + nutRow(nt) + "</section>";
    html += '<button type="button" class="card crave-card" data-crave><span class="ic">' + ic("apple") + "</span><span><b>" + t("crave_t") + "</b><small>" + t("crave_s") + '</small></span><span class="go">' + ic("chev") + "</span></button>";
    html += '<p class="eyebrow" style="margin:18px 0 8px">' + t("quick") + '</p><div class="quick"><button data-add="meal">' + ic("meal") + t("q_meal") + '</button><button data-add="train">' + ic("train") + t("q_train") + '</button><button data-add="measure">' + ic("measure") + t("q_measure") + '</button><button data-add="photo">' + ic("photo") + t("q_photo") + "</button></div>";
    html += '<section class="card tip" style="margin-top:14px"><span class="eyebrow">' + t("tip_t") + "</span><p>" + esc(tip) + "</p></section>";
    el.innerHTML = html;

    el.querySelectorAll("[data-dots]").forEach(function (g) {
      g.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return; var f = g.dataset.dots, v = +b.dataset.v;
        d[f] = d[f] === v ? 0 : v; save(); g.querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", +x.dataset.v === d[f]); });
      });
    });
    el.querySelectorAll("[data-f]").forEach(function (inp) { inp.addEventListener("change", function () { d[inp.dataset.f] = inp.value; save(); viewToday(el); }); });
    el.querySelectorAll("[data-habit]").forEach(function (b) {
      b.addEventListener("click", function () { var hk = b.dataset.habit; d.h[hk] = d.h[hk] ? 0 : 1; save(); viewToday(el); });
    });
    el.querySelectorAll("[data-water]").forEach(function (b) {
      b.addEventListener("click", function () { d.w = Math.max(0, Math.min(30, d.w + +b.dataset.water)); d.h.water = d.w >= (p.water || 8) ? 1 : 0; save(); viewToday(el); });
    });
    el.querySelectorAll("[data-add]").forEach(function (b) { b.addEventListener("click", function () { openAdd(b.dataset.add, function () { viewToday(el); }); }); });
    var cs = el.querySelector('[data-act="cycle-start"]'); if (cs) cs.addEventListener("click", function () { addPeriod(dkey()); viewToday(el); });
    var stI = el.querySelector("#steps");
    stI.addEventListener("change", function () { var v = Math.max(0, Math.min(100000, Math.round(+stI.value || 0))); d.st = v; if (v >= 7000) d.h.move = 1; save(); viewToday(el); });
    el.querySelector("[data-crave]").addEventListener("click", function () { craveSheet(function () { viewToday(el); }); });
    var av = el.querySelector("[data-tab-go]"); if (av) av.addEventListener("click", function () { S.tab = "me"; save(true); render(); });
  }
  function tpl(s, o) { return String(s).replace(/\{(\w+)\}/g, function (_, k) { return o[k] != null ? o[k] : ""; }); }
  function altCard(d, p) {
    var h = new Date().getHours(), out = [], target = p.water || 8;
    if (!d.h.move) out.push(d.st ? tpl(t("alt_walk_n"), { n: d.st.toLocaleString(LANG === "fr" ? "fr-FR" : "en-GB") }) : t("alt_walk"));
    if (!d.h.light && h < 12) out.push(t("alt_light"));
    if (d.w < target) out.push(tpl(t("alt_water"), { n: d.w, t: target }));
    if (!d.h.nature) out.push(t("alt_nature"));
    if (!d.h.train) out.push(t("alt_train"));
    if (!d.h.screens && h >= 20) out.unshift(t("alt_screens"));
    var list = out.slice(0, 3);
    return '<section class="card alt"><h2>' + t("alt_t") + "</h2>" + (list.length ? '<p class="small muted" style="margin:-6px 0 10px">' + t("alt_s") + "</p><ul>" + list.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" : '<p class="small muted" style="margin:0">' + t("alt_done") + "</p>") + "</section>";
  }
  function addPeriod(k) { if (S.cycle.starts.indexOf(k) < 0) S.cycle.starts.push(k); S.cycle.starts.sort(); save(); toast(t("saved")); }

  /* ---------- add sheets ---------- */
  var presetDate = null;
  function openAdd(kind, done, k) {
    presetDate = k || null;
    try { return openAdd2(kind, done); } finally { presetDate = null; }
  }
  function openAdd2(kind, done) {
    if (kind === "meal") return mealSheet(null, done);
    if (kind === "snack") return mealSheet("snack", done);
    if (kind === "train") return trainSheet(done);
    if (kind === "measure") return measureSheet(done);
    if (kind === "photo") return photoSheet(done);
  }
  function dateField(id) { return '<label class="field"><span>' + t("date") + '</span><input type="date" id="' + id + '" value="' + (presetDate || dkey()) + '" max="' + dkey() + '"></label>'; }

  /* ---------- nutrition + AI ---------- */
  function nutTotals(d) { var o = { kcal: 0, p: 0, c: 0, f: 0 }; ((d && d.meals) || []).forEach(function (m) { o.kcal += +m.kcal || 0; o.p += +m.p || 0; o.c += +m.c || 0; o.f += +m.f || 0; }); return o; }
  function nutRow(n) { return '<div class="nut"><div class="kc"><b>' + n.kcal + "</b><small>" + t("kcal") + '</small></div><div><b>' + n.p + t("n_g") + "</b><small>" + t("n_p") + "</small></div><div><b>" + n.c + t("n_g") + "</b><small>" + t("n_c") + "</small></div><div><b>" + n.f + t("n_g") + "</b><small>" + t("n_f") + "</small></div></div>"; }
  function macroLine(m) { return m.kcal ? m.kcal + " " + t("kcal") + " · P " + (m.p || 0) + " · G " + (m.c || 0) + " · L " + (m.f || 0) : ""; }
  function small(url, max) {
    return new Promise(function (res) {
      var img = new Image(); img.onload = function () { var k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); res(c.toDataURL("image/jpeg", 0.8)); };
      img.onerror = function () { res(null); }; img.src = url;
    });
  }
  function ask(mode, photo, text) {
    if (!S.auth) return Promise.reject("auth");
    return (photo ? small(photo, 640) : Promise.resolve(null)).then(function (img) {
      return fetch("/api/app/ask", { method: "POST", headers: { "content-type": "application/json", "x-app-token": S.auth.token }, body: JSON.stringify({ mode: mode, image: img, text: text || "", lang: LANG, goal: S.profile.goal, time: new Date().toTimeString().slice(0, 5) }) });
    }).then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.ok) throw (j.error || "ai"); return j; }); });
  }
  function aiErr(e) { return t(e === "limit" ? "ai_limit" : "ai_err"); }
  function craveSheet(done) {
    var photo = null;
    sheet('<h2>' + t("crave_t") + '</h2><p class="small muted" style="margin:-4px 0 14px">' + t("crave_s") + '</p><label class="field"><input class="input" id="cr-text" maxlength="120" placeholder="' + esc(t("crave_ph")) + '"></label>' +
      '<div class="photo-pick" style="margin:10px 0 4px"><label class="btn btn-ghost" style="width:auto">' + ic("photo") + t("crave_photo") + '<input type="file" accept="image/*" capture="environment" hidden id="cr-photo"></label><img id="cr-prev" hidden alt=""></div>' +
      '<button class="btn btn-gold" id="cr-go" style="margin-top:12px">' + ic("spark") + t("crave_go") + '</button><div id="cr-out" aria-live="polite"></div>',
      function (s) {
        s.querySelector("#cr-photo").addEventListener("change", function (e) { var f = e.target.files[0]; if (!f) return; shrink(f).then(function (url) { photo = url; var im = s.querySelector("#cr-prev"); im.src = url; im.hidden = false; }); });
        var btn = s.querySelector("#cr-go"), out = s.querySelector("#cr-out");
        btn.addEventListener("click", function () {
          var txt = s.querySelector("#cr-text").value.trim();
          if (!txt && !photo) { out.innerHTML = '<p class="small muted" style="margin-top:12px">' + t("ai_need") + "</p>"; return; }
          btn.disabled = true; out.innerHTML = '<p class="small muted ai-wait" style="margin-top:12px">' + t("ai_wait") + "</p>";
          ask("craving", photo, txt).then(function (j) {
            out.innerHTML = '<div class="verdict v-' + j.verdict + '"><span class="pill">' + t("v_" + j.verdict) + "</span>" + (j.title ? "<h3>" + esc(j.title) + "</h3>" : "") + "<p>" + esc(j.why) + "</p>" + (j.swap ? '<p class="swap"><b>' + t("crave_swap") + " :</b> " + esc(j.swap) + "</p>" : "") + '<small>' + t("crave_note") + "</small></div>";
            var d = day(dkey()); d.cr = d.cr || []; d.cr.push({ q: txt || j.title || "", v: j.verdict, t: new Date().toTimeString().slice(0, 5) }); save(); if (done) done();
          }).catch(function (e) { out.innerHTML = '<p class="small muted" style="margin-top:12px">' + aiErr(e) + "</p>"; }).then(function () { btn.disabled = false; });
        });
      });
  }
  function mealSheet(preType, done) {
    var photo = null;
    var nf = function (id, lab) { return '<label class="field"><span>' + lab + '</span><input type="number" inputmode="numeric" min="0" max="5000" id="n-' + id + '"></label>'; };
    sheet("<h2>" + t("q_meal") + "</h2>" + dateField("f-date") +
      '<div class="field"><span>' + t("type") + "</span>" + chips("type", [["breakfast", t("m_breakfast")], ["lunch", t("m_lunch")], ["dinner", t("m_dinner")], ["snack", t("m_snack")]], preType || defaultMeal()) + "</div>" +
      '<div class="field"><span>' + t("mt_label") + "</span>" + chips("tags", [["protein", t("mt_protein")], ["veg", t("mt_veg")], ["whole", t("mt_whole")], ["mindful", t("mt_mindful")]], [], true) + "</div>" +
      '<div class="field"><span>' + t("add_photo") + '</span><div class="photo-pick"><label class="btn btn-ghost" style="width:auto">' + ic("photo") + '<input type="file" accept="image/*" capture="environment" hidden id="f-photo"></label><img id="f-prev" hidden alt=""></div></div>' +
      '<label class="field"><span>' + t("note") + '</span><textarea id="f-note" maxlength="300"></textarea></label>' +
      '<div class="field"><span>' + t("nut_t") + '</span><button type="button" class="btn btn-ghost ai-btn" id="f-ai">' + ic("spark") + t("ai_est") + '</button><p class="small muted" id="f-ai-msg" hidden></p><div class="grid4">' + nf("kcal", t("kcal")) + nf("p", t("n_p") + " (g)") + nf("c", t("n_c") + " (g)") + nf("f", t("n_f") + " (g)") + "</div></div>" +
      '<div class="fab-row"><button class="btn btn-ghost" data-close>' + t("cancel") + '</button><button class="btn btn-gold" data-save>' + t("save") + "</button></div>",
      function (s, close) {
        bindChips(s);
        s.querySelector("[data-close]").addEventListener("click", close);
        s.querySelector("#f-photo").addEventListener("change", function (e) { var f = e.target.files[0]; if (!f) return; shrink(f).then(function (url) { photo = url; var im = s.querySelector("#f-prev"); im.src = url; im.hidden = false; }); });
        var aiName = "";
        s.querySelector("#f-ai").addEventListener("click", function () {
          var b = this, msg = s.querySelector("#f-ai-msg"), note = s.querySelector("#f-note").value.trim();
          msg.hidden = false;
          if (!photo && !note) { msg.textContent = t("ai_need"); return; }
          b.disabled = true; msg.textContent = t("ai_wait");
          ask("meal", photo, note).then(function (j) {
            ["kcal", "p", "c", "f"].forEach(function (x, i) { s.querySelector("#n-" + x).value = [j.kcal, j.protein, j.carbs, j.fat][i]; });
            aiName = j.name || ""; msg.textContent = (aiName ? aiName + " · " : "") + t("ai_hint");
          }).catch(function (e) { msg.textContent = aiErr(e); }).then(function () { b.disabled = false; });
        });
        s.querySelector("[data-save]").addEventListener("click", function () {
          var k = s.querySelector("#f-date").value || dkey(), m = { id: uid(), type: chipVal(s, "type") || "lunch", tags: chipVal(s, "tags"), note: s.querySelector("#f-note").value.trim(), t: new Date().toTimeString().slice(0, 5) };
          if (aiName) m.name = aiName;
          var nv = function (x) { var v = Math.round(+s.querySelector("#n-" + x).value || 0); return v > 0 ? Math.min(5000, v) : 0; };
          if (nv("kcal")) { m.kcal = nv("kcal"); m.p = nv("p"); m.c = nv("c"); m.f = nv("f"); }
          var go = function () { day(k).meals.push(m); var dd = day(k); if ((m.tags || []).indexOf("protein") > -1 && (m.tags || []).indexOf("veg") > -1) dd.h.nourish = 1; save(); close(); toast(t("saved")); if (done) done(); };
          if (photo) { m.photo = "m_" + m.id; pPut({ id: m.photo, d: k, kind: "meal", data: photo }).then(go); } else go();
        });
      });
  }
  function defaultMeal() { var h = new Date().getHours(); return h < 11 ? "breakfast" : h < 15 ? "lunch" : h < 18 ? "snack" : "dinner"; }
  function trainSheet(done) {
    sheet("<h2>" + t("q_train") + "</h2>" + dateField("f-date") +
      '<div class="field"><span>' + t("type") + "</span>" + chips("type", [["strength", t("t_strength")], ["cardio", t("t_cardio")], ["mobility", t("t_mobility")], ["walk", t("t_walk")], ["sport", t("t_sport")]], "strength") + "</div>" +
      '<div class="grid2"><label class="field"><span>' + t("minutes") + '</span><input type="number" id="f-min" min="5" max="300" value="45"></label><label class="field"><span>' + t("intensity") + ' (1–10)</span><input type="number" id="f-rpe" min="1" max="10" value="7"></label></div>' +
      '<label class="field"><span>' + t("note") + '</span><textarea id="f-note" maxlength="300"></textarea></label><div class="fab-row"><button class="btn btn-ghost" data-close>' + t("cancel") + '</button><button class="btn btn-gold" data-save>' + t("save") + "</button></div>",
      function (s, close) {
        bindChips(s); s.querySelector("[data-close]").addEventListener("click", close);
        s.querySelector("[data-save]").addEventListener("click", function () {
          var k = s.querySelector("#f-date").value || dkey(), ty = chipVal(s, "type") || "strength";
          day(k).tr.push({ id: uid(), type: ty, min: Math.max(1, +s.querySelector("#f-min").value || 0), rpe: Math.max(1, Math.min(10, +s.querySelector("#f-rpe").value || 5)), note: s.querySelector("#f-note").value.trim() });
          day(k).h.train = 1; if (ty === "walk") day(k).h.move = 1;
          save(); close(); toast(t("saved")); if (done) done();
        });
      });
  }
  function measureSheet(done) {
    var last = S.metrics.length ? S.metrics[S.metrics.length - 1] : {};
    var f = function (id, lab, unit, step) { return '<label class="field"><span>' + lab + " (" + unit + ')</span><input type="number" inputmode="decimal" step="' + step + '" id="m-' + id + '" placeholder="' + (last[id] || "") + '"></label>'; };
    sheet("<h2>" + t("q_measure") + "</h2>" + dateField("f-date") + '<div class="grid2">' + f("weight", t("weight"), t("kg"), "0.1") + f("bf", t("bodyfat"), "%", "0.1") + f("waist", t("waist"), t("cm"), "0.5") + f("hips", t("hips"), t("cm"), "0.5") + f("chest", t("chest"), t("cm"), "0.5") + f("arm", t("arm"), t("cm"), "0.5") + "</div>" +
      '<div class="fab-row"><button class="btn btn-ghost" data-close>' + t("cancel") + '</button><button class="btn btn-gold" data-save>' + t("save") + "</button></div>",
      function (s, close) {
        s.querySelector("[data-close]").addEventListener("click", close);
        s.querySelector("[data-save]").addEventListener("click", function () {
          var m = { d: s.querySelector("#f-date").value || dkey() }, any = false;
          ["weight", "bf", "waist", "hips", "chest", "arm"].forEach(function (k) { var v = parseFloat((s.querySelector("#m-" + k).value || "").replace(",", ".")); if (v > 0) { m[k] = v; any = true; } });
          if (!any) { close(); return; }
          S.metrics = S.metrics.filter(function (x) { return x.d !== m.d; }).concat([Object.assign({}, S.metrics.filter(function (x) { return x.d === m.d; })[0] || {}, m)]).sort(function (a, b) { return a.d < b.d ? -1 : 1; });
          save(); close(); toast(t("saved")); if (done) done();
        });
      });
  }
  function photoSheet(done) {
    sheet("<h2>" + t("prog_photos") + "</h2>" + dateField("f-date") + '<label class="btn btn-gold">' + ic("photo") + t("add_photo") + '<input type="file" accept="image/*" hidden id="f-photo"></label>', function (s, close) {
      s.querySelector("#f-photo").addEventListener("change", function (e) {
        var f = e.target.files[0]; if (!f) return; var k = s.querySelector("#f-date").value || dkey();
        shrink(f).then(function (url) { return pPut({ id: "p_" + uid(), d: k, kind: "progress", data: url }); }).then(function () { close(); toast(t("saved")); if (done) done(); });
      });
    });
  }

  /* ---------- Journal ---------- */
  function viewLog(el) {
    var tabs = [["cal", t("log_cal")], ["meals", t("log_meals")], ["training", t("log_training")], ["measures", t("log_measures")]];
    if (S.profile.edition === "women") tabs.push(["cycle", t("log_cycle")]);
    var cur = S.logTab || "cal";
    var html = '<header class="top"><div><h1>' + t("tab_log") + '</h1></div><button class="avatar" data-addcur aria-label="' + t("quick") + '">' + ic("plus").replace("<svg", '<svg style="width:20px;height:20px;stroke:#dcc27c;fill:none;stroke-width:2"') + "</button></header>";
    html += '<div class="seg">' + tabs.map(function (x) { return '<button data-seg="' + x[0] + '" class="' + (cur === x[0] ? "on" : "") + '">' + x[1] + "</button>"; }).join("") + '</div><div id="log-body"></div>';
    el.innerHTML = html;
    el.querySelectorAll("[data-seg]").forEach(function (b) { b.addEventListener("click", function () { S.logTab = b.dataset.seg; save(true); viewLog(el); }); });
    el.querySelector("[data-addcur]").addEventListener("click", function () {
      var map = { cal: "meal", meals: "meal", training: "train", measures: "measure" };
      if (cur === "cycle") return cycleSheet(function () { viewLog(el); });
      openAdd(map[cur], function () { viewLog(el); });
    });
    var body = el.querySelector("#log-body"), keys = Object.keys(S.days).sort().reverse();
    if (cur === "cal") return calendar(body, function () { viewLog(el); });
    if (cur === "meals" || cur === "training") {
      var out = "", field = cur === "meals" ? "meals" : "tr";
      keys.forEach(function (k) {
        var list = (S.days[k][field] || []); if (!list.length) return;
        out += '<div class="day-h">' + fmtDay(k) + '</div><div class="card" style="padding:4px 14px">';
        list.forEach(function (x, i) {
          if (field === "meals") out += '<div class="item"><span class="thumb" data-photo="' + (x.photo || "") + '">' + ic("meal") + '</span><div><b>' + (x.name ? esc(x.name) : t("m_" + x.type)) + '</b> <small style="display:inline">' + (x.name ? t("m_" + x.type) + " · " : "") + (x.t || "") + "</small>" + (x.kcal ? '<small class="macro">' + macroLine(x) + "</small>" : "") + (x.tags && x.tags.length ? '<div class="tags">' + x.tags.map(function (g) { return "<span>" + t("mt_" + g) + "</span>"; }).join("") + "</div>" : "") + (x.note ? "<small>" + esc(x.note) + "</small>" : "") + '</div><button class="icon-btn" data-del="' + k + "|" + i + '" aria-label="' + t("delete") + '">' + ic("trash") + "</button></div>";
          else out += '<div class="item"><span class="thumb">' + ic(x.type === "walk" ? "move" : "train") + "</span><div><b>" + t("t_" + x.type) + "</b><small>" + x.min + " " + t("minutes") + " · " + t("intensity") + " " + x.rpe + "/10" + (x.note ? " · " + esc(x.note) : "") + '</small></div><button class="icon-btn" data-del="' + k + "|" + i + '" aria-label="' + t("delete") + '">' + ic("trash") + "</button></div>";
        });
        out += "</div>";
      });
      body.innerHTML = out || '<p class="empty">' + t("empty") + "</p>";
      body.querySelectorAll("[data-photo]").forEach(function (th) { var id = th.dataset.photo; if (!id) return; pGet(id).then(function (p) { if (p) th.outerHTML = '<img class="thumb" src="' + p.data + '" alt="">'; }); });
      body.querySelectorAll("[data-del]").forEach(function (b) {
        b.addEventListener("click", function () {
          var a = b.dataset.del.split("|"), arr = S.days[a[0]][field], it = arr[+a[1]];
          if (it && it.photo) { pDel(it.photo); forgetPhoto(it.photo); } arr.splice(+a[1], 1); save(); viewLog(el);
        });
      });
    } else if (cur === "measures") {
      var ms = S.metrics.slice().reverse();
      body.innerHTML = ms.length ? '<div class="card" style="padding:4px 14px">' + ms.map(function (m) {
        var parts = []; if (m.weight) parts.push(t("weight") + " " + m.weight + " " + t("kg")); if (m.bf) parts.push(t("bodyfat") + " " + m.bf + "%");
        ["waist", "hips", "chest", "arm"].forEach(function (k) { if (m[k]) parts.push(t(k) + " " + m[k] + " " + t("cm")); });
        return '<div class="item"><span class="thumb">' + ic("measure") + "</span><div><b>" + fmtDay(m.d) + "</b><small>" + parts.join(" · ") + '</small></div><button class="icon-btn" data-mdel="' + m.d + '" aria-label="' + t("delete") + '">' + ic("trash") + "</button></div>";
      }).join("") + "</div>" : '<p class="empty">' + t("empty") + "</p>";
      body.querySelectorAll("[data-mdel]").forEach(function (b) { b.addEventListener("click", function () { S.metrics = S.metrics.filter(function (x) { return x.d !== b.dataset.mdel; }); save(); viewLog(el); }); });
    } else {
      body.innerHTML = cycleCard() + '<div class="card"><div class="row between"><h2 style="margin:0">' + t("cycle_cfg") + '</h2></div><div class="list-links" style="margin-top:6px">' +
        S.cycle.starts.slice().reverse().map(function (k) { return '<button data-cdel="' + k + '"><span>' + fmtDay(k) + "</span>" + ic("trash") + "</button>"; }).join("") + '</div><button class="btn btn-ghost" style="margin-top:10px" data-cfg>' + t("cycle_cfg") + "</button></div>";
      var cs = body.querySelector('[data-act="cycle-start"]'); if (cs) cs.addEventListener("click", function () { addPeriod(dkey()); viewLog(el); });
      body.querySelector("[data-cfg]").addEventListener("click", function () { cycleSheet(function () { viewLog(el); }); });
      body.querySelectorAll("[data-cdel]").forEach(function (b) { b.addEventListener("click", function () { S.cycle.starts = S.cycle.starts.filter(function (x) { return x !== b.dataset.cdel; }); save(); viewLog(el); }); });
    }
  }
  var calM = null;
  function calendar(body, refresh) {
    var today = dkey(); if (!calM) { calM = new Date(); calM.setDate(1); }
    var y = calM.getFullYear(), mo = calM.getMonth(), first = new Date(y, mo, 1), lead = (first.getDay() + 6) % 7, nd = new Date(y, mo + 1, 0).getDate();
    var dn = LANG === "fr" ? ["L", "M", "M", "J", "V", "S", "D"] : ["M", "T", "W", "T", "F", "S", "S"];
    var wkg = {}; S.metrics.forEach(function (m) { if (m.weight) wkg[m.d] = m.weight; });
    var title = first.toLocaleDateString(LANG === "fr" ? "fr-FR" : "en-GB", { month: "long", year: "numeric" });
    var html = '<section class="card cal-card"><div class="row between cal-head"><button class="icon-btn" data-m="-1" aria-label="-1">' + ic("left") + '</button><b>' + esc(title.charAt(0).toUpperCase() + title.slice(1)) + '</b><button class="icon-btn" data-m="1" aria-label="+1"' + (y === new Date().getFullYear() && mo === new Date().getMonth() ? " disabled" : "") + ">" + ic("chev") + '</button></div><div class="cal">' + dn.map(function (x) { return "<span>" + x + "</span>"; }).join("");
    for (var i = 0; i < lead; i++) html += "<i></i>";
    for (var dd = 1; dd <= nd; dd++) {
      var k = y + "-" + String(mo + 1).padStart(2, "0") + "-" + String(dd).padStart(2, "0"), d = peek(k), n = habitsDone(k), fut = k > today;
      var dots = "";
      if (d && (d.meals || []).length) dots += '<em class="d-meal"></em>';
      if (d && (d.tr || []).length) dots += '<em class="d-train"></em>';
      if (wkg[k]) dots += '<em class="d-weight"></em>';
      html += '<button class="' + (k === today ? "today " : "") + (n ? "has " : "") + '" style="--h:' + (n / HABITS.length).toFixed(2) + '" data-day="' + k + '"' + (fut ? " disabled" : "") + "><b>" + dd + "</b><span>" + dots + "</span></button>";
    }
    html += '</div><div class="cal-legend"><span><em class="d-hab"></em>' + t("cal_legend_h") + '</span><span><em class="d-meal"></em>' + t("log_meals") + '</span><span><em class="d-train"></em>' + t("log_training") + '</span><span><em class="d-weight"></em>' + t("weight") + "</span></div></section>";
    body.innerHTML = html;
    body.querySelectorAll("[data-m]").forEach(function (b) { b.addEventListener("click", function () { calM.setMonth(calM.getMonth() + +b.dataset.m); calendar(body, refresh); }); });
    body.querySelectorAll("[data-day]").forEach(function (b) { b.addEventListener("click", function () { daySheet(b.dataset.day, refresh); }); });
  }
  function daySheet(k, refresh) {
    var d = peek(k) || {}, p = S.profile, rows = [];
    var hs = HABITS.filter(function (h) { return d.h && d.h[h]; });
    if (d.e || d.m || d.sq) rows.push('<div class="kv"><span>' + t("checkin") + "</span><b>" + [d.e ? t("energy") + " " + d.e + "/5" : "", d.m ? t("mood") + " " + d.m + "/5" : "", d.sq ? t("sleep_q") + " " + d.sq + "/5" : ""].filter(Boolean).join(" · ") + "</b></div>");
    if (sleepHours(d)) rows.push('<div class="kv"><span>' + t("slept") + "</span><b>" + String(sleepHours(d)).replace(".", ",") + " " + t("hours") + (d.bed && d.wake ? " (" + d.bed + " → " + d.wake + ")" : "") + "</b></div>");
    if (d.w) rows.push('<div class="kv"><span>' + t("water") + "</span><b>" + d.w + " / " + (p.water || 8) + " " + t("glass") + "</b></div>");
    var mt = S.metrics.filter(function (m) { return m.d === k; })[0];
    if (mt && mt.weight) rows.push('<div class="kv"><span>' + t("weight") + "</span><b>" + String(mt.weight).replace(".", ",") + " " + t("kg") + "</b></div>");
    var html = "<h2>" + fmtDay(k, true) + "</h2>";
    if (rows.length) html += '<div class="card" style="padding:4px 14px">' + rows.join("") + "</div>";
    if (hs.length) html += '<p class="eyebrow" style="margin:14px 0 8px">' + t("habits_t") + " · " + hs.length + "/" + HABITS.length + '</p><div class="tags day-tags">' + hs.map(function (h) { return "<span>" + esc(C.habitText[LANG][h][0]) + "</span>"; }).join("") + "</div>";
    var nt = nutTotals(d);
    if ((d.meals || []).length) {
      html += '<p class="eyebrow" style="margin:16px 0 8px">' + t("log_meals") + "</p>" + (nt.kcal ? nutRow(nt) : "") + '<div class="card" style="padding:4px 14px;margin-top:8px">' + d.meals.map(function (x) { return '<div class="item" style="grid-template-columns:auto 1fr"><span class="thumb" data-photo="' + (x.photo || "") + '">' + ic("meal") + "</span><div><b>" + (x.name ? esc(x.name) : t("m_" + x.type)) + '</b> <small style="display:inline">' + t("m_" + x.type) + " · " + (x.t || "") + "</small>" + (x.kcal ? '<small class="macro">' + macroLine(x) + "</small>" : "") + (x.note ? "<small>" + esc(x.note) + "</small>" : "") + "</div></div>"; }).join("") + "</div>";
    }
    if ((d.tr || []).length) html += '<p class="eyebrow" style="margin:16px 0 8px">' + t("log_training") + '</p><div class="card" style="padding:4px 14px">' + d.tr.map(function (x) { return '<div class="item" style="grid-template-columns:auto 1fr"><span class="thumb">' + ic(x.type === "walk" ? "move" : "train") + "</span><div><b>" + t("t_" + x.type) + "</b><small>" + x.min + " " + t("minutes") + " · " + t("intensity") + " " + x.rpe + "/10" + (x.note ? " · " + esc(x.note) : "") + "</small></div></div>"; }).join("") + "</div>";
    if ((d.cr || []).length) html += '<p class="eyebrow" style="margin:16px 0 8px">' + t("crave_log") + '</p><div class="card" style="padding:4px 14px">' + d.cr.map(function (x) { return '<div class="kv"><span>' + esc(x.q || "—") + " · " + (x.t || "") + '</span><b class="vv v-' + x.v + '">' + t("v_" + x.v) + "</b></div>"; }).join("") + "</div>";
    if (!rows.length && !hs.length && !(d.meals || []).length && !(d.tr || []).length && !(d.cr || []).length) html += '<p class="empty">' + t("cal_empty") + "</p>";
    html += '<p class="eyebrow" style="margin:18px 0 8px">' + t("cal_add") + '</p><div class="quick"><button data-a="meal">' + ic("meal") + t("q_meal") + '</button><button data-a="train">' + ic("train") + t("q_train") + '</button><button data-a="measure">' + ic("measure") + t("q_measure") + '</button><button data-a="photo">' + ic("photo") + t("q_photo") + "</button></div>";
    sheet(html, function (s, close) {
      s.querySelectorAll("[data-photo]").forEach(function (th) { var id = th.dataset.photo; if (!id) return; pGet(id).then(function (ph) { if (ph) th.outerHTML = '<img class="thumb" src="' + ph.data + '" alt="">'; }); });
      s.querySelectorAll("[data-a]").forEach(function (b) { b.addEventListener("click", function () { close(); openAdd(b.dataset.a, refresh, k); }); });
    });
  }
  function cycleSheet(done) {
    sheet("<h2>" + t("cycle_cfg") + '</h2><label class="field"><span>' + t("cycle_log").replace(/aujourd'hui|today/i, "").trim() + '</span><input type="date" id="c-date" value="' + dkey() + '" max="' + dkey() + '"></label><label class="field"><span>' + (LANG === "fr" ? "Durée moyenne du cycle (jours)" : "Average cycle length (days)") + '</span><input type="number" id="c-len" min="21" max="40" value="' + (S.cycle.len || 28) + '"></label><div class="fab-row"><button class="btn btn-ghost" data-close>' + t("cancel") + '</button><button class="btn btn-gold" data-save>' + t("save") + "</button></div>", function (s, close) {
      s.querySelector("[data-close]").addEventListener("click", close);
      s.querySelector("[data-save]").addEventListener("click", function () {
        S.cycle.len = Math.max(21, Math.min(40, +s.querySelector("#c-len").value || 28));
        var k = s.querySelector("#c-date").value; if (k && S.cycle.starts.indexOf(k) < 0) S.cycle.starts.push(k);
        S.cycle.starts.sort(); save(); close(); toast(t("saved")); if (done) done();
      });
    });
  }

  /* ---------- Progress ---------- */
  function lineChart(points, opts) {
    opts = opts || {};
    if (points.length < 2) return '<p class="empty">' + t("no_data") + "</p>";
    var W = 320, H = 150, pl = 30, pr = 8, pt = 12, pb = 22;
    var ys = points.map(function (p) { return p[1]; }), min = Math.min.apply(null, ys), max = Math.max.apply(null, ys);
    if (opts.min != null) min = Math.min(min, opts.min); if (opts.max != null) max = Math.max(max, opts.max);
    if (max === min) { max += 1; min -= 1; }
    var X = function (i) { return pl + i * (W - pl - pr) / (points.length - 1); }, Y = function (v) { return pt + (max - v) * (H - pt - pb) / (max - min); };
    var path = points.map(function (p, i) { return (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(p[1]).toFixed(1); }).join(" ");
    var area = path + " L" + X(points.length - 1).toFixed(1) + " " + (H - pb) + " L" + pl + " " + (H - pb) + " Z";
    var fmt = function (v) { return (Math.round(v * 10) / 10).toString().replace(".", LANG === "fr" ? "," : "."); };
    var g = ""; [max, (max + min) / 2, min].forEach(function (v) { g += '<line class="grid" x1="' + pl + '" x2="' + (W - pr) + '" y1="' + Y(v) + '" y2="' + Y(v) + '"/><text x="0" y="' + (Y(v) + 3) + '">' + fmt(v) + "</text>"; });
    var lab = '<text x="' + pl + '" y="' + (H - 6) + '">' + esc(points[0][0]) + '</text><text x="' + (W - pr) + '" y="' + (H - 6) + '" text-anchor="end">' + esc(points[points.length - 1][0]) + "</text>";
    return '<svg class="chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(opts.label || "") + '"><defs><linearGradient id="gfill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dcc27c" stop-opacity=".28"/><stop offset="1" stop-color="#dcc27c" stop-opacity="0"/></linearGradient></defs>' + g + '<path class="area" d="' + area + '"/><path class="line" d="' + path + '"/>' + points.map(function (p, i) { return '<circle class="dot" cx="' + X(i) + '" cy="' + Y(p[1]) + '" r="2.6"/>'; }).join("") + lab + "</svg>";
  }
  function shortLab(k) { var d = parse(k); return d.getDate() + "/" + (d.getMonth() + 1); }
  function viewProgress(el) {
    var days7 = [], i, k;
    for (i = 6; i >= 0; i--) days7.push(dkey(addDays(new Date(), -i)));
    var dn = LANG === "fr" ? ["L", "M", "M", "J", "V", "S", "D"] : ["M", "T", "W", "T", "F", "S", "S"];
    var bars = days7.map(function (k) { var n = habitsDone(k), h = Math.round(n / HABITS.length * 100); return "<div><i class=\"" + (n ? "" : "zero") + '" style="height:' + Math.max(4, Math.round(h * 0.9)) + 'px" title="' + n + "/" + HABITS.length + '"></i><span>' + dn[(parse(k).getDay() + 6) % 7] + "</span></div>"; }).join("");
    var sl = [], en = [];
    for (i = 13; i >= 0; i--) { k = dkey(addDays(new Date(), -i)); var d = peek(k); if (d && sleepHours(d)) sl.push([shortLab(k), sleepHours(d)]); if (d && d.e) en.push([shortLab(k), d.e]); }
    var avg = function (a) { return a.length ? Math.round(a.reduce(function (s, x) { return s + x[1]; }, 0) / a.length * 10) / 10 : "–"; };
    var sl7 = sl.slice(-7), en7 = en.slice(-7);
    var wt = S.metrics.filter(function (m) { return m.weight; }).map(function (m) { return [shortLab(m.d), m.weight]; });
    var wk = weekKey(new Date()), rv = S.weekly[wk] || {};
    var fmtN = function (v) { return String(v).replace(".", LANG === "fr" ? "," : "."); };
    var html = '<header class="top"><div><h1>' + t("tab_progress") + "</h1></div></header>" +
      '<section class="card"><h2>' + t("prog_week") + '</h2><div class="grid3"><div class="stat"><b>' + streak() + '</b><span>' + t("streak") + '</span></div><div class="stat"><b>' + fmtN(avg(sl7)) + '</b><span>' + t("prog_sleep") + '</span></div><div class="stat"><b>' + fmtN(avg(en7)) + '</b><span>' + t("prog_energy") + ' /5</span></div></div><p class="eyebrow" style="margin:16px 0 0">' + t("prog_habits") + '</p><div class="bars">' + bars + "</div></section>" +
      '<section class="card"><h2>' + t("prog_weight") + " (" + t("kg") + ")</h2>" + lineChart(wt, { label: t("prog_weight") }) + "</section>" +
      '<section class="card"><h2>' + t("prog_sleep") + "</h2>" + lineChart(sl, { label: t("prog_sleep"), min: 5, max: 9 }) + "</section>" +
      '<section class="card"><h2>' + t("prog_energy") + "</h2>" + lineChart(en, { label: t("prog_energy"), min: 1, max: 5 }) + "</section>" +
      '<section class="card"><div class="row between"><h2 style="margin:0">' + t("prog_photos") + '</h2><button class="icon-btn" data-addphoto aria-label="' + t("add_photo") + '">' + ic("plus") + '</button></div><div class="photos" id="ph" style="margin-top:12px"></div><button class="btn btn-ghost" id="cmp" style="margin-top:12px" hidden>' + t("compare") + '</button><div class="compare" id="cmpv" hidden></div></section>' +
      '<section class="card"><h2>' + t("review_t") + '</h2><p class="small muted" style="margin:0 0 12px">' + t("review_s") + '</p><label class="field"><span>' + t("r_wins") + '</span><textarea id="r-wins">' + esc(rv.wins || "") + '</textarea></label><label class="field" style="margin-top:10px"><span>' + t("r_hard") + '</span><textarea id="r-hard">' + esc(rv.hard || "") + '</textarea></label><label class="field" style="margin-top:10px"><span>' + t("r_int") + '</span><textarea id="r-int">' + esc(rv.int || "") + '</textarea></label><label class="field" style="margin-top:10px"><span>' + t("r_score") + '</span><input type="number" id="r-score" min="1" max="10" value="' + (rv.score || "") + '"></label><button class="btn btn-gold" id="r-save" style="margin-top:14px">' + t("save") + "</button></section>";
    el.innerHTML = html;
    el.querySelector("[data-addphoto]").addEventListener("click", function () { photoSheet(function () { viewProgress(el); }); });
    el.querySelector("#r-save").addEventListener("click", function () {
      S.weekly[wk] = { wins: el.querySelector("#r-wins").value.trim(), hard: el.querySelector("#r-hard").value.trim(), int: el.querySelector("#r-int").value.trim(), score: Math.max(0, Math.min(10, +el.querySelector("#r-score").value || 0)) };
      save(); toast(t("r_saved"));
    });
    pAll().then(function (all) {
      var ph = all.filter(function (p) { return p.kind === "progress"; }).sort(function (a, b) { return a.d < b.d ? -1 : 1; }), box = el.querySelector("#ph"), sel = [];
      if (!ph.length) { box.outerHTML = '<p class="empty">' + t("empty") + "</p>"; return; }
      box.innerHTML = ph.map(function (p) { return '<button data-pid="' + p.id + '"><img src="' + p.data + '" alt=""><small>' + shortLab(p.d) + "</small></button>"; }).join("");
      var cmp = el.querySelector("#cmp"), cv = el.querySelector("#cmpv");
      cmp.hidden = ph.length < 2; cmp.textContent = t("compare_pick");
      box.addEventListener("click", function (e) {
        var b = e.target.closest("[data-pid]"); if (!b) return; var id = b.dataset.pid, j = sel.indexOf(id);
        if (j > -1) sel.splice(j, 1); else { sel.push(id); if (sel.length > 2) sel.shift(); }
        box.querySelectorAll("[data-pid]").forEach(function (x) { x.classList.toggle("sel", sel.indexOf(x.dataset.pid) > -1); });
        cmp.textContent = sel.length === 2 ? t("compare") : t("compare_pick");
      });
      cmp.addEventListener("click", function () {
        if (sel.length !== 2) return;
        var pics = ph.filter(function (p) { return sel.indexOf(p.id) > -1; });
        cv.innerHTML = pics.map(function (p) { return '<div><img src="' + p.data + '" alt=""><div class="small muted" style="text-align:center">' + fmtDay(p.d) + "</div></div>"; }).join(""); cv.hidden = false;
      });
    });
  }

  /* ---------- Learn ---------- */
  function viewLearn(el) {
    var L = C.lessons[LANG], ed = S.profile.edition || "men";
    el.innerHTML = '<header class="top"><div><h1>' + t("tab_learn") + '</h1><div class="sub" style="text-transform:none">' + t("learn_s") + "</div></div></header>" +
      L.map(function (l, i) { return '<button class="lesson" data-l="' + i + '"><span class="num">' + (i + 1) + "</span><span><small>" + esc(l.s) + "</small><b>" + esc(l.t) + "</b></span>" + (S.read[i] ? '<span class="ok">' + ic("check").replace("<svg", '<svg style="width:20px;height:20px;stroke:#dcc27c;fill:none;stroke-width:2.2"') + "</span>" : '<span class="muted">' + ic("chev").replace("<svg", '<svg style="width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:1.8"') + "</span>") + "</button>"; }).join("");
    el.querySelectorAll("[data-l]").forEach(function (b) {
      b.addEventListener("click", function () {
        var i = +b.dataset.l, l = L[i];
        sheet('<span class="eyebrow">' + esc(l.s) + "</span><h2>" + esc(l.t) + '</h2><div class="reader">' + l[ed].map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + '<p class="eyebrow" style="margin:18px 0 10px">' + t("this_week") + "</p><ul>" + l.act.map(function (a) { return "<li>" + esc(a) + "</li>"; }).join("") + '</ul></div><button class="btn btn-gold" style="margin-top:20px" data-read>' + (S.read[i] ? t("read") + " ✓" : t("mark_read")) + "</button>", function (s, close) {
          s.querySelector("[data-read]").addEventListener("click", function () { S.read[i] = 1; save(); close(); viewLearn(el); });
        });
      });
    });
  }

  /* ---------- Profile ---------- */
  function viewMe(el) {
    var p = S.profile;
    var last = S.lastSync ? new Date(S.lastSync).toLocaleString(LANG === "fr" ? "fr-FR" : "en-GB", { dateStyle: "short", timeStyle: "short" }) : t("me_never");
    el.innerHTML = '<header class="top"><div><h1>' + esc(p.name) + '</h1><div class="sub" style="text-transform:none">' + t("ed_" + p.edition) + " · " + t("g_" + p.goal) + '</div></div><span class="avatar">' + esc((p.name || "?").charAt(0).toUpperCase()) + "</span></header>" +
      '<section class="card"><h2>' + t("me_share") + '</h2><div class="toggle" style="margin:0;border:0;padding:0;background:none"><div><b>' + t("share_label") + "</b><small>" + t("share_desc") + '</small></div><label class="switch"><input type="checkbox" id="share"' + (S.share ? " checked" : "") + '><i></i></label></div><p class="small muted" style="margin:10px 0 0"><span class="status-dot ' + (S.share ? "on" : "") + '"></span>' + t(S.share ? "sync_on" : "sync_off") + (S.share ? " · " + t("me_last_sync") + " : " + last : "") + (syncState ? " · " + t("sync_err") : "") + "</p></section>" +
      '<section class="card"><h2>' + t("voice_t") + '</h2><div class="toggle" style="margin:0;border:0;padding:0;background:none"><div><b>' + t("voice_label") + "</b><small>" + t("voice_desc") + '</small></div><label class="switch"><input type="checkbox" id="voice"' + (S.voice ? " checked" : "") + '><i></i></label></div>' + (S.voice ? '<button class="btn btn-ghost" id="voice-test" style="margin-top:12px">' + t("voice_test") + "</button>" : "") + "</section>" +
      remCard() +
      guideCard("g_alarm") + guideCard("g_screen") +
      '<section class="card"><h2>' + t("me_profile") + '</h2><label class="field"><span>' + t("ob1_p") + '</span><input class="input" id="p-name" maxlength="30" value="' + esc(p.name) + '"></label><div class="field" style="margin-top:10px"><span>' + t("ob2_t") + "</span>" + chips("ed", [["women", t("ed_women")], ["men", t("ed_men")]], p.edition) + '</div><div class="field" style="margin-top:10px"><span>' + t("ob3_t") + "</span>" + chips("goal", ["energy", "fat", "strength", "sleep", "balance"].map(function (g) { return [g, t("g_" + g)]; }), p.goal) + '</div><div class="grid2" style="margin-top:10px"><label class="field"><span>' + t("wake") + '</span><input type="time" id="p-wake" value="' + (p.wake || "07:00") + '"></label><label class="field"><span>' + t("bed") + '</span><input type="time" id="p-bed" value="' + (p.bed || "23:00") + '"></label></div><label class="field" style="margin-top:10px"><span>' + t("water_t") + " (" + t("glasses") + ')</span><input type="number" id="p-water" min="4" max="16" value="' + (p.water || 8) + '"></label><div class="field" style="margin-top:10px"><span>' + t("me_lang") + "</span>" + chips("lang", [["fr", "Français"], ["en", "English"]], LANG) + '</div><button class="btn btn-gold" id="p-save" style="margin-top:14px">' + t("save") + "</button></section>" +
      '<section class="card list-links"><a href="https://wa.me/33613796962" target="_blank" rel="noopener"><span>' + t("me_contact") + " · WhatsApp FR</span>" + ic("wa") + '</a><a href="https://wa.me/12405360842" target="_blank" rel="noopener"><span>' + t("me_contact") + " · WhatsApp US</span>" + ic("wa") + '</a><a href="mailto:innekenji@gmail.com"><span>' + t("me_contact") + " · innekenji@gmail.com</span>" + ic("mail") + "</a></section>" +
      '<section class="card"><h2>' + t("me_install") + '</h2><p class="small muted" style="margin:0">' + t("me_install_d") + "</p></section>" +
      '<section class="card"><h2>' + t("me_backup") + '</h2><div class="fab-row"><button class="btn btn-ghost" id="exp">' + t("me_export") + '</button><label class="btn btn-ghost">' + t("me_import") + '<input type="file" accept="application/json,.json" hidden id="imp"></label></div><button class="btn btn-danger" id="reset" style="margin-top:12px">' + t("me_reset") + "</button></section>" +
      '<p class="small muted" style="text-align:center;margin:18px 0 0">' + t("me_disclaimer") + "<br>INNÉ · " + esc((S.auth && S.auth.code) || "") + "</p>";
    bindChips(el);
    bindRem(el, function () { viewMe(el); });
    el.querySelector("#voice").addEventListener("change", function (e) { S.voice = e.target.checked; save(true); if (S.voice) say("test"); viewMe(el); });
    var vt = el.querySelector("#voice-test"); if (vt) vt.addEventListener("click", function () { say("test"); });
    el.querySelector("#share").addEventListener("change", function (e) {
      S.share = e.target.checked; S.consentAt = S.share ? new Date().toISOString() : null; if (!S.share) S.up = {}; save(true);
      sync().then(function () { viewMe(el); }); viewMe(el);
    });
    el.querySelector("#p-save").addEventListener("click", function () {
      p.name = el.querySelector("#p-name").value.trim() || p.name; p.edition = chipVal(el, "ed") || p.edition; p.goal = chipVal(el, "goal") || p.goal;
      p.wake = el.querySelector("#p-wake").value || p.wake; p.bed = el.querySelector("#p-bed").value || p.bed; p.water = Math.max(4, Math.min(16, +el.querySelector("#p-water").value || 8));
      LANG = chipVal(el, "lang") || LANG; p.lang = LANG; save(); toast(t("saved")); render();
    });
    el.querySelector("#exp").addEventListener("click", function () {
      pAll().then(function (photos) {
        var data = JSON.stringify({ inne: 1, exported: new Date().toISOString(), state: Object.assign({}, S, { auth: null }), photos: photos });
        var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([data], { type: "application/json" })); a.download = "INNE-sauvegarde-" + dkey() + ".json"; document.body.appendChild(a); a.click(); a.remove();
      });
    });
    el.querySelector("#imp").addEventListener("change", function (e) {
      var f = e.target.files[0]; if (!f) return; var r = new FileReader();
      r.onload = function () {
        try {
          var j = JSON.parse(r.result); if (!j.inne || !j.state) throw 0;
          var auth = S.auth; S = Object.assign(blank(), j.state, { auth: auth }); save();
          Promise.all((j.photos || []).map(pPut)).then(function () { toast(t("me_imported")); render(); });
        } catch (x) { toast(t("me_bad_file")); }
      };
      r.readAsText(f);
    });
    el.querySelector("#reset").addEventListener("click", function () {
      if (window.confirm && !window.confirm(t("me_reset_q"))) return;
      var auth = S.auth; S = blank(); S.auth = auth; save(true);
      db().then(function (d) { d.transaction("photos", "readwrite").objectStore("photos").clear(); });
      sync(); obStep = 0; ob = {}; render();
    });
  }

  function guideCard(key) {
    var nm = esc(S.profile.name || "");
    return '<details class="card guide"><summary><h2>' + t(key + "_t") + "</h2>" + ic("chev") + "</summary><ol>" + t(key).map(function (x) { return "<li>" + x.replace("{name}", nm) + "</li>"; }).join("") + "</ol></details>";
  }

  /* ---------- voice coach (phone's built-in voice; Kenji's recordings in voice/<r>.mp3 take over when present) ---------- */
  function voiceText(r) {
    var p = S.profile, d = day(dkey()), R = remState(), at = R[r] ? R[r].at : new Date().getHours() * 60;
    var hh = Math.floor(at / 60), mm = at % 60, hl = LANG === "fr" ? hh + " heures" + (mm ? " " + mm : "") : hh + (mm ? ":" + String(mm).padStart(2, "0") : " o'clock");
    return tpl(t("vm_" + r), { name: p.name || "", w: d.w || 0, t: p.water || 8, h: hl }).replace(/^\s*[,.]\s*/, "").replace(/ ,/g, ",");
  }
  function pickVoice() {
    if (!("speechSynthesis" in window)) return null;
    var vs = speechSynthesis.getVoices(), lg = LANG === "fr" ? "fr" : "en";
    var mine = vs.filter(function (v) { return (v.lang || "").toLowerCase().indexOf(lg) === 0; });
    var pref = /Amélie|Amelie|Audrey|Aurélie|Thomas|Marie|Google français|Denise|Samantha|Daniel|Google UK|Google US/i;
    return mine.filter(function (v) { return pref.test(v.name); })[0] || mine.filter(function (v) { return /fr-FR|en-GB|en-US/i.test(v.lang); })[0] || mine[0] || null;
  }
  function speakTTS(text) {
    if (!("speechSynthesis" in window)) { toast(t("voice_none")); return; }
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text), v = pickVoice();
      if (v) u.voice = v; u.lang = v ? v.lang : (LANG === "fr" ? "fr-FR" : "en-GB"); u.rate = 0.95; u.pitch = 1;
      speechSynthesis.speak(u);
    } catch (e) {}
  }
  function speak(r, text) {
    // a recording by Kenji (voice/<r>.mp3) is used first when it exists
    var a = new Audio("voice/" + r + ".mp3");
    a.addEventListener("error", function () { speakTTS(text); }, { once: true });
    var pr = a.play(); if (pr && pr.catch) pr.catch(function (e) { if (e && e.name === "NotAllowedError") return; speakTTS(text); });
  }
  function say(r) {
    var text = voiceText(r);
    var old = document.querySelector(".voice-card"); if (old) old.remove();
    var box = document.createElement("div"); box.className = "voice-card"; box.setAttribute("role", "dialog");
    box.innerHTML = '<div class="vc-in"><span class="vc-ic">' + ic("bell") + '</span><p>' + esc(text) + '</p><div class="fab-row"><button class="btn btn-ghost" data-v="again">' + t("voice_listen") + '</button><button class="btn btn-gold" data-v="ok">' + t("voice_ok") + "</button></div></div>";
    document.body.appendChild(box);
    box.querySelector('[data-v="again"]').addEventListener("click", function () { speak(r, text); });
    box.querySelector('[data-v="ok"]').addEventListener("click", function () { try { speechSynthesis.cancel(); } catch (e) {} box.remove(); });
    speak(r, text);
  }
  function dueVoice() {
    var q = (location.search.match(/[?&]r=(morning|water1|water2|review)/) || [])[1];
    if (q && history.replaceState) history.replaceState(null, "", location.pathname);
    if (!S.voice || !S.profile.done) return;
    var R = remState(), now = new Date(), mins = now.getHours() * 60 + now.getMinutes(), today = dkey();
    S.spoken = S.spoken || {};
    var r = q;
    if (!r) REMS.forEach(function (x) { if (R[x] && R[x].on !== false && mins >= R[x].at && mins - R[x].at < 240 && S.spoken[x] !== today) r = x; });
    if (!r || (!q && S.spoken[r] === today)) return;
    S.spoken[r] = today; save(true);
    if ("speechSynthesis" in window && speechSynthesis.getVoices().length === 0) speechSynthesis.onvoiceschanged = function () { speechSynthesis.onvoiceschanged = null; };
    setTimeout(function () { say(r); }, 400);
  }

  /* ---------- reminders (Web Push) ---------- */
  var REMS = ["morning", "water1", "water2", "review"];
  function hm(m) { return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); }
  function toMin(s) { var a = String(s || "07:00").split(":"); return (+a[0] || 0) * 60 + (+a[1] || 0); }
  function remState() {
    if (!S.rem) S.rem = { on: false, morning: { on: true, at: toMin(S.profile.wake || "07:00") }, water1: { on: true, at: 12 * 60 + 30 }, water2: { on: true, at: 17 * 60 }, review: { on: true, at: 20 * 60 } };
    return S.rem;
  }
  var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var standalone = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
  var remMsg = "";
  function remCard() {
    var R = remState(), html = '<section class="card rem"><div class="row between"><h2 style="margin:0">' + t("rem_t") + "</h2>" + '<span class="bell">' + ic("bell") + "</span></div>" + '<p class="small muted" style="margin:6px 0 12px">' + t("rem_s") + "</p>";
    if (!R.on) {
      if (isIOS && !standalone) html += '<p class="small hint">' + t("rem_ios") + "</p>";
      html += '<button class="btn btn-gold" id="rem-on">' + t("rem_enable") + "</button>";
    } else {
      REMS.forEach(function (r) {
        html += '<div class="rem-row' + (R[r].on ? "" : " off") + '"><div class="row between"><div><b>' + t("rem_" + r) + "</b><small>" + t("rem_" + r + "_d") + '</small></div><div class="row" style="gap:12px"><output id="o-' + r + '">' + hm(R[r].at) + '</output><label class="switch"><input type="checkbox" data-ron="' + r + '"' + (R[r].on ? " checked" : "") + "><i></i></label></div></div>" +
          '<input type="range" min="0" max="1435" step="5" value="' + R[r].at + '" data-rat="' + r + '" aria-label="' + esc(t("rem_" + r)) + '"' + (R[r].on ? "" : " disabled") + "></div>";
      });
      html += '<div class="fab-row" style="margin-top:12px"><button class="btn btn-ghost" id="rem-test">' + t("rem_test") + '</button><button class="btn btn-ghost" id="rem-off">' + t("rem_off") + "</button></div>";
    }
    if (remMsg) html += '<p class="small hint" style="margin-top:10px">' + remMsg + "</p>";
    return html + "</section>";
  }
  var remTimer = null;
  function remSave(sub) {
    if (!S.auth) return Promise.resolve();
    var R = remState(), body = { tz: (Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/Paris"), lang: LANG, name: S.profile.name || "", rem: {} };
    REMS.forEach(function (r) { body.rem[r] = R.on ? R[r] : { on: false, at: R[r].at }; });
    if (sub !== undefined) body.sub = sub;
    return fetch("/api/app/push", { method: "POST", headers: { "content-type": "application/json", "x-app-token": S.auth.token }, body: JSON.stringify(body) }).then(function (r) { if (!r.ok) throw 0; return r.json(); });
  }
  function b64key(s) { s = s.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; var raw = atob(s), a = new Uint8Array(raw.length); for (var i = 0; i < raw.length; i++) a[i] = raw.charCodeAt(i); return a; }
  function remEnable() {
    if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return Promise.reject(isIOS && !standalone ? "ios" : "unsupported");
    return Notification.requestPermission().then(function (perm) {
      if (perm !== "granted") throw "denied";
      return navigator.serviceWorker.ready;
    }).then(function (reg) {
      return fetch("/api/app/push-key").then(function (r) { return r.json(); }).then(function (j) {
        return reg.pushManager.getSubscription().then(function (old) { return old || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64key(j.key) }); });
      });
    }).then(function (sub) { S.rem.on = true; save(true); return remSave(sub.toJSON()); });
  }
  function bindRem(el, refresh) {
    var on = el.querySelector("#rem-on");
    if (on) on.addEventListener("click", function () {
      on.disabled = true; remMsg = "";
      remEnable().then(function () { toast(t("saved")); }).catch(function (e) { S.rem.on = false; save(true); remMsg = t(e === "ios" ? "rem_ios" : e === "denied" ? "rem_denied" : e === "unsupported" ? "rem_unsupported" : "rem_err"); }).then(refresh);
    });
    el.querySelectorAll("[data-rat]").forEach(function (r) {
      r.addEventListener("input", function () { el.querySelector("#o-" + r.dataset.rat).textContent = hm(+r.value); });
      r.addEventListener("change", function () { S.rem[r.dataset.rat].at = +r.value; save(true); clearTimeout(remTimer); remTimer = setTimeout(function () { remSave().catch(function () {}); }, 400); });
    });
    el.querySelectorAll("[data-ron]").forEach(function (c) {
      c.addEventListener("change", function () { S.rem[c.dataset.ron].on = c.checked; save(true); remSave().catch(function () {}); refresh(); });
    });
    var test = el.querySelector("#rem-test");
    if (test) test.addEventListener("click", function () {
      navigator.serviceWorker.ready.then(function (reg) { return reg.showNotification("INNÉ", { body: t("rem_test_body"), icon: "icons/icon-192.png", badge: "icons/icon-192.png", tag: "inne-test" }); }).catch(function () { toast(t("rem_err")); });
    });
    var off = el.querySelector("#rem-off");
    if (off) off.addEventListener("click", function () {
      S.rem.on = false; save(true); remMsg = "";
      var p = "serviceWorker" in navigator ? navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (s) { return s && s.unsubscribe(); }) : Promise.resolve();
      p.catch(function () {}).then(function () { return remSave(null); }).catch(function () {}).then(refresh);
    });
  }

  /* ---------- start ---------- */
  render();
  if (S.auth && !S.auth.revoked) dueVoice();
  if (S.auth && !S.auth.revoked) {
    fetch("/api/app/status", { headers: { "x-app-token": S.auth.token } }).then(function (r) { return r.json(); }).then(function (j) {
      if (j && j.revoked) { S.auth.revoked = true; save(true); render(); } else if (S.profile.done) sync();
    }).catch(function () {});
  }
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(function () {});
})();
