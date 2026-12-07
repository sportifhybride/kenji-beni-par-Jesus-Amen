/* INNÉ Coach Studio — inside the admin page (admin.html exposes window.ADM = { api, fmt }).
   Dashboard · Clients (training dossier, intake, health screening, workouts) · Programs (builder, validation,
   approval & publication, versions) · Exercise library (built-in + coach versions, photo frames) · Audit trail. */
(function () {
  "use strict";
  var A = null, LIB = null, META = null, CUSTOM = {}, CLIENTS = [], view = "dash", root = null;
  var DAYS = ["", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
  var PHASES = ["", "Fondation et stabilisation", "Endurance de force", "Développement musculaire", "Force maximale", "Puissance et performance"];
  var GOALS = [["foundation", "Fondation / bouger mieux"], ["tone", "Tonifier"], ["strength", "Force"], ["hypertrophy", "Masse musculaire"], ["endurance", "Endurance"], ["mobility", "Mobilité"], ["cardio", "Cardio"], ["health", "Santé et bien-être"], ["performance", "Performance sportive"]];
  var JOINTS = [["shoulder", "Épaule"], ["elbow", "Coude"], ["wrist", "Poignet"], ["neck", "Cou"], ["lowback", "Bas du dos"], ["hip", "Hanche"], ["knee", "Genou"], ["ankle", "Cheville"]];
  var STATUS = { draft: ["Brouillon", "wait"], review: ["À valider", "pending"], changes: ["Modifs demandées", "off"], published: ["Publié · actif", "share"], archived: ["Archivé", "noshare"] };
  var SCR = ["Problème cardiaque ou tension élevée", "Douleur thoracique", "Vertige / perte de connaissance (12 mois)", "Autre maladie chronique", "Médicaments pour maladie chronique", "Problème os / articulation / tissus mous", "Activité sous supervision médicale demandée", "Grossesse ou accouchement (< 6 mois)"];
  var LEVELS = ["", "Débutant", "Un peu d'expérience", "Régulier", "Confirmé", "Avancé"];
  var ERR = { name: "Le programme n'a pas de nom.", no_sessions: "Aucune séance.", no_client: "Aucun client choisi (ou coche « modèle »).", screening: "Questionnaire santé avec réponse(s) « oui » : confirme l'accord médical ou ta validation dans le dossier du client avant de publier." };

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function $(sel, sc) { return (sc || root).querySelector(sel); }
  function $$(sel, sc) { return Array.prototype.slice.call((sc || root).querySelectorAll(sel)); }
  function fmtD(iso) { try { return new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" }); } catch (e) { return iso || ""; } }
  function mmss(s) { s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }
  function uid() { return Math.random().toString(36).slice(2, 8); }
  function meta(k, v) { return META && META[k] && META[k][v] ? META[k][v][0] : v; }
  function exName(id) { var e = LIB && LIB[id]; return e ? e.n.fr || e.n.en : id; }
  function thumb(e, n) {
    if (!e) return "";
    if (e.img) return '<img src="/api/ex-img/' + e.id + "/1?v=" + (e.iv || 0) + '" alt="">';
    return window.INNE_FIG ? window.INNE_FIG.draw((e.poses || [])[n || 0], e.prop) : "";
  }
  function pill(st) { var s = STATUS[st] || [st, "noshare"]; return '<span class="pill ' + s[1] + '">' + s[0] + "</span>"; }
  function opts(list, v) { return list.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(v) === String(o[0]) ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join(""); }
  function toast(msg, bad) { var t = document.createElement("div"); t.className = "cs-toast" + (bad ? " bad" : ""); t.textContent = msg; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2600); }
  function api(p, o) { return A.api(p, o); }
  function post(p, b) { return api(p, { method: "POST", body: JSON.stringify(b || {}) }); }

  function loadLib(force) {
    if (LIB && !force) return Promise.resolve();
    return Promise.all([fetch("/app-data/exercises.json", { cache: "no-store" }).then(function (r) { return r.json(); }), api("/api/admin/studio/exercises")]).then(function (res) {
      META = res[0].meta; LIB = {}; CUSTOM = {};
      res[0].ex.forEach(function (e) { LIB[e.id] = e; });
      res[1].custom.forEach(function (e) { CUSTOM[e.id] = 1; LIB[e.id] = e; });
    });
  }
  function loadClients() { return api("/api/admin/app").then(function (d) { CLIENTS = d.clients || []; }); }
  function cname(id) { var c = CLIENTS.filter(function (x) { return x.id === id; })[0]; return c ? (c.name || c.label || c.code) : "—"; }

  /* ---------- shell ---------- */
  function load(sub, arg) {
    A = window.ADM; root = document.getElementById("view-studio");
    if (!root.dataset.ready) {
      root.dataset.ready = 1;
      root.innerHTML = '<div class="cs-nav">' + [["dash", "Tableau de bord"], ["clients", "Clients"], ["programs", "Programmes"], ["library", "Exercices"], ["audit", "Historique"]].map(function (x) { return '<button type="button" data-v="' + x[0] + '">' + x[1] + "</button>"; }).join("") + '</div><div id="cs-main"></div>';
      root.querySelector(".cs-nav").addEventListener("click", function (e) { var b = e.target.closest("[data-v]"); if (b) go(b.dataset.v); });
    }
    go(sub || view, arg);
  }
  function go(v, arg) {
    view = v;
    $$(".cs-nav button").forEach(function (b) { b.classList.toggle("on", b.dataset.v === v || (v === "editor" && b.dataset.v === "programs") || (v === "client" && b.dataset.v === "clients") || (v === "exedit" && b.dataset.v === "library")); });
    var m = $("#cs-main"); m.innerHTML = '<p class="empty">Chargement…</p>';
    window.scrollTo(0, 0);
    Promise.all([loadLib(), loadClients()]).then(function () {
      ({ dash: dash, clients: clients, client: client, programs: programs, editor: editor, library: library, exedit: exEdit, audit: audit }[v] || dash)(m, arg);
    }).catch(function (e) { if (e.message !== "auth") m.innerHTML = '<p class="err">Erreur de chargement (' + esc(e.message) + ").</p>"; });
  }

  /* ---------- dashboard ---------- */
  function dash(m) {
    api("/api/admin/studio/overview").then(function (o) {
      var k = function (n, l, v) { return '<div class="cs-kpi" ' + (v ? 'data-go="' + v + '"' : "") + "><b>" + n + "</b><span>" + l + "</span></div>"; };
      var html = '<section class="adm-card"><h2>Coach Studio</h2><p class="note">Ce qui demande ton attention aujourd\'hui. Aucun programme n\'arrive chez un client sans ta validation.</p><div class="cs-kpis">' +
        k(o.clients, "Clients actifs", "clients") + k(o.awaiting_program, "Profils reçus sans programme", "clients") + k(o.review, "Programmes à valider", "programs") + k(o.drafts + o.changes, "Brouillons / modifs", "programs") +
        k(o.published, "Programmes actifs", "programs") + k(o.workouts14, "Séances (14 j)") + k(o.pain14, "Séances avec douleur ≥ 4 (14 j)") + k(o.screening.length, "Questionnaires santé à vérifier", "clients") + "</div></section>";
      if (o.screening.length) html += '<section class="adm-card cs-alert"><h2>⚠︎ Sécurité : questionnaires santé</h2><p class="note">Réponse « oui » à au moins une question. Vérifie, demande un avis médical si nécessaire, puis confirme dans le dossier.</p>' + o.screening.map(function (c) { return '<div class="app-row"><b>' + esc(c.name || "Client " + c.id) + '</b><button class="btn btn-solid" data-client="' + c.id + '">Ouvrir le dossier</button></div>'; }).join("") + "</section>";
      if (o.reassess.length) html += '<section class="adm-card"><h2>Réévaluations à venir</h2>' + o.reassess.map(function (c) { return '<div class="app-row"><span><b>' + esc(c.name) + "</b> · " + fmtD(c.date) + (c.date < o.today ? ' <span class="pill off">en retard</span>' : "") + '</span><button class="btn btn-ink" data-client="' + c.id + '">Dossier</button></div>'; }).join("") + "</section>";
      html += '<section class="adm-card"><h2>Activité récente</h2>' + (o.recent.length ? o.recent.map(function (r) {
        return '<div class="app-row"><span><b>' + esc(r.name || "—") + "</b> · " + esc(r.title || "Séance") + ' <span class="note">' + fmtD(r.ts) + " · " + mmss(r.dur) + " · " + (r.done || 0) + "/" + (r.total || 0) + " séries</span>" + (r.pain >= 4 ? ' <span class="pill off">douleur ' + r.pain + "/10</span>" : "") + (r.msg ? '<br><span class="note">« ' + esc(r.msg) + " »</span>" : "") + '</span><button class="btn btn-ink" data-client="' + r.client_id + '">Voir</button></div>';
      }).join("") : '<p class="empty">Aucune séance partagée pour l\'instant. Les séances apparaissent quand le client partage ses progrès avec toi.</p>') + "</section>";
      m.innerHTML = html;
      m.onclick = function (e) { var b = e.target.closest("[data-client]"); if (b) return go("client", +b.dataset.client); var g = e.target.closest("[data-go]"); if (g) go(g.dataset.go); };
    });
  }

  /* ---------- clients ---------- */
  function clients(m) {
    api("/api/admin/studio/programs").then(function (d) {
      var byClient = {}; d.programs.forEach(function (p) { if (p.client_id && p.status !== "archived") (byClient[p.client_id] = byClient[p.client_id] || []).push(p); });
      var list = CLIENTS.filter(function (c) { return !c.revoked && c.activated_at; });
      m.innerHTML = '<section class="adm-card"><h2>Clients — dossiers entraînement</h2><p class="note">Chaque client remplit son profil d\'entraînement et le questionnaire santé dans l\'appli (onglet Séances). Tu prépares ensuite son programme et tu le publies.</p>' +
        (list.length ? list.map(function (c) { var ps = byClient[c.id] || []; return '<div class="app-row"><span><b>' + esc(c.name || c.label || c.code) + '</b> <span class="note">' + esc(c.label && c.name ? c.label : "") + "</span><br>" + (ps.length ? ps.map(function (p) { return esc(p.name) + " " + pill(p.status); }).join(" · ") : '<span class="note">Pas de programme</span>') + (c.share ? "" : ' · <span class="note">ne partage pas ses séances</span>') + '</span><button class="btn btn-solid" data-client="' + c.id + '">Dossier</button></div>'; }).join("") : '<p class="empty">Aucun client actif. Crée des accès dans l\'onglet Appli.</p>') + "</section>";
      m.onclick = function (e) { var b = e.target.closest("[data-client]"); if (b) go("client", +b.dataset.client); };
    });
  }
  function client(m, id) {
    var c = CLIENTS.filter(function (x) { return x.id === id; })[0];
    if (!c) { m.innerHTML = '<p class="err">Client introuvable.</p>'; return; }
    api("/api/admin/app/" + id + "/studio").then(function (d) {
      var i = d.intake || {}, dos = d.dossier || {}, sc = (i.screen && i.screen.answers) || [], flags = (i.screen && i.screen.flags) || [];
      var html = '<button class="btn btn-ink cs-back" data-back>← Clients</button><section class="adm-card"><h2>' + esc(c.name || c.label || c.code) + "</h2>";
      if (!d.intake_at) html += '<p class="note">Ce client n\'a pas encore envoyé son profil d\'entraînement (appli → Séances → « Remplir mon profil »). Tu peux quand même préparer un programme.</p>';
      else {
        html += '<p class="note">Profil reçu le ' + fmtD(d.intake_at) + "</p><div class=\"cs-grid\">" +
          kv("Objectif", (GOALS.filter(function (g) { return g[0] === i.goal; })[0] || ["", i.goal])[1]) + kv("Expérience", LEVELS[i.level] || i.level) + kv("Fréquence", (i.freq || "—") + " séances / sem.") + kv("Durée", (i.dur || "—") + " min") +
          kv("Âge", i.age || "—") + kv("Activité", { low: "Plutôt assis", mid: "Modérée", high: "Très active" }[i.activity] || "—") + kv("Lieu", { home: "Maison", gym: "Salle", out: "Extérieur", mix: "Maison + salle" }[i.place] || "—") + kv("Matériel", (i.eq || []).map(function (q) { return meta("eq", q); }).join(", ") || "—") +
          kv("Zones à ménager", (i.restrict || []).map(function (j) { return meta("joints", j); }).join(", ") || "—") + kv("Blessures / opérations", i.injuries || "—") + kv("Douleurs actuelles", i.pain || "—") + kv("Préférences", i.prefs || "—") + "</div>" +
          '<h3 class="cs-h3">Questionnaire santé (inspiré du PAR-Q+)</h3><div class="cs-scr">' + SCR.map(function (q, n) { return '<div class="' + (sc[n] ? "yes" : "") + '"><span>' + (sc[n] ? "OUI" : "non") + "</span>" + esc(q) + "</div>"; }).join("") + "</div>" +
          (flags.length ? '<p class="cs-warn">⚠︎ ' + flags.length + " réponse(s) « oui ». Avant de publier un programme, vérifie la situation et, si nécessaire, demande l'accord d'un médecin. Puis coche la confirmation ci-dessous.</p>" : '<p class="ok">Aucune réponse « oui ».</p>');
      }
      html += "</section>";
      // coach dossier
      html += '<section class="adm-card"><h2>Dossier coach (privé)</h2><div class="cs-form">' +
        '<label>Objectif retenu<select id="d-goal">' + opts([["", "—"]].concat(GOALS), dos.goal || i.goal || "") + "</select></label>" +
        '<label>Niveau<select id="d-level">' + opts([1, 2, 3, 4, 5].map(function (n) { return [n, n + " · " + LEVELS[n]]; }), dos.level || i.level || 1) + "</select></label>" +
        '<label>Phase actuelle<select id="d-phase">' + opts([1, 2, 3, 4, 5].map(function (n) { return [n, n + " · " + PHASES[n]]; }), dos.phase || 1) + "</select></label>" +
        '<label>Prochaine réévaluation<input type="date" id="d-reassess" value="' + esc(dos.reassess || "") + '"></label></div>' +
        '<p class="cs-lab">Matériel validé</p>' + chips("d-eq", Object.keys(META.eq).map(function (q) { return [q, META.eq[q][0]]; }), dos.eq && dos.eq.length ? dos.eq : i.eq || []) +
        '<p class="cs-lab">Articulations à ménager (alerte à la publication)</p>' + chips("d-restrict", JOINTS, dos.restrict || i.restrict || []) +
        '<label>Informations santé / restrictions<textarea id="d-health">' + esc(dos.health || "") + "</textarea></label>" +
        '<label>Observations du coach<textarea id="d-notes">' + esc(dos.notes || "") + "</textarea></label>" +
        '<label class="cs-check"><input type="checkbox" id="d-cleared"' + (dos.cleared ? " checked" : "") + '> <span>J\'ai vérifié le questionnaire santé' + (flags.length ? " (accord médical obtenu ou situation compatible)" : "") + "</span></label>" +
        '<label>Note sur cette validation (ex. « certificat du Dr X du 03/12 »)<input type="text" id="d-cnote" value="' + esc(dos.cleared_note || "") + '"></label>' +
        '<button class="btn btn-solid" data-savedos>Enregistrer le dossier</button></section>';
      // programs
      html += '<section class="adm-card"><h2>Programmes</h2>' + (d.programs.length ? d.programs.map(function (p) { return '<div class="app-row"><span><b>' + esc(p.name) + "</b> " + pill(p.status) + ' <span class="note">v' + p.version + " · modifié le " + fmtD(p.updated_at) + '</span></span><button class="btn btn-ink" data-edit="' + p.id + '">Ouvrir</button></div>'; }).join("") : '<p class="empty">Aucun programme.</p>') +
        '<div class="acts"><button class="btn btn-solid" data-newprog>Nouveau programme vide</button><button class="btn btn-ink" data-fromtpl>À partir d\'un modèle</button></div></section>';
      // workouts
      html += '<section class="adm-card"><h2>Séances réalisées</h2>' + (c.share ? "" : '<p class="note">Ce client ne partage pas ses progrès : ses séances restent sur son téléphone.</p>') + (d.workouts.length ? d.workouts.map(woRow).join("") : '<p class="empty">Aucune séance reçue.</p>') + "</section>";
      m.innerHTML = html;
      bindChips(m);
      m.onclick = function (e) {
        var t = e.target;
        if (t.closest("[data-back]")) return go("clients");
        if (t.closest("[data-edit]")) return go("editor", t.closest("[data-edit]").dataset.edit);
        if (t.closest("[data-newprog]")) return go("editor", { client_id: id, goal: dos.goal || i.goal, level: dos.level || i.level, phase: dos.phase || 1 });
        if (t.closest("[data-fromtpl]")) return pickTemplate(id);
        if (t.closest("[data-wo]")) { var w = t.closest("[data-wo]"); w.classList.toggle("open"); return; }
        if (t.closest("[data-savedos]")) {
          var dossier = { goal: $("#d-goal").value, level: +$("#d-level").value, phase: +$("#d-phase").value, reassess: $("#d-reassess").value, eq: chipVal(m, "d-eq"), restrict: chipVal(m, "d-restrict"), health: $("#d-health").value, notes: $("#d-notes").value, cleared: $("#d-cleared").checked, cleared_note: $("#d-cnote").value };
          post("/api/admin/app/" + id + "/dossier", { dossier: dossier }).then(function () { toast("Dossier enregistré."); }).catch(function () { toast("Erreur.", true); });
        }
      };
    });
  }
  function kv(k, v) { return "<div><small>" + esc(k) + "</small><b>" + esc(v) + "</b></div>"; }
  function woRow(w) {
    var fb = w.fb || {}, r = w.ready || {};
    var sets = (w.sets || []).map(function (s) { return "<tr><td>" + esc(s.name) + (s.side ? " (" + s.side + ")" : "") + "</td><td>" + s.set + "/" + s.sets + "</td><td>" + (s.skipped ? "non fait" : s.target.sec ? (s.target.sec - (s.early || 0)) + " s / " + s.target.sec + " s" : (s.reps != null ? s.reps : "?") + " / " + s.target.reps) + "</td><td>" + esc(s.load || "") + "</td></tr>"; }).join("");
    var subs = (w.subs || []).map(function (s) { return exName(s.from) + " → " + exName(s.to); }).join(", ");
    return '<div class="cs-wo' + (fb.pain >= 4 || w.aborted === "red_flags" ? " pain" : "") + '" data-wo><div class="cs-wo-h"><b>' + esc(w.title) + "</b><span>" + fmtD(w.end) + " · " + mmss(w.dur) + " · " + w.done + "/" + w.total + " séries" + (fb.effort ? " · effort " + fb.effort + "/10" : "") + (fb.pain ? " · douleur " + fb.pain + "/10" + (fb.where ? " (" + esc(fb.where) + ")" : "") : "") + (w.aborted === "red_flags" ? " · ⚠︎ séance non faite : signes d'alerte (" + esc(fb.msg) + ")" : w.aborted ? " · arrêtée" : "") + "</span></div>" +
      '<div class="cs-wo-d"><p class="note">Avant : énergie ' + (r.energy || "–") + "/5 · sommeil " + (r.sleep || "–") + "/5 · courbatures " + (r.sore || "–") + "/5 · douleur " + (r.pain || 0) + "/10" + (w.opts && (w.opts.soft || w.opts.minus) ? " · version " + (w.opts.soft ? "douce" : "allégée") : "") + "</p>" +
      '<p class="note">Après : énergie ' + (fb.energy || "–") + "/5 · difficulté " + ({ easy: "trop facile", ok: "adaptée", hard: "trop dure" }[fb.diff] || "–") + " · confiance " + (fb.conf || "–") + "/5" + (w.prs && w.prs.length ? " · records : " + w.prs.map(function (p) { return esc(p.name) + " " + p.reps; }).join(", ") : "") + "</p>" +
      (fb.msg && !w.aborted ? '<p class="cs-msg">« ' + esc(fb.msg) + " »</p>" : "") + (subs ? '<p class="note">Remplacements : ' + esc(subs) + "</p>" : "") +
      (sets ? '<table class="codes"><tr><th>Exercice</th><th>Série</th><th>Réalisé / prévu</th><th>Charge</th></tr>' + sets + "</table>" : "") + "</div></div>";
  }
  function chips(name, list, val) { return '<div class="cs-chips" data-chips="' + name + '">' + list.map(function (o) { return '<button type="button" data-v="' + o[0] + '" class="' + ((val || []).indexOf(o[0]) >= 0 ? "on" : "") + '">' + esc(o[1]) + "</button>"; }).join("") + "</div>"; }
  function bindChips(sc) { $$("[data-chips]", sc).forEach(function (g) { g.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) b.classList.toggle("on"); }); }); }
  function chipVal(sc, name) { return $$('[data-chips="' + name + '"] button.on', sc).map(function (b) { return b.dataset.v; }); }
  function pickTemplate(clientId) {
    api("/api/admin/studio/programs").then(function (d) {
      var t = d.programs.filter(function (p) { return p.template; });
      modal("<h2>Choisir un modèle</h2>" + (t.length ? t.map(function (p) { return '<div class="app-row"><b>' + esc(p.name) + '</b><button class="btn btn-solid" data-tpl="' + p.id + '">Utiliser</button></div>'; }).join("") : '<p class="empty">Aucun modèle. Va dans Programmes → « Créer les modèles INNÉ ».</p>'), function (box, close) {
        box.onclick = function (e) { var b = e.target.closest("[data-tpl]"); if (!b) return; post("/api/admin/studio/programs/" + b.dataset.tpl + "/action", { action: "duplicate", client_id: clientId, name: t.filter(function (p) { return p.id === b.dataset.tpl; })[0].name + " — " + cname(clientId) }).then(function (r) { close(); go("editor", r.id); }); };
      });
    });
  }
  function modal(html, ready) {
    var bg = document.createElement("div"); bg.className = "cs-modal-bg"; bg.innerHTML = '<div class="cs-modal"><button class="cs-x" type="button" aria-label="Fermer">✕</button>' + html + "</div>";
    document.body.appendChild(bg);
    var close = function () { bg.remove(); };
    bg.addEventListener("click", function (e) { if (e.target === bg || e.target.closest(".cs-x")) close(); });
    if (ready) ready(bg.querySelector(".cs-modal"), close);
    return close;
  }

  /* ---------- programs ---------- */
  function programs(m) {
    api("/api/admin/studio/programs").then(function (d) {
      var groups = [["review", "À valider"], ["changes", "Modifications demandées"], ["draft", "Brouillons"], ["published", "Publiés (actifs chez le client)"], ["tpl", "Modèles"], ["archived", "Archivés"]];
      var html = '<section class="adm-card"><h2>Programmes</h2><p class="note">Cycle : brouillon → à valider → approuvé et publié. Modifier un programme publié crée un nouveau brouillon : le client garde la version validée jusqu\'à ta prochaine publication.</p><div class="acts"><button class="btn btn-solid" data-new>Nouveau programme</button><button class="btn btn-ink" data-newtpl>Nouveau modèle</button>' + (d.programs.some(function (p) { return p.template; }) ? "" : '<button class="btn btn-ink" data-seed>Créer les modèles INNÉ</button>') + "</div></section>";
      groups.forEach(function (g) {
        var ps = d.programs.filter(function (p) { return g[0] === "tpl" ? p.template && p.status !== "archived" : !p.template && p.status === g[0] || (g[0] === "archived" && p.template && p.status === "archived"); });
        if (!ps.length) return;
        html += '<section class="adm-card"><h2>' + g[1] + " (" + ps.length + ")</h2>" + ps.map(function (p) { return '<div class="app-row"><span><b>' + esc(p.name) + "</b> " + pill(p.status) + '<br><span class="note">' + (p.template ? "Modèle" : "Client : " + esc(p.cname || p.label || "—")) + " · v" + p.version + " · modifié le " + fmtD(p.updated_at) + (p.note ? " · « " + esc(p.note) + " »" : "") + '</span></span><button class="btn btn-solid" data-edit="' + p.id + '">Ouvrir</button></div>'; }).join("") + "</section>";
      });
      m.innerHTML = html;
      m.onclick = function (e) {
        var t = e.target;
        if (t.closest("[data-edit]")) return go("editor", t.closest("[data-edit]").dataset.edit);
        if (t.closest("[data-new]")) return go("editor", {});
        if (t.closest("[data-newtpl]")) return go("editor", { template: 1 });
        if (t.closest("[data-seed]")) { t.disabled = true; seedTemplates().then(function () { toast("Modèles créés."); go("programs"); }); }
      };
    });
  }
  function blankProgram(o) {
    o = o || {};
    return { id: null, name: "", client_id: o.client_id || null, template: o.template ? 1 : 0, status: "draft", version: 0,
      data: { goal: o.goal || "foundation", phase: o.phase || 1, level: o.level || 1, weeks: 4, start: "", focus: "", notes: "", private: "", progression: { type: "none", step: 1, every: 1 },
        sessions: [{ id: uid(), name: "Séance A", objective: "", instructions: "", days: [1, 4], blocks: [{ id: uid(), type: "warmup", kind: "circuit", rounds: 1, rest_ex: 10, rest_round: 0, items: [] }, { id: uid(), type: "main", kind: "straight", rounds: 1, rest_ex: 0, rest_round: 0, items: [] }, { id: uid(), type: "cooldown", kind: "straight", rounds: 1, rest_ex: 0, rest_round: 0, items: [] }] }] } };
  }
  function item(id, o) { var e = LIB[id] || { d: {} }; o = o || {}; return { ex: id, sets: o.sets || e.d.sets || 3, reps: o.reps != null ? o.reps : e.mode === "t" ? 0 : e.d.reps || 10, sec: o.sec != null ? o.sec : e.mode === "t" ? e.d.sec || 30 : 0, tempo: o.tempo != null ? o.tempo : e.d.tempo || "", rest: o.rest != null ? o.rest : e.d.rest || 60, load: o.load || "", rpe: o.rpe || "", note: o.note || "", side: !!e.uni }; }

  var P = null, versions = [], dirty = false;
  function editor(m, arg) {
    dirty = false;
    if (typeof arg === "string") {
      api("/api/admin/studio/programs/" + arg).then(function (d) { P = d.program; P.template = +P.template; versions = d.versions; draw(m); });
    } else { P = blankProgram(arg); versions = []; draw(m); }
  }
  function estSes(s) {
    var tot = 0;
    s.blocks.forEach(function (b) {
      var w = function (it) { var t = String(it.tempo || "").split("-").map(Number).reduce(function (a, x) { return a + (x || 0); }, 0) || 3; return (it.sec || (it.reps || 10) * t) * (it.side ? 2 : 1); };
      if (b.kind === "straight") b.items.forEach(function (it) { tot += it.sets * w(it) + Math.max(0, it.sets - 1) * it.rest + 25; });
      else { var per = b.items.reduce(function (a, it) { return a + w(it) + (b.rest_ex || 0); }, 0); tot += b.rounds * per + Math.max(0, b.rounds - 1) * (b.rest_round || 0) + 30; }
    });
    return Math.max(1, Math.round(tot / 60));
  }
  function volume(s) {
    var sets = 0, pat = {}, mus = {};
    s.blocks.forEach(function (b) { if (b.type !== "main") return; b.items.forEach(function (it) { var n = b.kind === "straight" ? it.sets : b.rounds, e = LIB[it.ex]; sets += n; if (e) { pat[e.pat] = (pat[e.pat] || 0) + n; (e.pm || []).forEach(function (x) { mus[x] = (mus[x] || 0) + n; }); } }); });
    return { sets: sets, pat: pat, mus: mus };
  }
  function draw(m) {
    var d = P.data, ro = P.status === "archived";
    var clientsOpt = [["", "— choisir —"]].concat(CLIENTS.filter(function (c) { return c.activated_at && !c.revoked; }).map(function (c) { return [c.id, c.name || c.label || c.code]; }));
    var html = '<button class="btn btn-ink cs-back" data-back>← Programmes</button>' +
      '<section class="adm-card cs-ed-head"><div class="cs-ed-title"><input type="text" id="p-name" placeholder="Nom du programme (ex. Fondation — 4 semaines)" value="' + esc(P.name) + '">' + pill(P.status) + (P.version ? ' <span class="note">version publiée : v' + P.version + "</span>" : "") + "</div>" +
      (P.note ? '<p class="cs-warn">Note : ' + esc(P.note) + "</p>" : "") +
      '<div class="cs-form">' +
      '<label class="cs-check"><input type="checkbox" id="p-tpl"' + (P.template ? " checked" : "") + "> <span>Modèle réutilisable (pas de client)</span></label>" +
      '<label>Client<select id="p-client"' + (P.template ? " disabled" : "") + ">" + opts(clientsOpt, P.client_id || "") + "</select></label>" +
      '<label>Objectif<select id="p-goal">' + opts(GOALS, d.goal) + "</select></label>" +
      '<label>Phase INNÉ<select id="p-phase">' + opts([1, 2, 3, 4, 5].map(function (n) { return [n, n + " · " + PHASES[n]]; }), d.phase) + "</select></label>" +
      '<label>Niveau<select id="p-level">' + opts([1, 2, 3, 4, 5].map(function (n) { return [n, n + " · " + LEVELS[n]]; }), d.level) + "</select></label>" +
      '<label>Durée (semaines)<input type="number" id="p-weeks" min="1" max="52" value="' + d.weeks + '"></label>' +
      '<label>Début (vide = jour de publication)<input type="date" id="p-start" value="' + esc(d.start || "") + '"></label>' +
      '<label>Progression<select id="p-prog">' + opts([["none", "Aucune automatique"], ["reps", "+ répétitions"], ["sec", "+ secondes"], ["sets", "+ séries"]], d.progression.type) + '</select></label><label>Pas<input type="number" id="p-step" min="0" max="20" value="' + d.progression.step + '"></label><label>Toutes les (semaines)<input type="number" id="p-every" min="1" max="8" value="' + d.progression.every + '"></label></div>' +
      '<label>Priorités de la phase (affiché au client, uniquement ce qui est justifié par son bilan)<textarea id="p-focus" placeholder="ex. Développer la stabilité du tronc, le contrôle de la hanche et la force du haut du dos.">' + esc(d.focus) + "</textarea></label>" +
      '<label>Message au client<textarea id="p-notes">' + esc(d.notes) + "</textarea></label>" +
      '<label>Notes privées (jamais envoyées au client)<textarea id="p-private">' + esc(d.private || "") + "</textarea></label></section>";
    d.sessions.forEach(function (s, si) {
      var v = volume(s);
      html += '<section class="adm-card cs-ses" data-si="' + si + '"><div class="cs-ses-h"><input type="text" class="s-name" value="' + esc(s.name) + '" placeholder="Nom de la séance"><span class="cs-est">≈ ' + estSes(s) + " min · " + v.sets + ' séries de travail</span><span class="cs-mini"><button data-sact="up" title="Monter">↑</button><button data-sact="down" title="Descendre">↓</button><button data-sact="dup" title="Dupliquer">⧉</button><button data-sact="del" title="Supprimer">✕</button></span></div>' +
        '<div class="cs-days">' + [1, 2, 3, 4, 5, 6, 7].map(function (n) { return '<label><input type="checkbox" class="s-day" value="' + n + '"' + (s.days.indexOf(n) >= 0 ? " checked" : "") + "> " + DAYS[n] + "</label>"; }).join("") + "</div>" +
        '<div class="cs-form two"><label>Objectif de la séance<input type="text" class="s-obj" value="' + esc(s.objective) + '"></label><label>Consignes du coach<input type="text" class="s-ins" value="' + esc(s.instructions) + '"></label></div>' +
        (Object.keys(v.pat).length ? '<p class="note">Volume par mouvement : ' + Object.keys(v.pat).map(function (k) { return meta("pat", k) + " " + v.pat[k]; }).join(" · ") + "</p>" : "");
      s.blocks.forEach(function (b, bi) {
        html += '<div class="cs-block t-' + b.type + '" data-bi="' + bi + '"><div class="cs-block-h"><select class="b-type">' + opts([["warmup", "Échauffement"], ["main", "Corps de séance"], ["cooldown", "Retour au calme"]], b.type) + '</select><select class="b-kind">' + opts([["straight", "Séries classiques"], ["superset", "Superset"], ["circuit", "Circuit"]], b.kind) + "</select>" +
          (b.kind !== "straight" ? '<label>Tours<input type="number" class="b-rounds" min="1" max="12" value="' + b.rounds + '"></label><label>Repos entre exos (s)<input type="number" class="b-rex" min="0" max="600" value="' + b.rest_ex + '"></label><label>Repos entre tours (s)<input type="number" class="b-rr" min="0" max="900" value="' + b.rest_round + '"></label>' : "") +
          '<span class="cs-mini"><button data-bact="up">↑</button><button data-bact="down">↓</button><button data-bact="del">✕</button></span></div>';
        b.items.forEach(function (it, ii) {
          var e = LIB[it.ex];
          html += '<div class="cs-item" data-ii="' + ii + '"><div class="cs-th">' + thumb(e) + '</div><div class="cs-item-m"><b>' + esc(e ? exName(it.ex) : "Exercice inconnu : " + it.ex) + "</b>" + (e && e.status === "draft" ? ' <span class="pill wait">brouillon</span>' : "") + '<div class="cs-pres">' +
            (b.kind === "straight" ? '<label>Séries<input type="number" data-f="sets" min="1" max="12" value="' + it.sets + '"></label>' : "") +
            '<label>Répét.<input type="number" data-f="reps" min="0" max="200" value="' + it.reps + '"></label><label>Durée (s)<input type="number" data-f="sec" min="0" max="3600" value="' + it.sec + '"></label><label>Tempo<input type="text" data-f="tempo" value="' + esc(it.tempo) + '" placeholder="3-1-1-0"></label>' +
            (b.kind === "straight" ? '<label>Repos (s)<input type="number" data-f="rest" min="0" max="900" value="' + it.rest + '"></label>' : "") +
            '<label>Charge<input type="text" data-f="load" value="' + esc(it.load) + '" placeholder="kg / élastique"></label><label>RPE/RIR<input type="text" data-f="rpe" value="' + esc(it.rpe) + '"></label><label class="cs-side"><input type="checkbox" data-f="side"' + (it.side ? " checked" : "") + "> par côté</label></div>" +
            '<input type="text" class="cs-note" data-f="note" value="' + esc(it.note) + '" placeholder="Consigne pour ce client (facultatif)"></div><span class="cs-mini v"><button data-iact="up">↑</button><button data-iact="down">↓</button><button data-iact="swap" title="Remplacer">⇄</button><button data-iact="dup" title="Dupliquer">⧉</button><button data-iact="del">✕</button></span></div>';
        });
        html += '<button class="btn btn-ink cs-add" data-add>+ Ajouter un exercice</button></div>';
      });
      html += '<div class="acts"><button class="btn btn-ink" data-addblock>+ Bloc</button></div></section>';
    });
    html += '<div class="acts"><button class="btn btn-ink" data-addses>+ Séance</button></div>';
    // actions
    html += '<section class="adm-card cs-actions"><h2>Validation et publication</h2><div id="cs-check"></div><div class="acts">' +
      (ro ? '<button class="btn btn-solid" data-act="restore">Restaurer en brouillon</button>' :
        '<button class="btn btn-solid" data-save>Enregistrer</button><button class="btn btn-ink" data-act="check">Vérifier</button>' + (P.status !== "review" ? '<button class="btn btn-ink" data-act="submit">Mettre « à valider »</button>' : '<button class="btn btn-ink" data-act="changes">Demander des modifications</button>') + (P.template ? "" : '<button class="btn btn-gold2" data-act="publish">Approuver et publier</button>') + '<button class="btn btn-ink" data-act="archive">Archiver</button>') +
      (P.id ? '<button class="btn btn-ink" data-dupto>Dupliquer…</button><button class="btn btn-ink" data-preview>Aperçu client</button><button class="btn btn-danger" data-act="delete">Supprimer</button>' : "") + "</div>" +
      (versions.length ? '<p class="note" style="margin-top:12px">Versions publiées : ' + versions.map(function (v) { return "v" + v.version + " (" + fmtD(v.created_at) + ")"; }).join(" · ") + "</p>" : "") + "</section>";
    m.innerHTML = html;
    m.oninput = function () { dirty = true; };
    m.onchange = onChange;
    m.onclick = onClick;
  }
  function collect() {
    var m = $("#cs-main"), d = P.data;
    P.name = $("#p-name").value.trim(); P.template = $("#p-tpl").checked ? 1 : 0; P.client_id = P.template ? null : (+$("#p-client").value || null);
    d.goal = $("#p-goal").value; d.phase = +$("#p-phase").value; d.level = +$("#p-level").value; d.weeks = +$("#p-weeks").value || 4; d.start = $("#p-start").value;
    d.progression = { type: $("#p-prog").value, step: +$("#p-step").value || 0, every: +$("#p-every").value || 1 };
    d.focus = $("#p-focus").value; d.notes = $("#p-notes").value; d.private = $("#p-private").value;
    $$(".cs-ses", m).forEach(function (sx) {
      var s = d.sessions[+sx.dataset.si];
      s.name = $(".s-name", sx).value; s.objective = $(".s-obj", sx).value; s.instructions = $(".s-ins", sx).value;
      s.days = $$(".s-day", sx).filter(function (x) { return x.checked; }).map(function (x) { return +x.value; });
      $$(".cs-block", sx).forEach(function (bx) {
        var b = s.blocks[+bx.dataset.bi];
        b.type = $(".b-type", bx).value; b.kind = $(".b-kind", bx).value;
        if ($(".b-rounds", bx)) { b.rounds = +$(".b-rounds", bx).value || 1; b.rest_ex = +$(".b-rex", bx).value || 0; b.rest_round = +$(".b-rr", bx).value || 0; }
        $$(".cs-item", bx).forEach(function (ix) {
          var it = b.items[+ix.dataset.ii];
          $$("[data-f]", ix).forEach(function (f) { var k = f.dataset.f; it[k] = f.type === "checkbox" ? f.checked : f.type === "number" ? +f.value || 0 : f.value; });
        });
      });
    });
  }
  function onChange(e) {
    var t = e.target;
    if (t.id === "p-tpl") { $("#p-client").disabled = t.checked; return; }
    if (t.classList.contains("b-kind") || t.classList.contains("b-type")) { collect(); var b = locate(t).b; if (b.kind !== "straight" && b.rounds < 2) { b.rounds = b.kind === "circuit" ? 3 : 3; b.rest_ex = b.kind === "circuit" ? 15 : 0; b.rest_round = 60; } draw($("#cs-main")); }
    if (t.dataset.f === "sets" || t.dataset.f === "reps" || t.dataset.f === "sec" || t.dataset.f === "rest") { collect(); $$(".cs-ses").forEach(function (sx) { var s = P.data.sessions[+sx.dataset.si], v = volume(s); $(".cs-est", sx).textContent = "≈ " + estSes(s) + " min · " + v.sets + " séries de travail"; }); }
  }
  function locate(t) {
    var sx = t.closest(".cs-ses"), bx = t.closest(".cs-block"), ix = t.closest(".cs-item");
    var s = sx ? P.data.sessions[+sx.dataset.si] : null, b = s && bx ? s.blocks[+bx.dataset.bi] : null, it = b && ix ? b.items[+ix.dataset.ii] : null;
    return { s: s, si: sx ? +sx.dataset.si : -1, b: b, bi: bx ? +bx.dataset.bi : -1, it: it, ii: ix ? +ix.dataset.ii : -1 };
  }
  function move(arr, i, dir) { var j = i + dir; if (j < 0 || j >= arr.length) return; var x = arr[i]; arr[i] = arr[j]; arr[j] = x; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function onClick(e) {
    var t = e.target, m = $("#cs-main");
    if (t.closest("[data-back]")) { if (dirty && !confirm("Quitter sans enregistrer ?")) return; return go("programs"); }
    var a;
    if ((a = t.closest("[data-sact],[data-bact],[data-iact]"))) {
      collect(); var L = locate(a), d = P.data, k = a.dataset.sact || a.dataset.bact || a.dataset.iact;
      if (a.dataset.sact) { if (k === "up") move(d.sessions, L.si, -1); if (k === "down") move(d.sessions, L.si, 1); if (k === "dup") { var c = clone(L.s); c.id = uid(); c.name += " (copie)"; d.sessions.splice(L.si + 1, 0, c); } if (k === "del" && confirm("Supprimer cette séance ?")) d.sessions.splice(L.si, 1); }
      if (a.dataset.bact) { if (k === "up") move(L.s.blocks, L.bi, -1); if (k === "down") move(L.s.blocks, L.bi, 1); if (k === "del" && confirm("Supprimer ce bloc ?")) L.s.blocks.splice(L.bi, 1); }
      if (a.dataset.iact) {
        if (k === "up") move(L.b.items, L.ii, -1); if (k === "down") move(L.b.items, L.ii, 1); if (k === "dup") L.b.items.splice(L.ii + 1, 0, clone(L.it)); if (k === "del") L.b.items.splice(L.ii, 1);
        if (k === "swap") return pickExercise(function (id) { var o = L.it; L.b.items[L.ii] = item(id, { sets: o.sets, rest: o.rest, note: o.note }); dirty = true; draw(m); }, LIB[L.it.ex] && LIB[L.it.ex].pat);
      }
      dirty = true; return draw(m);
    }
    if (t.closest("[data-add]")) { collect(); var L2 = locate(t); return pickExercise(function (id) { L2.b.items.push(item(id, L2.b.type !== "main" ? { sets: 1 } : null)); dirty = true; draw(m); }); }
    if (t.closest("[data-addblock]")) { collect(); locate(t).s.blocks.push({ id: uid(), type: "main", kind: "straight", rounds: 1, rest_ex: 0, rest_round: 0, items: [] }); dirty = true; return draw(m); }
    if (t.closest("[data-addses]")) { collect(); var n = P.data.sessions.length; P.data.sessions.push({ id: uid(), name: "Séance " + String.fromCharCode(65 + n), objective: "", instructions: "", days: [], blocks: [{ id: uid(), type: "warmup", kind: "circuit", rounds: 1, rest_ex: 10, rest_round: 0, items: [] }, { id: uid(), type: "main", kind: "straight", rounds: 1, rest_ex: 0, rest_round: 0, items: [] }, { id: uid(), type: "cooldown", kind: "straight", rounds: 1, rest_ex: 0, rest_round: 0, items: [] }] }); dirty = true; return draw(m); }
    if (t.closest("[data-save]")) return save().then(function () { toast("Enregistré."); });
    if (t.closest("[data-preview]")) { collect(); return preview(); }
    if (t.closest("[data-dupto]")) return dupTo();
    if ((a = t.closest("[data-act]"))) return action(a.dataset.act);
  }
  function save() {
    collect();
    if (!P.name) { toast("Donne un nom au programme.", true); return Promise.reject(new Error("name")); }
    return post("/api/admin/studio/programs", { id: P.id, name: P.name, client_id: P.client_id, template: P.template, data: P.data }).then(function (r) { P.id = r.id; P.status = r.status; dirty = false; return r; }).catch(function (e) { if (e.message !== "name") toast("Erreur d'enregistrement.", true); throw e; });
  }
  function action(act, extra) {
    if (act === "delete" && !confirm("Supprimer définitivement ce programme et ses versions ?")) return;
    var note = "";
    if (act === "changes") { note = prompt("Quelles modifications ?") || ""; }
    var pre = act === "delete" || act === "restore" ? Promise.resolve() : save();
    pre.then(function () {
      return post("/api/admin/studio/programs/" + P.id + "/action", Object.assign({ action: act, note: note }, extra || {}));
    }).then(function (r) {
      if (act === "delete") { toast("Programme supprimé."); return go("programs"); }
      if (r.check) return showCheck(r.check, act);
      if (act === "publish") toast("Publié (v" + r.version + "). Le client est prévenu.");
      else toast({ submit: "Mis « à valider ».", changes: "Modifications demandées.", archive: "Archivé.", restore: "Restauré." }[act] || "OK");
      go("editor", P.id);
    }).catch(function (e) { if (e.message !== "name" && e.message !== "auth") toast("Erreur : " + e.message, true); });
  }
  function showCheck(c, act) {
    var box = $("#cs-check");
    var W = { no_days: function (w) { return "« " + w.s + " » n'a aucun jour prévu (elle reste disponible, mais n'apparaît pas dans le calendrier)."; }, joint: function (w) { return w.ex + " sollicite une zone à ménager : " + w.j.map(function (j) { return meta("joints", j); }).join(", ") + "."; }, equipment: function (w) { return w.ex + " demande du matériel que le client n'a pas indiqué : " + w.eq.map(function (q) { return meta("eq", q); }).join(", ") + "."; }, impact: function (w) { return w.ex + " est à impact élevé pour un débutant."; }, level: function (w) { return w.ex + " est nettement au-dessus du niveau du client."; } };
    var errs = c.errors.map(function (e) { var p = e.split(":"); return ERR[p[0]] || ({ empty_session: "Séance sans exercice dans le corps de séance : ", unknown_ex: "Exercice inconnu : ", no_target: "Ni répétitions ni durée : ", draft_ex: "Exercice encore en brouillon : " }[p[0]] || e) + (p[1] ? p.slice(1).join(":") : ""); });
    var html = (errs.length ? '<div class="cs-err"><b>À corriger avant publication</b><ul>' + errs.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div>" : "") +
      (c.warnings.length ? '<div class="cs-warn"><b>Points de vigilance</b><ul>' + c.warnings.map(function (w) { return "<li>" + esc(W[w.k] ? W[w.k](w) : w.k) + "</li>"; }).join("") + "</ul></div>" : "") +
      (!errs.length && !c.warnings.length ? '<p class="ok">Tout est conforme. Tu peux publier.</p>' : "") +
      (!errs.length && c.warnings.length && act === "publish" ? '<label class="cs-check"><input type="checkbox" id="cs-ack"> <span>J\'ai vérifié ces points et je valide ce programme pour ce client.</span></label><button class="btn btn-gold2" data-ackpub>Publier quand même</button>' : "");
    box.innerHTML = html;
    var b = box.querySelector("[data-ackpub]");
    if (b) b.onclick = function (e) { e.stopPropagation(); if (!$("#cs-ack").checked) return toast("Coche la confirmation.", true); action("publish", { ack: true }); };
    box.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  function dupTo() {
    var list = [["", "— modèle (sans client) —"]].concat(CLIENTS.filter(function (c) { return c.activated_at && !c.revoked; }).map(function (c) { return [c.id, c.name || c.label || c.code]; }));
    modal('<h2>Dupliquer le programme</h2><label>Pour<select id="dup-c">' + opts(list, "") + '</select></label><label>Nom<input type="text" id="dup-n" value="' + esc(P.name + " (copie)") + '"></label><button class="btn btn-solid" data-go>Dupliquer</button>', function (box, close) {
      box.querySelector("[data-go]").onclick = function () {
        var cid = +box.querySelector("#dup-c").value || null;
        save().then(function () { return post("/api/admin/studio/programs/" + P.id + "/action", { action: "duplicate", client_id: cid, template: !cid, name: box.querySelector("#dup-n").value }); }).then(function (r) { close(); toast("Copie créée."); go("editor", r.id); });
      };
    });
  }
  function preview() {
    var html = "<h2>Aperçu : ce que verra le client</h2><p class=\"note\">" + esc(PHASES[P.data.phase]) + (P.data.focus ? " — " + esc(P.data.focus) : "") + "</p>";
    P.data.sessions.forEach(function (s) {
      html += '<h3 class="cs-h3">' + esc(s.name) + ' <span class="note">≈ ' + estSes(s) + " min · " + s.days.map(function (d) { return DAYS[d]; }).join(", ") + "</span></h3>";
      s.blocks.forEach(function (b) {
        if (!b.items.length) return;
        html += '<p class="cs-lab">' + { warmup: "Échauffement", main: "Corps de séance", cooldown: "Retour au calme" }[b.type] + (b.kind !== "straight" ? " · " + (b.kind === "circuit" ? "Circuit" : "Superset") + " · " + b.rounds + " tours" : "") + "</p>";
        b.items.forEach(function (it) { var e = LIB[it.ex]; html += '<div class="cs-pv"><div class="cs-th">' + thumb(e) + "</div><div><b>" + esc(exName(it.ex)) + "</b><br><span class=\"note\">" + (b.kind === "straight" ? it.sets + " × " : "") + (it.sec ? it.sec + " s" : it.reps + " répét.") + (it.side ? " par côté" : "") + (it.tempo ? " · tempo " + esc(it.tempo) : "") + (it.rest && b.kind === "straight" ? " · repos " + it.rest + " s" : "") + (it.load ? " · " + esc(it.load) : "") + "</span>" + (it.note ? "<br><i>" + esc(it.note) + "</i>" : "") + "</div></div>"; });
      });
    });
    modal(html);
  }

  /* ---------- exercise picker ---------- */
  function pickExercise(cb, pat) {
    var ids = Object.keys(LIB).filter(function (k) { return !LIB[k].deleted; });
    modal('<h2>Choisir un exercice</h2><div class="cs-filters"><input type="search" id="xp-q" placeholder="Rechercher…"><select id="xp-eq"><option value="">Tout matériel</option>' + Object.keys(META.eq).map(function (q) { return '<option value="' + q + '">' + META.eq[q][0] + "</option>"; }).join("") + '</select><select id="xp-pat"><option value="">Tous mouvements</option>' + Object.keys(META.pat).map(function (q) { return '<option value="' + q + '"' + (q === pat ? " selected" : "") + ">" + META.pat[q][0] + "</option>"; }).join("") + '</select><select id="xp-lvl"><option value="">Tous niveaux</option>' + [1, 2, 3, 4, 5].map(function (n) { return '<option value="' + n + '">Niveau ' + n + "</option>"; }).join("") + '</select></div><div class="cs-xgrid" id="xp-list"></div>', function (box, close) {
      function list() {
        var q = box.querySelector("#xp-q").value.toLowerCase(), eq = box.querySelector("#xp-eq").value, pt = box.querySelector("#xp-pat").value, lv = box.querySelector("#xp-lvl").value;
        box.querySelector("#xp-list").innerHTML = ids.filter(function (k) { var e = LIB[k]; return (!q || (e.n.fr + " " + e.n.en + " " + (e.alias || "")).toLowerCase().indexOf(q) >= 0) && (!eq || e.eq.indexOf(eq) >= 0) && (!pt || e.pat === pt) && (!lv || e.lvl === +lv); })
          .sort(function (a, b) { return LIB[a].lvl - LIB[b].lvl || exName(a).localeCompare(exName(b)); })
          .map(function (k) { var e = LIB[k]; return '<button type="button" class="cs-x-card" data-pick="' + k + '"><div class="cs-th">' + thumb(e) + "</div><b>" + esc(exName(k)) + "</b><small>" + meta("pat", e.pat) + " · niv. " + e.lvl + " · " + e.eq.map(function (q) { return meta("eq", q); }).join(", ") + "</small></button>"; }).join("") || '<p class="empty">Aucun résultat.</p>';
      }
      box.addEventListener("input", list); box.addEventListener("change", list); list();
      box.querySelector("#xp-list").addEventListener("click", function (e) { var b = e.target.closest("[data-pick]"); if (b) { close(); cb(b.dataset.pick); } });
      box.querySelector("#xp-q").focus();
    });
  }

  /* ---------- library ---------- */
  var libQ = { q: "", eq: "", pat: "" };
  function library(m) {
    var html = '<section class="adm-card"><h2>Bibliothèque d\'exercices (' + Object.keys(LIB).length + ')</h2><p class="note">Les illustrations dorées sont générées automatiquement. Tu peux les remplacer par tes propres photos (2 à 5 images par exercice, position de départ → fin). Toute modification crée ta version de l\'exercice ; « revenir à l\'original » la supprime.</p>' +
      '<div class="cs-filters"><input type="search" id="lb-q" placeholder="Rechercher…" value="' + esc(libQ.q) + '"><select id="lb-eq"><option value="">Tout matériel</option>' + Object.keys(META.eq).map(function (q) { return '<option value="' + q + '"' + (libQ.eq === q ? " selected" : "") + ">" + META.eq[q][0] + "</option>"; }).join("") + '</select><select id="lb-pat"><option value="">Tous mouvements</option>' + Object.keys(META.pat).map(function (q) { return '<option value="' + q + '"' + (libQ.pat === q ? " selected" : "") + ">" + META.pat[q][0] + "</option>"; }).join("") + '</select><button class="btn btn-solid" data-newex>Nouvel exercice</button></div><div class="cs-xgrid" id="lb-list"></div></section>';
    m.innerHTML = html;
    function list() {
      libQ = { q: $("#lb-q").value, eq: $("#lb-eq").value, pat: $("#lb-pat").value };
      var q = libQ.q.toLowerCase();
      $("#lb-list").innerHTML = Object.keys(LIB).filter(function (k) { var e = LIB[k]; return (!q || (e.n.fr + " " + e.n.en).toLowerCase().indexOf(q) >= 0) && (!libQ.eq || e.eq.indexOf(libQ.eq) >= 0) && (!libQ.pat || e.pat === libQ.pat); })
        .sort(function (a, b) { return (LIB[a].pat || "").localeCompare(LIB[b].pat || "") || LIB[a].lvl - LIB[b].lvl; })
        .map(function (k) { var e = LIB[k]; return '<button type="button" class="cs-x-card" data-ex="' + k + '"><div class="cs-th">' + thumb(e) + "</div><b>" + esc(exName(k)) + (CUSTOM[k] ? ' <span class="pill share">ta version</span>' : "") + (e.status === "draft" ? ' <span class="pill wait">brouillon</span>' : "") + "</b><small>" + meta("pat", e.pat) + " · niv. " + e.lvl + (e.img ? " · " + e.img + " photo(s)" : "") + "</small></button>"; }).join("");
    }
    m.oninput = list; m.onchange = list; list();
    m.onclick = function (e) { var b = e.target.closest("[data-ex]"); if (b) return go("exedit", b.dataset.ex); if (e.target.closest("[data-newex]")) go("exedit", null); };
  }
  function exEdit(m, id) {
    var isNew = !id, e = isNew ? { id: "", n: { fr: "", en: "" }, eq: ["none"], pat: "squat", pm: [], sm: [], lvl: 1, mode: "r", uni: false, d: { sets: 3, reps: 10, sec: 0, rest: 60, tempo: "" }, poses: ["stand", "stand"], prop: null, joints: [], impact: "low", why: {}, steps: { fr: [], en: [] }, cues: { fr: [], en: [] }, err: { fr: [], en: [] }, br: {}, safe: {}, reg: null, prog: null, goals: [], status: "draft" } : clone(LIB[id]);
    var two = function (k, lab, rows) { var v = e[k] || {}; return '<div class="cs-form two"><label>' + lab + " (FR)" + (rows ? '<textarea data-bi="' + k + '" data-l="fr">' + esc(v.fr || "") + "</textarea>" : '<input type="text" data-bi="' + k + '" data-l="fr" value="' + esc(v.fr || "") + '">') + "</label><label>" + lab + " (EN)" + (rows ? '<textarea data-bi="' + k + '" data-l="en">' + esc(v.en || "") + "</textarea>" : '<input type="text" data-bi="' + k + '" data-l="en" value="' + esc(v.en || "") + '">') + "</label></div>"; };
    var lines = function (k, lab) { var v = e[k] || {}; return '<div class="cs-form two"><label>' + lab + ' (FR, une ligne par point)<textarea data-ln="' + k + '" data-l="fr">' + esc((v.fr || []).join("\n")) + "</textarea></label><label>" + lab + ' (EN)<textarea data-ln="' + k + '" data-l="en">' + esc((v.en || []).join("\n")) + "</textarea></label></div>"; };
    var poseOpts = Object.keys((window.INNE_FIG || { poses: {} }).poses).sort().map(function (p) { return [p, p]; });
    var exOpts = [["", "—"]].concat(Object.keys(LIB).sort(function (a, b) { return exName(a).localeCompare(exName(b)); }).map(function (k) { return [k, exName(k)]; }));
    var html = '<button class="btn btn-ink cs-back" data-back>← Bibliothèque</button><section class="adm-card"><h2>' + (isNew ? "Nouvel exercice" : esc(exName(id))) + "</h2>" +
      (isNew ? '<label>Identifiant (minuscules, chiffres, _)<input type="text" id="x-id" placeholder="ex. squat_sumo_kb"></label>' : '<p class="note">ID : ' + esc(id) + " · version " + (e.v || 1) + (CUSTOM[id] ? " · ta version" : " · version INNÉ d'origine") + "</p>") +
      two("n", "Nom") +
      '<div class="cs-form"><label>Mouvement<select id="x-pat">' + opts(Object.keys(META.pat).map(function (k) { return [k, META.pat[k][0]]; }), e.pat) + '</select></label><label>Niveau<select id="x-lvl">' + opts([1, 2, 3, 4, 5].map(function (n) { return [n, n]; }), e.lvl) + '</select></label><label>Mode<select id="x-mode">' + opts([["r", "Répétitions"], ["t", "Durée"]], e.mode) + '</select></label><label>Impact<select id="x-imp">' + opts([["low", "Faible"], ["med", "Moyen"], ["high", "Élevé"]], e.impact) + '</select></label><label>Statut<select id="x-status">' + opts([["published", "Publié"], ["draft", "Brouillon (non utilisable)"]], e.status || "published") + '</select></label>' +
      '<label class="cs-check"><input type="checkbox" id="x-uni"' + (e.uni ? " checked" : "") + '> <span>Unilatéral (par côté)</span></label></div>' +
      '<p class="cs-lab">Prescription par défaut</p><div class="cs-form"><label>Séries<input type="number" id="x-sets" value="' + e.d.sets + '"></label><label>Répétitions<input type="number" id="x-reps" value="' + e.d.reps + '"></label><label>Durée (s)<input type="number" id="x-sec" value="' + e.d.sec + '"></label><label>Repos (s)<input type="number" id="x-rest" value="' + e.d.rest + '"></label><label>Tempo<input type="text" id="x-tempo" value="' + esc(e.d.tempo || "") + '"></label></div>' +
      '<p class="cs-lab">Matériel</p>' + chips("x-eq", Object.keys(META.eq).map(function (k) { return [k, META.eq[k][0]]; }), e.eq) +
      '<p class="cs-lab">Muscles principaux</p>' + chips("x-pm", Object.keys(META.mus).map(function (k) { return [k, META.mus[k][0]]; }), e.pm) +
      '<p class="cs-lab">Muscles secondaires</p>' + chips("x-sm", Object.keys(META.mus).map(function (k) { return [k, META.mus[k][0]]; }), e.sm) +
      '<p class="cs-lab">Articulations sollicitées</p>' + chips("x-joints", Object.keys(META.joints).map(function (k) { return [k, META.joints[k][0]]; }), e.joints) +
      '<p class="cs-lab">Objectifs</p>' + chips("x-goals", Object.keys(META.goals).map(function (k) { return [k, META.goals[k][0]]; }), e.goals) +
      '<div class="cs-form"><label>Version plus simple<select id="x-reg">' + opts(exOpts, e.reg || "") + '</select></label><label>Version plus difficile<select id="x-prog">' + opts(exOpts, e.prog || "") + "</select></label></div>" +
      two("why", "Pourquoi (objectif)", true) + lines("steps", "Exécution") + lines("cues", "Points clés") + lines("err", "Erreurs fréquentes") + two("br", "Respiration") + two("safe", "Sécurité", true) +
      '<label>Références scientifiques<textarea id="x-refs">' + esc(e.refs || "") + "</textarea></label>" +
      '<p class="cs-lab">Illustrations</p><div class="cs-form"><label>Position de départ<select id="x-p1">' + opts(poseOpts, e.poses[0]) + '</select></label><label>Position de fin<select id="x-p2">' + opts(poseOpts, e.poses[1]) + '</select></label></div><div class="cs-figs" id="x-figs"></div>' +
      (isNew ? "" : '<p class="cs-lab">Tes photos (remplacent les illustrations, fond vert foncé conseillé)</p><div class="cs-photos" id="x-photos"></div>') +
      '<div class="acts"><button class="btn btn-solid" data-savex>Enregistrer</button>' + (!isNew && CUSTOM[id] ? '<button class="btn btn-danger" data-revert>' + (window.__builtin && window.__builtin[id] ? "Revenir à l'original" : "Supprimer") + "</button>" : "") + "</div></section>";
    m.innerHTML = html; bindChips(m);
    function figs() { $("#x-figs").innerHTML = window.INNE_FIG ? window.INNE_FIG.draw($("#x-p1").value, e.prop) + window.INNE_FIG.draw($("#x-p2").value, e.prop) : ""; }
    function photos() {
      if (isNew) return;
      var n = e.img || 0, h = "";
      for (var i = 1; i <= n; i++) h += '<div class="cs-ph"><img src="/api/ex-img/' + id + "/" + i + "?v=" + (e.iv || 0) + '" alt=""><button data-delph="' + i + '">Retirer</button></div>';
      if (n < 5) h += '<label class="cs-ph add">+ Photo ' + (n + 1) + '<input type="file" accept="image/*" hidden data-upph="' + (n + 1) + '"></label>';
      $("#x-photos").innerHTML = h;
    }
    figs(); photos();
    m.onchange = function (ev) {
      if (ev.target.id === "x-p1" || ev.target.id === "x-p2") figs();
      var up = ev.target.dataset && ev.target.dataset.upph;
      if (up && ev.target.files[0]) resize(ev.target.files[0], 1080).then(function (data) { return api("/api/admin/studio/exercises/" + id + "/img/" + up, { method: "PUT", body: JSON.stringify({ data: data }) }); }).then(function (r) { e.img = r.img; e.iv = r.iv; LIB[id].img = r.img; LIB[id].iv = r.iv; CUSTOM[id] = 1; photos(); toast("Photo ajoutée."); }).catch(function () { toast("Envoi impossible.", true); });
    };
    m.onclick = function (ev) {
      var t = ev.target;
      if (t.closest("[data-back]")) return go("library");
      if (t.dataset.delph) return post("/api/admin/studio/exercises/" + id + "/img/" + t.dataset.delph + "/delete").then(function (r) { e.img = r.img; e.iv = r.iv; LIB[id].img = r.img; LIB[id].iv = r.iv; photos(); });
      if (t.closest("[data-revert]")) { if (!confirm("Supprimer ta version de cet exercice (et ses photos) ?")) return; return post("/api/admin/studio/exercises/" + id + "/delete").then(function () { return loadLib(true); }).then(function () { toast("Fait."); go("library"); }); }
      if (t.closest("[data-savex]")) {
        var nid = isNew ? ($("#x-id").value || "").trim().toLowerCase() : id;
        if (!/^[a-z0-9_]{2,40}$/.test(nid)) return toast("Identifiant invalide.", true);
        if (isNew && LIB[nid]) return toast("Cet identifiant existe déjà.", true);
        var out = clone(e);
        $$("[data-bi]", m).forEach(function (f) { out[f.dataset.bi] = out[f.dataset.bi] || {}; out[f.dataset.bi][f.dataset.l] = f.value.trim(); });
        $$("[data-ln]", m).forEach(function (f) { out[f.dataset.ln] = out[f.dataset.ln] || {}; out[f.dataset.ln][f.dataset.l] = f.value.split("\n").map(function (x) { return x.trim(); }).filter(Boolean); });
        out.pat = $("#x-pat").value; out.lvl = +$("#x-lvl").value; out.mode = $("#x-mode").value; out.impact = $("#x-imp").value; out.status = $("#x-status").value; out.uni = $("#x-uni").checked;
        out.d = { sets: +$("#x-sets").value || 1, reps: +$("#x-reps").value || 0, sec: +$("#x-sec").value || 0, rest: +$("#x-rest").value || 0, tempo: $("#x-tempo").value.trim() };
        out.eq = chipVal(m, "x-eq"); out.pm = chipVal(m, "x-pm"); out.sm = chipVal(m, "x-sm"); out.joints = chipVal(m, "x-joints"); out.goals = chipVal(m, "x-goals");
        out.reg = $("#x-reg").value || null; out.prog = $("#x-prog").value || null; out.refs = $("#x-refs").value; out.poses = [$("#x-p1").value, $("#x-p2").value];
        if (!out.n.fr && !out.n.en) return toast("Donne un nom.", true);
        api("/api/admin/studio/exercises/" + nid, { method: "PUT", body: JSON.stringify({ data: out }) }).then(function (r) { LIB[nid] = r.ex; CUSTOM[nid] = 1; toast("Exercice enregistré."); go("exedit", nid); }).catch(function () { toast("Erreur.", true); });
      }
    };
  }
  function resize(file, max) {
    return new Promise(function (res, rej) {
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () { var s = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement("canvas"); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL("image/jpeg", 0.85)); };
      img.onerror = rej; img.src = url;
    });
  }

  /* ---------- audit ---------- */
  function audit(m) {
    api("/api/admin/studio/audit").then(function (d) {
      var L = { "program.create": "Programme créé", "program.save": "Programme enregistré", "program.submit": "Mis à valider", "program.changes": "Modifications demandées", "program.publish": "Approuvé et publié", "program.archive": "Archivé", "program.restore": "Restauré", "program.delete": "Supprimé", "program.duplicate": "Dupliqué", "exercise.save": "Exercice enregistré", "exercise.image": "Photo d'exercice", "exercise.revert": "Exercice remis à l'original", "exercise.delete": "Exercice supprimé", "intake.received": "Profil client reçu", "dossier.save": "Dossier client enregistré" };
      m.innerHTML = '<section class="adm-card"><h2>Historique des actions</h2><table class="codes"><tr><th>Date</th><th>Action</th><th>Référence</th><th>Détail</th></tr>' + d.audit.map(function (a) { return "<tr><td>" + esc(A.fmt(a.ts)) + "</td><td>" + esc(L[a.action] || a.action) + "</td><td>" + esc(a.ref || "") + "</td><td>" + esc(a.detail || "") + "</td></tr>"; }).join("") + "</table></section>";
    });
  }

  /* ---------- INNÉ starter templates ---------- */
  function seedTemplates() {
    var S = function (name, obj, days, warm, main, cool) {
      return { id: uid(), name: name, objective: obj, instructions: "", days: days, blocks: [
        { id: uid(), type: "warmup", kind: "circuit", rounds: 1, rest_ex: 10, rest_round: 0, items: warm.map(function (x) { return item(x[0], { sets: 1, reps: x[1], sec: x[2] }); }) },
        { id: uid(), type: "main", kind: main.kind || "straight", rounds: main.rounds || 1, rest_ex: main.rest_ex || 0, rest_round: main.rest_round || 0, items: main.items.map(function (x) { return item(x[0], { sets: x[1], reps: x[2], sec: x[3], rest: x[4] }); }) },
        { id: uid(), type: "cooldown", kind: "straight", rounds: 1, rest_ex: 0, rest_round: 0, items: cool.map(function (x) { return item(x[0], { sets: 1, sec: x[1], reps: 0, rest: 0 }); }) }] };
    };
    var T = [
      { name: "Fondation au poids du corps — 4 semaines", data: { goal: "foundation", phase: 1, level: 1, weeks: 4, focus: "Construire les bases : stabilité du tronc, contrôle des hanches et des genoux, endurance musculaire.", notes: "Qualité avant quantité. Mouvements lents et contrôlés.", progression: { type: "reps", step: 1, every: 1 }, sessions: [
        S("Séance A — Bas du corps et tronc", "Stabilité du tronc et contrôle du genou.", [1, 4], [["march", 0, 45], ["cat_cow", 8, 0], ["worlds_greatest", 5, 0]], { items: [["glute_bridge", 3, 12, 0, 45], ["squat_box", 3, 10, 0, 60], ["split_squat", 2, 8, 0, 60], ["dead_bug", 3, 8, 0, 45], ["plank_knee", 3, 0, 25, 40]] }, [["hip_flexor_stretch", 30], ["childs_pose", 45]]),
        S("Séance B — Haut du corps et posture", "Force de poussée et de tirage, posture.", [2, 5], [["march", 0, 45], ["thoracic_rotation", 6, 0], ["band_pull_apart", 12, 0]], { items: [["pushup_incline", 3, 10, 0, 60], ["row_band", 3, 12, 0, 60], ["bird_dog", 3, 8, 0, 45], ["superman", 2, 10, 0, 45], ["plank_side_knee", 2, 0, 20, 30]] }, [["childs_pose", 45], ["breathing_box", 90]])] } },
      { name: "Force maison haltères — 6 semaines", data: { goal: "strength", phase: 2, level: 2, weeks: 6, focus: "Développer la force sur les grands mouvements avec un contrôle constant.", notes: "Choisis une charge qui te laisse 2 répétitions en réserve.", progression: { type: "reps", step: 1, every: 2 }, sessions: [
        S("Séance A — Jambes et poussée", "Squat, fente et poussée horizontale.", [1, 4], [["jumping_jack", 0, 30], ["worlds_greatest", 5, 0], ["glute_bridge", 12, 0]], { items: [["squat_goblet_db", 4, 10, 0, 90], ["press_db_floor", 4, 10, 0, 90], ["lunge_db", 3, 8, 0, 75], ["ohp_db", 3, 10, 0, 75], ["plank", 3, 0, 40, 45]] }, [["hip_flexor_stretch", 30], ["hamstring_stretch", 30]]),
        S("Séance B — Charnière et tirage", "Chaîne postérieure et dos.", [2, 6], [["march", 0, 45], ["cat_cow", 8, 0], ["band_pull_apart", 12, 0]], { items: [["rdl_db", 4, 10, 0, 90], ["row_db", 4, 10, 0, 75], ["bridge_single", 3, 10, 0, 45], ["farmer_carry", 3, 0, 40, 60], ["plank_side", 2, 0, 30, 30]] }, [["childs_pose", 45], ["breathing_box", 90]])] } },
      { name: "Circuit tonification — 4 semaines", data: { goal: "tone", phase: 2, level: 2, weeks: 4, focus: "Endurance musculaire et condition physique, en circuit.", notes: "Garde un rythme régulier, sans sacrifier la technique.", progression: { type: "sec", step: 5, every: 1 }, sessions: [
        S("Circuit complet", "Tout le corps en circuit.", [1, 3, 5], [["march", 0, 45], ["worlds_greatest", 5, 0], ["jumping_jack", 0, 30]], { kind: "circuit", rounds: 3, rest_ex: 15, rest_round: 75, items: [["squat_bw", 1, 0, 40, 0], ["pushup_incline", 1, 0, 30, 0], ["lunge_rev", 1, 0, 40, 0], ["mountain_climber", 1, 0, 30, 0], ["glute_bridge", 1, 0, 40, 0], ["plank", 1, 0, 30, 0]] }, [["childs_pose", 45], ["hamstring_stretch", 30]])] } },
      { name: "Mobilité et récupération", data: { goal: "mobility", phase: 1, level: 1, weeks: 4, focus: "Mobilité des hanches, de la colonne et des épaules, retour au calme du système nerveux.", notes: "Respire lentement, jamais dans la douleur.", progression: { type: "none", step: 0, every: 1 }, sessions: [
        S("Mobilité 20 minutes", "Bouger mieux et récupérer.", [7], [["cat_cow", 8, 0]], { items: [["worlds_greatest", 2, 5, 0, 15], ["thoracic_rotation", 2, 8, 0, 15], ["hip_flexor_stretch", 2, 0, 30, 10], ["ankle_mob", 2, 10, 0, 10], ["hamstring_stretch", 2, 0, 30, 10]] }, [["childs_pose", 60], ["breathing_box", 120]])] } }
    ];
    return T.reduce(function (pr, t) { return pr.then(function () { return post("/api/admin/studio/programs", { name: t.name, template: 1, data: Object.assign({ start: "", private: "" }, t.data) }); }); }, Promise.resolve());
  }

  window.COACH = { load: load, openClient: function (id) { load("client", id); } };
})();
