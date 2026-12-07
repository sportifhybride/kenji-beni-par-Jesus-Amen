/* INNÉ — training: the coach-approved program, pre-workout check, guided workout player, post-workout feedback.
   Loaded after app.js, which exposes window.INNE_CORE. The program comes from /api/app/program (a published,
   coach-approved snapshot) and is kept offline in localStorage. Timers are deadline-based (no drift, safe after
   the screen sleeps), the player state is saved at every step so a session can be resumed. */
(function () {
  var K = window.INNE_CORE; if (!K) return;
  var FIG = window.INNE_FIG;
  var L = {
    fr: {
      tab: "Séances", title: "Entraînement", prog_by: "Programme validé par ton coach", approved: "Validé le {d}", week: "Semaine {w} sur {n}", phase: "Phase",
      phases: ["", "Fondation et stabilisation", "Endurance de force", "Développement musculaire", "Force maximale", "Puissance et performance"],
      today: "Séance du jour", rest_day: "Jour de récupération. Marche, mobilité, sommeil : ta séance d'aujourd'hui, c'est récupérer.", next: "Prochaine séance : {s}, {d}",
      start: "Commencer la séance", all_sessions: "Toutes les séances du programme", history: "Historique", no_hist: "Aucune séance terminée pour l'instant.",
      settings: "Réglages de l'entraînement", s_voice: "Voix du coach", s_sfx: "Sons (bips)", s_auto: "Enchaîner automatiquement", s_prep: "Compte à rebours de préparation", s_cues: "Conseils pendant l'effort", cues_off: "Aucun", cues_low: "Rares", cues_norm: "Normal",
      none_t: "Ton programme personnalisé", none_s: "Remplis ton profil d'entraînement et le questionnaire santé. Ton coach prépare ensuite ton programme et le valide lui-même avant qu'il apparaisse ici.",
      intake_btn: "Remplir mon profil d'entraînement", wait_t: "Ton coach prépare ton programme", wait_s: "Ton profil a été envoyé le {d}. Tu recevras une notification dès que ton programme sera validé.", edit_intake: "Modifier mon profil d'entraînement",
      refresh: "Actualiser", offline: "Hors ligne : programme enregistré sur ton téléphone.",
      min: "min", ex_n: "{n} exercices", sets_n: "{n} séries", eq: "Matériel", level: "Niveau", dur_est: "≈ {n} min",
      b_warmup: "Échauffement", b_main: "Corps de séance", b_cooldown: "Retour au calme", superset: "Superset", circuit: "Circuit", rounds: "{n} tours",
      reps: "{n} répétitions", reps_side: "{n} répétitions par côté", sec: "{n} s", sec_side: "{n} s par côté", rest: "Repos {n} s", tempo: "Tempo {t}", load: "Charge : {l}",
      // pre-workout
      pre_goal: "Objectif de la séance", pre_coach: "Consignes du coach", pre_role: "Dans ton programme", ready_t: "Comment te sens-tu ?", r_energy: "Énergie", r_sleep: "Sommeil", r_sore: "Courbatures", r_pain: "Douleur (0 = aucune)",
      r_flags: "As-tu en ce moment l'un de ces signes ?", f_chest: "Douleur ou oppression dans la poitrine", f_dizzy: "Vertiges ou malaise", f_breath: "Essoufflement inhabituel au repos", f_joint: "Douleur vive dans une articulation", f_ill: "Fièvre ou maladie",
      go: "Je suis prêt", stop_t: "Pas d'entraînement aujourd'hui", stop_s: "Ces signes demandent de ne pas faire d'effort aujourd'hui. Repose-toi. S'ils sont importants, persistent ou t'inquiètent, contacte un médecin. En cas d'urgence (douleur thoracique, malaise), appelle le 15 ou le 112.",
      stop_log: "Prévenir mon coach", stop_ok: "Compris",
      pain_t: "Tu signales une douleur", pain_s: "Ne t'entraîne pas dans la douleur. Tu peux faire la séance en version douce (exercices plus simples, une série de moins) et arrêter tout exercice qui fait mal.", soft: "Version douce", normal: "Séance normale", skip: "Pas aujourd'hui",
      low_t: "Petite forme aujourd'hui", low_s: "Ton énergie ou ton sommeil sont bas. Tu peux retirer une série par exercice : la régularité compte plus qu'une séance parfaite.", minus: "Une série de moins", keep: "Garder la séance",
      // player
      p_intro: "Séance", p_why: "Pourquoi cet exercice", p_steps: "Exécution", p_cues: "Points clés", p_err: "Erreurs fréquentes", p_br: "Respiration", p_safe: "Sécurité", p_mus: "Muscles", p_target: "Objectif",
      p_ready: "Je suis prêt", p_go: "C'EST PARTI", p_set: "Série {a}/{b}", p_round: "Tour {a}/{b}", p_side_L: "Côté gauche", p_side_R: "Côté droit", p_done_set: "Série terminée", p_pause: "Pause", p_resume: "Reprendre", p_paused: "En pause",
      p_rest: "Récupération", p_next: "Ensuite", p_add: "+15 s", p_skiprest: "Passer", p_reps_done: "Combien de répétitions ?", p_load_used: "Charge utilisée", p_save: "Valider", p_easier: "Version plus simple", p_skip_ex: "Passer l'exercice",
      p_skip_q: "Passer cet exercice ? Il sera noté comme non fait.", p_quit: "Arrêter", p_quit_q: "Arrêter la séance ? Ce qui est fait est enregistré.", p_ex_done: "Exercice terminé", p_elapsed: "Temps", p_tempo_phase: ["Descente", "Pause", "Montée", "Pause"],
      p_resume_q: "Une séance est en cours ({s}). La reprendre ?", p_resume_y: "Reprendre", p_resume_n: "Abandonner", p_cool: "Retour au calme",
      // done
      d_title: "Séance terminée", d_dur: "Durée", d_ex: "Exercices", d_sets: "Séries", d_reps: "Répétitions", d_time: "Temps sous effort", d_vol: "Volume", d_pr: "Record personnel", d_skipped: "Non faits",
      fb_t: "Ton ressenti", fb_effort: "Effort global (1 à 10)", fb_energy: "Énergie après la séance", fb_diff: "Difficulté", fb_easy: "Trop facile", fb_ok: "Adaptée", fb_hard: "Trop dure", fb_pain: "Douleur pendant la séance (0 à 10)", fb_where: "Où ?", fb_conf: "Confiance dans l'exécution", fb_msg: "Un mot pour ton coach (facultatif)",
      fb_save: "Enregistrer", fb_shared: "Envoyé à ton coach.", fb_local: "Enregistré sur ton téléphone. Active le partage avec ton coach (Profil) pour qu'il voie tes séances.", fb_pain_warn: "Tu signales une douleur importante. Ton coach la verra. Si elle persiste ou augmente, consulte un professionnel de santé.",
      // intake
      in_t: "Mon profil d'entraînement", in_goal: "Objectif principal", in_level: "Expérience", in_l: ["", "Débutant", "Un peu d'expérience", "Régulier", "Confirmé", "Avancé"], in_freq: "Séances par semaine", in_dur: "Durée d'une séance (min)", in_place: "Où t'entraînes-tu ?", in_home: "Maison", in_gym: "Salle", in_out: "Extérieur", in_mix: "Les deux",
      in_eq: "Matériel disponible", in_age: "Âge", in_act: "Activité au quotidien", act_low: "Plutôt assis", act_mid: "Modérée", act_high: "Très active", in_inj: "Blessures passées ou opérations", in_painnow: "Douleurs actuelles", in_restrict: "Zones à ménager", in_prefs: "Préférences (exercices aimés / à éviter)",
      scr_t: "Questionnaire santé avant l'activité physique", scr_s: "Inspiré du questionnaire international PAR-Q+. Réponds honnêtement : un « oui » ne t'empêche pas de t'entraîner, il permet à ton coach d'adapter et, si besoin, de te demander un avis médical.",
      scr: ["Un médecin t'a-t-il déjà dit que tu avais un problème cardiaque ou une tension artérielle élevée ?", "Ressens-tu une douleur dans la poitrine au repos, au quotidien ou pendant un effort ?", "As-tu perdu l'équilibre à cause d'un vertige ou perdu connaissance au cours des 12 derniers mois ?", "As-tu une autre maladie chronique diagnostiquée (diabète, asthme, maladie respiratoire, cancer…) ?", "Prends-tu des médicaments pour une maladie chronique ?", "As-tu actuellement (ou depuis 12 mois) un problème d'os, d'articulation ou de tissus mous qui pourrait s'aggraver avec l'activité ?", "Un médecin t'a-t-il dit de ne pratiquer qu'une activité physique sous supervision médicale ?", "Es-tu enceinte ou as-tu accouché au cours des 6 derniers mois ?"],
      yes: "Oui", no: "Non", in_consent: "J'accepte d'envoyer ces informations à mon coach pour qu'il prépare mon programme. Elles ne sont visibles que par lui et je peux les supprimer à tout moment.",
      in_send: "Envoyer à mon coach", in_sent: "Profil envoyé à ton coach.", in_err: "Envoi impossible. Vérifie ta connexion.", in_need: "Réponds à toutes les questions de santé et coche l'accord.", in_delete: "Supprimer mon profil chez le coach", in_deleted: "Profil supprimé chez ton coach.",
      in_flag_note: "Tu as répondu « oui » à au moins une question. Ton coach en tiendra compte et pourra te demander l'accord d'un médecin avant de valider ton programme.",
      // voice
      v_session: "Séance {s}. {n} exercices, environ {m} minutes. On commence calmement.", v_ex: "{e}.", v_pos: "Mets-toi en position.", v_go: "C'est parti.", v_half: "Tu es à mi-chemin. Garde ton rythme.", v_setdone: "Série terminée.", v_rest: "Récupère. Respire lentement.", v_next_set: "Prochaine série dans quelques secondes.",
      v_next_ex: "Exercice suivant : {e}.", v_side_R: "Côté droit.", v_side_L: "Côté gauche.", v_done: "Séance terminée. Bravo, tu as été régulier aujourd'hui.", v_cool: "Retour au calme.", v_last: "Dernière série.",
      v_gen: ["Garde le contrôle.", "Continue de respirer.", "Gaine ton tronc.", "Contrôle la descente.", "Reste concentré sur la qualité.", "Relâche les épaules."],
      nums: ["zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix"],
      goals: [["foundation", "Fondation / bouger mieux"], ["tone", "Tonifier"], ["strength", "Force"], ["hypertrophy", "Masse musculaire"], ["endurance", "Endurance"], ["mobility", "Mobilité"], ["cardio", "Cardio"], ["health", "Santé et bien-être"], ["performance", "Performance sportive"]],
      joints: [["shoulder", "Épaule"], ["elbow", "Coude"], ["wrist", "Poignet"], ["neck", "Cou"], ["lowback", "Bas du dos"], ["hip", "Hanche"], ["knee", "Genou"], ["ankle", "Cheville"]],
      days: ["", "L", "M", "M", "J", "V", "S", "D"], days_long: ["", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"], todayw: "aujourd'hui", tomorrow: "demain"
    },
    en: {
      tab: "Train", title: "Training", prog_by: "Program approved by your coach", approved: "Approved on {d}", week: "Week {w} of {n}", phase: "Phase",
      phases: ["", "Foundation and stabilization", "Strength endurance", "Muscular development", "Maximal strength", "Power and performance"],
      today: "Today's workout", rest_day: "Recovery day. Walking, mobility, sleep: today, recovering is your workout.", next: "Next workout: {s}, {d}",
      start: "Start workout", all_sessions: "All workouts in the program", history: "History", no_hist: "No completed workouts yet.",
      settings: "Training settings", s_voice: "Coach voice", s_sfx: "Sounds (beeps)", s_auto: "Continue automatically", s_prep: "Preparation countdown", s_cues: "Coaching cues during sets", cues_off: "None", cues_low: "Rare", cues_norm: "Normal",
      none_t: "Your personalised program", none_s: "Fill in your training profile and the health questionnaire. Your coach then prepares your program and approves it personally before it appears here.",
      intake_btn: "Fill in my training profile", wait_t: "Your coach is preparing your program", wait_s: "Your profile was sent on {d}. You'll get a notification as soon as your program is approved.", edit_intake: "Edit my training profile",
      refresh: "Refresh", offline: "Offline: program saved on your phone.",
      min: "min", ex_n: "{n} exercises", sets_n: "{n} sets", eq: "Equipment", level: "Level", dur_est: "≈ {n} min",
      b_warmup: "Warm-up", b_main: "Main block", b_cooldown: "Cool-down", superset: "Superset", circuit: "Circuit", rounds: "{n} rounds",
      reps: "{n} reps", reps_side: "{n} reps per side", sec: "{n} s", sec_side: "{n} s per side", rest: "Rest {n} s", tempo: "Tempo {t}", load: "Load: {l}",
      pre_goal: "Session goal", pre_coach: "Coach instructions", pre_role: "In your program", ready_t: "How do you feel?", r_energy: "Energy", r_sleep: "Sleep", r_sore: "Soreness", r_pain: "Pain (0 = none)",
      r_flags: "Do you have any of these right now?", f_chest: "Chest pain or tightness", f_dizzy: "Dizziness or feeling faint", f_breath: "Unusual breathlessness at rest", f_joint: "Sharp joint pain", f_ill: "Fever or illness",
      go: "I'm ready", stop_t: "No training today", stop_s: "These signs mean you shouldn't exercise today. Rest. If they are severe, persist or worry you, contact a doctor. In an emergency (chest pain, fainting), call your local emergency number (112 in Europe, 911 in the US).",
      stop_log: "Let my coach know", stop_ok: "Understood",
      pain_t: "You reported pain", pain_s: "Don't train through pain. You can do the gentle version (simpler exercises, one set fewer) and stop any exercise that hurts.", soft: "Gentle version", normal: "Normal workout", skip: "Not today",
      low_t: "Low energy today", low_s: "Your energy or sleep is low. You can remove one set per exercise: consistency matters more than a perfect session.", minus: "One set fewer", keep: "Keep the workout",
      p_intro: "Workout", p_why: "Why this exercise", p_steps: "How to do it", p_cues: "Key points", p_err: "Common mistakes", p_br: "Breathing", p_safe: "Safety", p_mus: "Muscles", p_target: "Target",
      p_ready: "I'm ready", p_go: "GO", p_set: "Set {a}/{b}", p_round: "Round {a}/{b}", p_side_L: "Left side", p_side_R: "Right side", p_done_set: "Set complete", p_pause: "Pause", p_resume: "Resume", p_paused: "Paused",
      p_rest: "Recovery", p_next: "Next", p_add: "+15 s", p_skiprest: "Skip", p_reps_done: "How many reps?", p_load_used: "Load used", p_save: "Confirm", p_easier: "Easier version", p_skip_ex: "Skip exercise",
      p_skip_q: "Skip this exercise? It will be recorded as not done.", p_quit: "Stop", p_quit_q: "Stop the workout? What you've done is saved.", p_ex_done: "Exercise complete", p_elapsed: "Time", p_tempo_phase: ["Lower", "Pause", "Lift", "Pause"],
      p_resume_q: "A workout is in progress ({s}). Resume it?", p_resume_y: "Resume", p_resume_n: "Discard", p_cool: "Cool-down",
      d_title: "Workout complete", d_dur: "Duration", d_ex: "Exercises", d_sets: "Sets", d_reps: "Reps", d_time: "Time under effort", d_vol: "Volume", d_pr: "Personal record", d_skipped: "Not done",
      fb_t: "How did it feel?", fb_effort: "Overall effort (1 to 10)", fb_energy: "Energy after the workout", fb_diff: "Difficulty", fb_easy: "Too easy", fb_ok: "Just right", fb_hard: "Too hard", fb_pain: "Pain during the workout (0 to 10)", fb_where: "Where?", fb_conf: "Confidence in your technique", fb_msg: "A note for your coach (optional)",
      fb_save: "Save", fb_shared: "Sent to your coach.", fb_local: "Saved on your phone. Turn on sharing with your coach (Profile) so they can see your workouts.", fb_pain_warn: "You reported significant pain. Your coach will see it. If it persists or gets worse, see a health professional.",
      in_t: "My training profile", in_goal: "Main goal", in_level: "Experience", in_l: ["", "Beginner", "Some experience", "Regular", "Experienced", "Advanced"], in_freq: "Workouts per week", in_dur: "Session length (min)", in_place: "Where do you train?", in_home: "Home", in_gym: "Gym", in_out: "Outdoors", in_mix: "Both",
      in_eq: "Equipment available", in_age: "Age", in_act: "Daily activity", act_low: "Mostly sitting", act_mid: "Moderate", act_high: "Very active", in_inj: "Past injuries or surgery", in_painnow: "Current pain", in_restrict: "Areas to protect", in_prefs: "Preferences (exercises you like / want to avoid)",
      scr_t: "Pre-activity health questionnaire", scr_s: "Inspired by the international PAR-Q+. Answer honestly: a “yes” doesn't stop you from training, it lets your coach adapt and, if needed, ask for medical clearance.",
      scr: ["Has a doctor ever said you have a heart condition or high blood pressure?", "Do you feel pain in your chest at rest, during daily activities or during exercise?", "Have you lost balance because of dizziness or lost consciousness in the last 12 months?", "Have you been diagnosed with another chronic condition (diabetes, asthma, lung disease, cancer…)?", "Do you take medication for a chronic condition?", "Do you currently have (or in the last 12 months) a bone, joint or soft-tissue problem that activity could make worse?", "Has a doctor said you should only do medically supervised physical activity?", "Are you pregnant or have you given birth in the last 6 months?"],
      yes: "Yes", no: "No", in_consent: "I agree to send this information to my coach so they can prepare my program. Only my coach can see it and I can delete it at any time.",
      in_send: "Send to my coach", in_sent: "Profile sent to your coach.", in_err: "Couldn't send. Check your connection.", in_need: "Answer every health question and tick the agreement.", in_delete: "Delete my profile from my coach", in_deleted: "Profile deleted from your coach.",
      in_flag_note: "You answered “yes” to at least one question. Your coach will take it into account and may ask for a doctor's clearance before approving your program.",
      v_session: "Workout {s}. {n} exercises, about {m} minutes. Let's start calmly.", v_ex: "{e}.", v_pos: "Get into position.", v_go: "Go.", v_half: "You're halfway there. Keep your rhythm.", v_setdone: "Set complete.", v_rest: "Recover. Breathe slowly.", v_next_set: "Next set in a few seconds.",
      v_next_ex: "Next exercise: {e}.", v_side_R: "Right side.", v_side_L: "Left side.", v_done: "Workout complete. Well done for showing up today.", v_cool: "Cool-down.", v_last: "Last set.",
      v_gen: ["Stay in control.", "Keep breathing.", "Brace your core.", "Control the lowering.", "Focus on quality.", "Relax your shoulders."],
      nums: ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"],
      goals: [["foundation", "Foundation / move better"], ["tone", "Tone"], ["strength", "Strength"], ["hypertrophy", "Build muscle"], ["endurance", "Endurance"], ["mobility", "Mobility"], ["cardio", "Cardio"], ["health", "Health and well-being"], ["performance", "Sport performance"]],
      joints: [["shoulder", "Shoulder"], ["elbow", "Elbow"], ["wrist", "Wrist"], ["neck", "Neck"], ["lowback", "Lower back"], ["hip", "Hip"], ["knee", "Knee"], ["ankle", "Ankle"]],
      days: ["", "M", "T", "W", "T", "F", "S", "S"], days_long: ["", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], todayw: "today", tomorrow: "tomorrow"
    }
  };
  var EQ = [["none", "Aucun", "None"], ["band", "Élastique long", "Long band"], ["miniband", "Mini-élastique", "Mini band"], ["db", "Haltères", "Dumbbells"], ["kb", "Kettlebell", "Kettlebell"], ["bench", "Banc / chaise", "Bench / chair"], ["box", "Marche / box", "Step / box"], ["bar", "Barre de traction", "Pull-up bar"], ["ball", "Ballon de stabilité", "Stability ball"], ["bosu", "BOSU", "BOSU"], ["medball", "Medicine ball", "Medicine ball"], ["bb", "Barre olympique", "Barbell"], ["rack", "Rack", "Rack"], ["machine", "Machines", "Machines"], ["cable", "Poulies", "Cables"], ["roller", "Rouleau", "Foam roller"]];
  var MUS = { quads: ["Quadriceps", "Quadriceps"], glutes: ["Fessiers", "Glutes"], hams: ["Ischio-jambiers", "Hamstrings"], calves: ["Mollets", "Calves"], adductors: ["Adducteurs", "Adductors"], abductors: ["Moyen fessier", "Glute medius"], core: ["Abdominaux profonds", "Deep core"], obliques: ["Obliques", "Obliques"], lowback: ["Lombaires", "Lower back"], chest: ["Pectoraux", "Chest"], lats: ["Grand dorsal", "Lats"], upback: ["Haut du dos", "Upper back"], delts: ["Épaules", "Shoulders"], reardelts: ["Arrière d'épaule", "Rear delts"], triceps: ["Triceps", "Triceps"], biceps: ["Biceps", "Biceps"], forearms: ["Avant-bras", "Forearms"], hipflex: ["Fléchisseurs de hanche", "Hip flexors"], spine: ["Colonne", "Spine"], rotators: ["Coiffe des rotateurs", "Rotator cuff"], ankle_stab: ["Chevilles", "Ankles"], diaphragm: ["Diaphragme", "Diaphragm"] };
  var PKEY = "inne_program_v1", CUR = "inne_workout_cur";

  function lang() { return K.lang() === "fr" ? "fr" : "en"; }
  function T(k) { var d = L[lang()]; return d[k] != null ? d[k] : L.en[k]; }
  function tp(s, o) { return String(s).replace(/\{(\w+)\}/g, function (_, k) { return o[k] != null ? o[k] : ""; }); }
  var esc = K.esc, ic = K.ic;
  function S() { return K.S(); }
  function st() { var s = S(); if (!s.trs) s.trs = { voice: true, sfx: true, auto: true, prep: 5, cues: "norm" }; return s.trs; }
  function bi(o) { return o ? (o[lang()] || o.fr || o.en || "") : ""; }
  function lst(o) { return o ? (o[lang()] && o[lang()].length ? o[lang()] : o.fr || o.en || []) : []; }
  function fmtDate(iso) { try { return new Date(iso).toLocaleDateString(lang() === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "long" }); } catch (e) { return iso; } }
  function mmss(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }

  /* ---------- program storage ---------- */
  function cached() { try { return JSON.parse(localStorage.getItem(PKEY) || "null"); } catch (e) { return null; } }
  var loadState = "";
  function fetchProgram() {
    var s = S(); if (!s.auth) return Promise.resolve(null);
    loadState = "loading";
    return fetch("/api/app/program", { headers: { "x-app-token": s.auth.token } }).then(function (r) { return r.json(); }).then(function (j) {
      loadState = "";
      if (j && j.ok) { try { if (j.program) localStorage.setItem(PKEY, JSON.stringify(j.program)); else localStorage.removeItem(PKEY); } catch (e) {} return j.program; }
      return cached();
    }).catch(function () { loadState = "offline"; return cached(); });
  }
  function weekOf(prog) {
    var start = prog.data.start ? K.parse(prog.data.start) : new Date();
    var w = Math.floor(K.diffDays(new Date(), start) / 7) + 1;
    return Math.max(1, Math.min(prog.data.weeks || 1, w));
  }
  function isoDow(d) { return ((d || new Date()).getDay() + 6) % 7 + 1; }
  function sessionsOn(prog, dow) { return prog.data.sessions.filter(function (s) { return (s.days || []).indexOf(dow) >= 0; }); }
  function doneOn(k, sid) { return (S().wlog || []).some(function (w) { return w.day === k && (!sid || w.sid === sid) && !w.aborted; }); }
  function progressed(prog, it) {
    var pr = prog.data.progression || {}, w = weekOf(prog), n = Math.floor((w - 1) / (pr.every || 1)) * (pr.step || 0);
    var o = { sets: it.sets, reps: it.reps, sec: it.sec };
    if (n > 0) { if (pr.type === "reps" && o.reps) o.reps += n; if (pr.type === "sec" && o.sec) o.sec += n; if (pr.type === "sets") o.sets = Math.min(10, o.sets + n); }
    return o;
  }
  function estimate(prog, ses) {
    var total = 0;
    ses.blocks.forEach(function (b) {
      var work = function (it) { var p = progressed(prog, it), ex = prog.ex[it.ex] || {}; var one = p.sec || (p.reps || 10) * tempoSec(it.tempo || (ex.d && ex.d.tempo)); return one * (it.side ? 2 : 1); };
      if (b.kind === "straight") b.items.forEach(function (it) { var p = progressed(prog, it); total += p.sets * work(it) + Math.max(0, p.sets - 1) * it.rest + 25 + (it.side ? p.sets * 5 : 0); });
      else { var per = b.items.reduce(function (a, it) { return a + work(it) + (b.rest_ex || 0); }, 0); total += b.rounds * per + Math.max(0, b.rounds - 1) * (b.rest_round || 0) + 30; }
    });
    return Math.max(5, Math.round(total / 60));
  }
  function tempoSec(t) { var p = String(t || "").split(/[-–]/).map(Number).filter(function (x) { return !isNaN(x); }); var s = p.reduce(function (a, b) { return a + b; }, 0); return s ? s : 3; }
  function eqOf(prog, ses) { var o = {}; ses.blocks.forEach(function (b) { b.items.forEach(function (it) { ((prog.ex[it.ex] || {}).eq || []).forEach(function (q) { if (q !== "none") o[q] = 1; }); }); }); return Object.keys(o).map(function (q) { var e = EQ.filter(function (x) { return x[0] === q; })[0]; return e ? e[lang() === "fr" ? 1 : 2] : q; }); }
  function countEx(ses) { return ses.blocks.reduce(function (a, b) { return a + b.items.length; }, 0); }
  function target(it, p, ex) {
    var side = it.side || (ex && ex.uni);
    return p.sec ? tp(T(side ? "sec_side" : "sec"), { n: p.sec }) : tp(T(side ? "reps_side" : "reps"), { n: p.reps });
  }

  /* ---------- frames ---------- */
  function frames(ex, cls) {
    if (!ex) return "";
    var out = "";
    if (ex.img) for (var i = 1; i <= ex.img; i++) out += '<img src="/api/ex-img/' + ex.id + "/" + i + "?v=" + (ex.iv || 0) + '" alt="" loading="lazy">';
    else if (FIG) out = FIG.draw((ex.poses || [])[0], ex.prop, { label: bi(ex.n) }) + ((ex.poses || [])[1] && ex.poses[1] !== ex.poses[0] ? FIG.draw(ex.poses[1], ex.prop) : "");
    return '<div class="frames ' + (cls || "") + '">' + out + "</div>";
  }

  /* ---------- view ---------- */
  function view(el) {
    var prog = cached();
    render(el, prog);
    fetchProgram().then(function (p) { if (S().tab === "train" && document.getElementById("screen") === el && !document.querySelector(".wp")) render(el, p); });
  }
  function render(el, prog) {
    var s = S(), html = '<header class="top"><div><p class="eyebrow">INNÉ</p><h1>' + T("title") + "</h1></div></header>";
    var cur = savedCur();
    if (cur) html += '<section class="card tr-resume"><p>' + esc(tp(T("p_resume_q"), { s: cur.title })) + '</p><div class="fab-row"><button class="btn btn-ghost" data-cur="n">' + T("p_resume_n") + '</button><button class="btn btn-gold" data-cur="y">' + T("p_resume_y") + "</button></div></section>";
    if (!prog) {
      var sent = s.intakeAt;
      html += '<section class="card hero tr-none"><span class="phase-pill">' + T("prog_by") + "</span><h2>" + (sent ? T("wait_t") : T("none_t")) + '</h2><p class="small muted">' + (sent ? tp(T("wait_s"), { d: fmtDate(sent) }) : T("none_s")) + '</p><button class="btn ' + (sent ? "btn-ghost" : "btn-gold") + ' wide" data-intake>' + (sent ? T("edit_intake") : T("intake_btn")) + "</button></section>";
      if (loadState === "offline") html += '<p class="small muted">' + T("offline") + "</p>";
      html += settingsCard();
      el.innerHTML = html; bind(el, prog); return;
    }
    var d = prog.data, w = weekOf(prog), dow = isoDow(), todayK = K.dkey();
    html += '<section class="card hero tr-head"><span class="phase-pill">' + T("phase") + " " + d.phase + " · " + esc(T("phases")[d.phase] || "") + "</span><h2>" + esc(prog.name) + '</h2><p class="small muted">' + tp(T("week"), { w: w, n: d.weeks }) + " · " + tp(T("approved"), { d: fmtDate(prog.published_at) }) + "</p>" + (d.focus ? '<p class="tr-focus">' + esc(d.focus) + "</p>" : "") + '<p class="tiny muted">' + T("prog_by") + "</p></section>";
    // week strip
    var monday = K.addDays(new Date(), -(dow - 1));
    html += '<div class="tr-week">' + [1, 2, 3, 4, 5, 6, 7].map(function (i) {
      var dt = K.addDays(monday, i - 1), k = K.dkey(dt), has = sessionsOn(prog, i).length, done = doneOn(k);
      return '<div class="' + (i === dow ? "on " : "") + (done ? "done " : has ? "plan" : "") + '"><small>' + T("days")[i] + "</small><b>" + dt.getDate() + "</b><i></i></div>";
    }).join("") + "</div>";
    var todays = sessionsOn(prog, dow);
    html += '<p class="eyebrow" style="margin:18px 0 8px">' + T("today") + "</p>";
    if (todays.length) html += todays.map(function (ses) { return sesCard(prog, ses, true, doneOn(todayK, ses.id)); }).join("");
    else {
      var nx = nextSession(prog, dow);
      html += '<section class="card"><p class="small" style="margin:0">' + T("rest_day") + "</p>" + (nx ? '<p class="small muted" style="margin:8px 0 0">' + tp(T("next"), { s: esc(nx.s.name), d: nx.d }) + "</p>" : "") + "</section>";
    }
    if (d.notes) html += '<section class="card tip"><p class="eyebrow">' + T("pre_coach") + '</p><p class="small" style="margin:6px 0 0;white-space:pre-line">' + esc(d.notes) + "</p></section>";
    html += '<p class="eyebrow" style="margin:18px 0 8px">' + T("all_sessions") + "</p>" + d.sessions.map(function (ses) { return sesCard(prog, ses, false, false); }).join("");
    html += histCard() + '<button class="btn btn-ghost wide" data-intake style="margin-top:12px">' + T("edit_intake") + "</button>" + settingsCard();
    if (loadState === "offline") html += '<p class="small muted">' + T("offline") + "</p>";
    el.innerHTML = html; bind(el, prog);
  }
  function nextSession(prog, dow) {
    for (var i = 1; i <= 7; i++) { var dd = ((dow - 1 + i) % 7) + 1, ss = sessionsOn(prog, dd); if (ss.length) return { s: ss[0], d: i === 1 ? T("tomorrow") : T("days_long")[dd] }; }
    return null;
  }
  function sesCard(prog, ses, big, done) {
    var dayTxt = (ses.days || []).map(function (x) { return T("days_long")[x]; }).join(", ");
    return '<section class="card tr-ses' + (big ? " big" : "") + (done ? " done" : "") + '"><div class="tr-ses-h"><div><b>' + esc(ses.name) + '</b><small>' + tp(T("dur_est"), { n: estimate(prog, ses) }) + " · " + tp(T("ex_n"), { n: countEx(ses) }) + (dayTxt ? " · " + esc(dayTxt) : "") + "</small></div>" + (done ? '<span class="tr-ok">' + ic("check") + "</span>" : "") + "</div>" +
      (big && ses.objective ? '<p class="small muted" style="margin:8px 0 0">' + esc(ses.objective) + "</p>" : "") +
      '<div class="fab-row" style="margin-top:12px"><button class="btn btn-ghost" data-detail="' + ses.id + '">' + (lang() === "fr" ? "Détails" : "Details") + '</button><button class="btn ' + (big ? "btn-gold" : "btn-ghost") + '" data-start="' + ses.id + '">' + T("start") + "</button></div></section>";
  }
  function histCard() {
    var h = (S().wlog || []).slice().reverse().slice(0, 8);
    return '<p class="eyebrow" style="margin:18px 0 8px">' + T("history") + '</p><section class="card" style="padding:4px 14px">' + (h.length ? h.map(function (w) {
      return '<div class="item" style="grid-template-columns:auto 1fr"><span class="thumb">' + ic("train") + "</span><div><b>" + esc(w.title) + "</b><small>" + fmtDate(w.end) + " · " + mmss(w.dur) + " · " + w.done + "/" + w.total + " " + (lang() === "fr" ? "séries" : "sets") + (w.fb && w.fb.effort ? " · RPE " + w.fb.effort : "") + (w.fb && w.fb.pain >= 4 ? " · ⚠︎ " + w.fb.pain + "/10" : "") + "</small></div></div>";
    }).join("") : '<p class="small muted">' + T("no_hist") + "</p>") + "</section>";
  }
  function settingsCard() {
    var c = st();
    var tg = function (k, lab) { return '<label class="tr-tg"><span>' + lab + '</span><input type="checkbox" data-trs="' + k + '"' + (c[k] ? " checked" : "") + "></label>"; };
    return '<details class="card tr-set"><summary>' + T("settings") + "</summary>" + tg("voice", T("s_voice")) + tg("sfx", T("s_sfx")) + tg("auto", T("s_auto")) +
      '<label class="tr-tg"><span>' + T("s_prep") + '</span><select data-trs="prep">' + [3, 5, 10].map(function (n) { return '<option value="' + n + '"' + (c.prep === n ? " selected" : "") + ">" + n + " s</option>"; }).join("") + "</select></label>" +
      '<label class="tr-tg"><span>' + T("s_cues") + '</span><select data-trs="cues">' + [["off", T("cues_off")], ["low", T("cues_low")], ["norm", T("cues_norm")]].map(function (o) { return '<option value="' + o[0] + '"' + (c.cues === o[0] ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select></label></details>";
  }
  function bind(el, prog) {
    el.querySelectorAll("[data-intake]").forEach(function (b) { b.addEventListener("click", function () { intakeSheet(function () { view(el); }); }); });
    el.querySelectorAll("[data-start]").forEach(function (b) { b.addEventListener("click", function () { var ses = prog.data.sessions.filter(function (x) { return x.id === b.dataset.start; })[0]; if (ses) preWorkout(prog, ses); }); });
    el.querySelectorAll("[data-detail]").forEach(function (b) { b.addEventListener("click", function () { var ses = prog.data.sessions.filter(function (x) { return x.id === b.dataset.detail; })[0]; if (ses) detailSheet(prog, ses); }); });
    el.querySelectorAll("[data-trs]").forEach(function (i) { i.addEventListener("change", function () { var c = st(); c[i.dataset.trs] = i.type === "checkbox" ? i.checked : i.dataset.trs === "prep" ? +i.value : i.value; K.save(true); }); });
    var cy = el.querySelector('[data-cur="y"]'), cn = el.querySelector('[data-cur="n"]');
    if (cy) cy.addEventListener("click", function () { var c = savedCur(); var p = cached(); if (c && p) Player.resume(p, c); });
    if (cn) cn.addEventListener("click", function () { try { localStorage.removeItem(CUR); } catch (e) {} view(el); });
  }
  function detailSheet(prog, ses) {
    var html = "<h2>" + esc(ses.name) + "</h2>" + (ses.objective ? '<p class="small muted">' + esc(ses.objective) + "</p>" : "");
    ses.blocks.forEach(function (b) {
      html += '<p class="eyebrow" style="margin:14px 0 6px">' + T("b_" + b.type) + (b.kind !== "straight" ? " · " + T(b.kind) + " · " + tp(T("rounds"), { n: b.rounds }) : "") + "</p>";
      b.items.forEach(function (it) {
        var ex = prog.ex[it.ex] || {}, p = progressed(prog, it);
        html += '<div class="tr-item">' + frames(ex, "mini") + "<div><b>" + esc(bi(ex.n)) + "</b><small>" + (b.kind === "straight" ? tp(T("sets_n"), { n: p.sets }) + " · " : "") + target(it, p, ex) + (it.rest && b.kind === "straight" ? " · " + tp(T("rest"), { n: it.rest }) : "") + (it.tempo ? " · " + tp(T("tempo"), { t: it.tempo }) : "") + (it.load ? " · " + esc(it.load) : "") + "</small>" + (it.note ? '<small class="muted">' + esc(it.note) + "</small>" : "") + "</div></div>";
      });
    });
    K.sheet(html + '<button class="btn btn-gold wide" style="margin-top:14px" data-go>' + T("start") + "</button>", function (sh, close) { sh.querySelector("[data-go]").addEventListener("click", function () { close(); preWorkout(prog, ses); }); });
  }

  /* ---------- intake + health screening ---------- */
  function intakeSheet(done) {
    var s = S(), i = s.intake || {}, sc = (i.screen && i.screen.answers) || [], fr = lang() === "fr";
    var opt = function (arr, v) { return arr.map(function (o) { return '<option value="' + o[0] + '"' + (String(v) === String(o[0]) ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join(""); };
    var html = "<h2>" + T("in_t") + "</h2>" +
      '<label class="field"><span>' + T("in_goal") + '</span><select id="in-goal">' + opt(T("goals"), i.goal || "foundation") + "</select></label>" +
      '<label class="field"><span>' + T("in_level") + '</span><select id="in-level">' + opt([1, 2, 3, 4, 5].map(function (n) { return [n, T("in_l")[n]]; }), i.level || 1) + "</select></label>" +
      '<div class="row2"><label class="field"><span>' + T("in_freq") + '</span><input id="in-freq" type="number" min="1" max="7" value="' + (i.freq || 3) + '"></label><label class="field"><span>' + T("in_dur") + '</span><input id="in-dur" type="number" min="10" max="120" step="5" value="' + (i.dur || 45) + '"></label></div>' +
      '<div class="row2"><label class="field"><span>' + T("in_age") + '</span><input id="in-age" type="number" min="12" max="100" value="' + (i.age || "") + '"></label><label class="field"><span>' + T("in_act") + '</span><select id="in-act">' + opt([["low", T("act_low")], ["mid", T("act_mid")], ["high", T("act_high")]], i.activity || "mid") + "</select></label></div>" +
      '<p class="eyebrow" style="margin:12px 0 6px">' + T("in_place") + "</p>" + K.chips("place", [["home", T("in_home")], ["gym", T("in_gym")], ["out", T("in_out")], ["mix", T("in_mix")]], i.place || "home") +
      '<p class="eyebrow" style="margin:12px 0 6px">' + T("in_eq") + "</p>" + K.chips("eq", EQ.map(function (e) { return [e[0], e[fr ? 1 : 2]]; }), i.eq || ["none"], true) +
      '<p class="eyebrow" style="margin:12px 0 6px">' + T("in_restrict") + "</p>" + K.chips("restrict", T("joints"), i.restrict || [], true) +
      '<label class="field"><span>' + T("in_inj") + '</span><textarea id="in-inj" rows="2">' + esc(i.injuries || "") + "</textarea></label>" +
      '<label class="field"><span>' + T("in_painnow") + '</span><textarea id="in-pain" rows="2">' + esc(i.pain || "") + "</textarea></label>" +
      '<label class="field"><span>' + T("in_prefs") + '</span><textarea id="in-prefs" rows="2">' + esc(i.prefs || "") + "</textarea></label>" +
      '<h3 style="margin:18px 0 4px">' + T("scr_t") + '</h3><p class="small muted">' + T("scr_s") + "</p>" +
      T("scr").map(function (q, n) { return '<div class="scr-q"><p>' + esc(q) + '</p><div class="chips" data-scr="' + n + '"><button type="button" data-v="1" class="' + (sc[n] === true ? "on" : "") + '">' + T("yes") + '</button><button type="button" data-v="0" class="' + (sc[n] === false ? "on" : "") + '">' + T("no") + "</button></div></div>"; }).join("") +
      '<p class="small scr-flag" hidden>' + T("in_flag_note") + "</p>" +
      '<label class="tr-consent"><input type="checkbox" id="in-ok"> <span>' + T("in_consent") + '</span></label><p class="small err" hidden></p>' +
      '<button class="btn btn-gold wide" data-send>' + T("in_send") + "</button>" + (s.intakeAt ? '<button class="btn btn-ghost wide" style="margin-top:8px" data-del>' + T("in_delete") + "</button>" : "");
    K.sheet(html, function (sh, close) {
      K.bindChips(sh);
      var ans = sc.slice();
      sh.querySelectorAll("[data-scr]").forEach(function (g) {
        g.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; g.querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", x === b); }); ans[+g.dataset.scr] = b.dataset.v === "1"; sh.querySelector(".scr-flag").hidden = !ans.some(function (x) { return x === true; }); });
      });
      sh.querySelector(".scr-flag").hidden = !ans.some(function (x) { return x === true; });
      var err = sh.querySelector(".err");
      sh.querySelector("[data-send]").addEventListener("click", function () {
        var n = T("scr").length, complete = true; for (var q = 0; q < n; q++) if (typeof ans[q] !== "boolean") complete = false;
        if (!complete || !sh.querySelector("#in-ok").checked) { err.textContent = T("in_need"); err.hidden = false; return; }
        var flags = []; ans.forEach(function (v, q) { if (v) flags.push("q" + (q + 1)); });
        var intake = { goal: sh.querySelector("#in-goal").value, level: +sh.querySelector("#in-level").value, freq: +sh.querySelector("#in-freq").value, dur: +sh.querySelector("#in-dur").value, age: +sh.querySelector("#in-age").value || 0, activity: sh.querySelector("#in-act").value,
          place: K.chipVal(sh, "place"), eq: K.chipVal(sh, "eq"), restrict: K.chipVal(sh, "restrict"), injuries: sh.querySelector("#in-inj").value.trim(), pain: sh.querySelector("#in-pain").value.trim(), prefs: sh.querySelector("#in-prefs").value.trim(), screen: { answers: ans, flags: flags } };
        var btn = this; btn.disabled = true;
        fetch("/api/app/intake", { method: "POST", headers: { "content-type": "application/json", "x-app-token": s.auth.token }, body: JSON.stringify({ intake: intake }) }).then(function (r) { return r.json(); }).then(function (j) {
          if (!j.ok) throw 0;
          s.intake = intake; s.intakeAt = new Date().toISOString(); K.save(true); K.toast(T("in_sent")); close(); if (done) done();
        }).catch(function () { err.textContent = T("in_err"); err.hidden = false; btn.disabled = false; });
      });
      var del = sh.querySelector("[data-del]");
      if (del) del.addEventListener("click", function () {
        fetch("/api/app/intake", { method: "POST", headers: { "content-type": "application/json", "x-app-token": s.auth.token }, body: JSON.stringify({ intake: "delete" }) }).then(function (r) { return r.json(); }).then(function (j) {
          if (!j.ok) throw 0; s.intakeAt = null; K.save(true); K.toast(T("in_deleted")); close(); if (done) done();
        }).catch(function () { err.textContent = T("in_err"); err.hidden = false; });
      });
    });
  }

  /* ---------- pre-workout ---------- */
  function preWorkout(prog, ses) {
    var role = T("phases")[prog.data.phase] || "";
    var scale = function (name) { var o = ""; for (var i = 1; i <= 5; i++) o += '<button type="button" data-v="' + i + '">' + i + "</button>"; return '<div class="dots" data-r="' + name + '">' + o + "</div>"; };
    var html = '<p class="eyebrow">' + T("p_intro") + "</p><h2>" + esc(ses.name) + '</h2><div class="tr-pre-meta"><span>' + tp(T("dur_est"), { n: estimate(prog, ses) }) + "</span><span>" + tp(T("ex_n"), { n: countEx(ses) }) + "</span><span>" + T("level") + " " + prog.data.level + "/5</span></div>" +
      (ses.objective ? '<p class="eyebrow" style="margin:12px 0 4px">' + T("pre_goal") + '</p><p class="small" style="margin:0">' + esc(ses.objective) + "</p>" : "") +
      '<p class="eyebrow" style="margin:12px 0 4px">' + T("pre_role") + '</p><p class="small" style="margin:0">' + T("phase") + " " + prog.data.phase + " · " + esc(role) + (prog.data.focus ? ". " + esc(prog.data.focus) : "") + "</p>" +
      (eqOf(prog, ses).length ? '<p class="eyebrow" style="margin:12px 0 4px">' + T("eq") + '</p><p class="small" style="margin:0">' + esc(eqOf(prog, ses).join(", ")) + "</p>" : "") +
      (ses.instructions ? '<p class="eyebrow" style="margin:12px 0 4px">' + T("pre_coach") + '</p><p class="small" style="margin:0;white-space:pre-line">' + esc(ses.instructions) + "</p>" : "") +
      '<h3 style="margin:18px 0 8px">' + T("ready_t") + '</h3><div class="tr-ready"><label>' + T("r_energy") + "</label>" + scale("energy") + "<label>" + T("r_sleep") + "</label>" + scale("sleep") + "<label>" + T("r_sore") + "</label>" + scale("sore") + "<label>" + T("r_pain") + '</label><input type="range" min="0" max="10" value="0" id="r-pain"><output id="r-pain-o">0</output></div>' +
      '<p class="eyebrow" style="margin:14px 0 6px">' + T("r_flags") + "</p>" + K.chips("flags", [["chest", T("f_chest")], ["dizzy", T("f_dizzy")], ["breath", T("f_breath")], ["joint", T("f_joint")], ["ill", T("f_ill")]], [], true) +
      '<button class="btn btn-gold wide" style="margin-top:16px" data-go>' + T("go") + "</button>";
    K.sheet(html, function (sh, close) {
      K.bindChips(sh);
      var r = { energy: 0, sleep: 0, sore: 0, pain: 0 };
      sh.querySelectorAll("[data-r]").forEach(function (g) { g.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; r[g.dataset.r] = +b.dataset.v; g.querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", x === b); }); }); });
      var pr = sh.querySelector("#r-pain"); pr.addEventListener("input", function () { r.pain = +pr.value; sh.querySelector("#r-pain-o").textContent = pr.value; });
      sh.querySelector("[data-go]").addEventListener("click", function () {
        r.flags = K.chipVal(sh, "flags") || [];
        close();
        unlockAudio();
        if (r.flags.length) return stopSheet(prog, ses, r);
        if (r.pain >= 4) return choice(T("pain_t"), T("pain_s"), [[T("soft"), "soft"], [T("normal"), "normal"], [T("skip"), "skip"]], function (v) { if (v === "skip") return; Player.start(prog, ses, r, v === "soft" ? { soft: true, minus: 1 } : {}); });
        if ((r.energy && r.energy <= 2) || (r.sleep && r.sleep <= 2)) return choice(T("low_t"), T("low_s"), [[T("minus"), "minus"], [T("keep"), "keep"]], function (v) { Player.start(prog, ses, r, v === "minus" ? { minus: 1 } : {}); });
        Player.start(prog, ses, r, {});
      });
    });
  }
  function choice(title, text, opts, cb) {
    K.sheet("<h2>" + esc(title) + '</h2><p class="small">' + esc(text) + '</p><div class="tr-choice">' + opts.map(function (o, i) { return '<button class="btn ' + (i === 0 ? "btn-gold" : "btn-ghost") + ' wide" data-c="' + o[1] + '">' + esc(o[0]) + "</button>"; }).join("") + "</div>", function (sh, close) {
      sh.querySelectorAll("[data-c]").forEach(function (b) { b.addEventListener("click", function () { close(); cb(b.dataset.c); }); });
    });
  }
  function stopSheet(prog, ses, r) {
    K.sheet('<h2>' + T("stop_t") + '</h2><p class="small">' + T("stop_s") + '</p><div class="tr-choice"><button class="btn btn-ghost wide" data-log>' + T("stop_log") + '</button><button class="btn btn-gold wide" data-ok>' + T("stop_ok") + "</button></div>", function (sh, close) {
      sh.querySelector("[data-ok]").addEventListener("click", close);
      sh.querySelector("[data-log]").addEventListener("click", function () {
        var w = { id: K.uid().replace(/[^a-z0-9]/g, "").slice(0, 20), pid: prog.id, pv: prog.version, sid: ses.id, title: ses.name, day: K.dkey(), start: new Date().toISOString(), end: new Date().toISOString(), dur: 0, done: 0, total: 0, sets: [], ready: r, aborted: "red_flags", fb: { pain: r.pain, msg: r.flags.join(", ") } };
        storeWorkout(w); close();
      });
    });
  }

  /* ---------- audio ---------- */
  var actx = null;
  function unlockAudio() {
    try { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === "suspended") actx.resume(); var o = actx.createOscillator(), g = actx.createGain(); g.gain.value = 0.0001; o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime + 0.02); } catch (e) {}
    try { if ("speechSynthesis" in window) { var u = new SpeechSynthesisUtterance(" "); u.volume = 0; speechSynthesis.speak(u); } } catch (e) {}
  }
  function beep(kind) {
    if (!st().sfx || !actx) return;
    try {
      var seq = { tick: [[880, 0.08]], go: [[988, 0.12], [1318, 0.22]], done: [[1046, 0.12], [784, 0.12], [1046, 0.2]], rest: [[660, 0.14]] }[kind] || [[880, 0.1]];
      var tt = actx.currentTime;
      seq.forEach(function (n) { var o = actx.createOscillator(), g = actx.createGain(); o.type = "sine"; o.frequency.value = n[0]; g.gain.setValueAtTime(0.0001, tt); g.gain.exponentialRampToValueAtTime(0.28, tt + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, tt + n[1]); o.connect(g); g.connect(actx.destination); o.start(tt); o.stop(tt + n[1] + 0.02); tt += n[1] + 0.04; });
    } catch (e) {}
  }
  var lastSpoken = 0;
  function voice(text, prio) {
    if (!st().voice || !text) return;
    // countdown and safety cues interrupt; a coaching cue never cuts another sentence
    if (!prio && "speechSynthesis" in window && speechSynthesis.speaking) return;
    lastSpoken = Date.now(); K.speakTTS(text);
  }
  function numWord(n) { return T("nums")[n] || String(n); }

  /* ---------- workout plan ---------- */
  function buildSteps(prog, ses, opts) {
    var steps = [];
    var lastFor = function () { for (var i = steps.length - 1; i >= 0; i--) if (steps[i].type === "work") return steps[i]; return null; };
    ses.blocks.forEach(function (b) {
      var items = b.items.filter(function (it) { return prog.ex[it.ex]; });
      if (!items.length) return;
      var exOf = function (it) { var id = it.ex; if (opts.soft && prog.ex[id] && prog.ex[id].reg && prog.ex[prog.ex[id].reg]) id = prog.ex[id].reg; return id; };
      if (b.kind === "straight") {
        items.forEach(function (it) {
          var p = progressed(prog, it), sets = Math.max(1, p.sets - (opts.minus && b.type === "main" && p.sets > 1 ? opts.minus : 0)), ex = prog.ex[exOf(it)], side = it.side || ex.uni;
          for (var n = 1; n <= sets; n++) {
            (side ? ["L", "R"] : [null]).forEach(function (sd, si) {
              steps.push({ type: "work", ex: ex.id, orig: it.ex, set: n, sets: sets, side: sd, reps: p.reps, sec: p.sec, tempo: it.tempo || "", load: it.load || "", note: it.note || "", block: b.type, kind: "straight" });
              if (side && si === 0) steps.push({ type: "rest", sec: 8, sideSwitch: true });
            });
            if (n < sets && it.rest) steps.push({ type: "rest", sec: it.rest });
          }
          steps.push({ type: "rest", sec: it.rest ? Math.min(it.rest, 60) : 20, transition: true });
        });
      } else {
        var rounds = b.rounds || 1;
        for (var r = 1; r <= rounds; r++) {
          items.forEach(function (it, ii) {
            var p = progressed(prog, it), ex = prog.ex[exOf(it)], side = it.side || ex.uni;
            (side ? ["L", "R"] : [null]).forEach(function (sd, si) {
              steps.push({ type: "work", ex: ex.id, orig: it.ex, set: r, sets: rounds, side: sd, reps: p.reps, sec: p.sec, tempo: it.tempo || "", load: it.load || "", note: it.note || "", block: b.type, kind: b.kind, round: r, rounds: rounds });
              if (side && si === 0) steps.push({ type: "rest", sec: 8, sideSwitch: true });
            });
            if (ii < items.length - 1 && (b.rest_ex || b.kind === "circuit")) steps.push({ type: "rest", sec: b.rest_ex || 15 });
          });
          if (r < rounds) steps.push({ type: "rest", sec: b.rest_round || 60, round: true });
        }
        steps.push({ type: "rest", sec: 20, transition: true });
      }
    });
    // drop rests at the very end and rests before nothing
    while (steps.length && steps[steps.length - 1].type === "rest") steps.pop();
    // mark first appearance of each exercise in a block (exercise explanation, phase A)
    var seen = {};
    steps.forEach(function (s) { if (s.type === "work") { var k = s.ex + "|" + s.block + "|" + s.kind; if (!seen[k] && (!s.round || s.round === 1)) { seen[k] = 1; s.intro = true; } } });
    return steps;
  }

  /* ---------- player (deterministic state machine) ---------- */
  var Player = (function () {
    var P = null, root = null, tick = null, lock = null;
    function persist() { if (!P) return; try { localStorage.setItem(CUR, JSON.stringify({ v: 1, pid: P.prog.id, pv: P.prog.version, sid: P.ses.id, title: P.ses.name, steps: P.steps, i: P.i, log: P.log, start: P.start, ready: P.ready, opts: P.opts, subs: P.subs, saved: Date.now() })); } catch (e) {} }
    function clear() { try { localStorage.removeItem(CUR); } catch (e) {} }
    function start(prog, ses, ready, opts) {
      var steps = buildSteps(prog, ses, opts || {});
      if (!steps.length) return;
      P = { prog: prog, ses: ses, steps: steps, i: 0, log: [], start: Date.now(), ready: ready || {}, opts: opts || {}, subs: [], state: "intro", ends: 0, paused: null, cueAt: 0, half: false, fired: {} };
      open(); go("intro");
    }
    function resume(prog, c) {
      var ses = prog.data.sessions.filter(function (x) { return x.id === c.sid; })[0];
      if (!ses || c.pid !== prog.id) { clear(); return; }
      unlockAudio();
      P = { prog: prog, ses: ses, steps: c.steps, i: c.i, log: c.log || [], start: c.start, ready: c.ready || {}, opts: c.opts || {}, subs: c.subs || [], state: "", ends: 0, paused: null, cueAt: 0, half: false, fired: {} };
      open();
      var s = P.steps[P.i];
      // an interrupted set is never marked as done: the client restarts it
      go(s && s.type === "work" ? "explain" : s ? "rest" : "done");
    }
    function open() {
      document.body.classList.add("wp-on");
      root = document.createElement("div"); root.className = "wp"; root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true");
      document.body.appendChild(root);
      getLock();
      tick = setInterval(loop, 200);
      document.addEventListener("visibilitychange", onVis);
    }
    function getLock() { try { if ("wakeLock" in navigator) navigator.wakeLock.request("screen").then(function (l) { lock = l; }).catch(function () {}); } catch (e) {} }
    function onVis() { if (document.visibilityState === "visible" && P) { getLock(); loop(); } }
    function close() {
      clearInterval(tick); tick = null; document.removeEventListener("visibilitychange", onVis);
      try { if (lock) lock.release(); } catch (e) {} lock = null;
      try { speechSynthesis.cancel(); } catch (e) {}
      if (root) root.remove(); root = null; document.body.classList.remove("wp-on"); P = null;
    }
    function step() { return P.steps[P.i]; }
    function ex(s) { return P.prog.ex[(s || step()).ex]; }
    function nextWork(from) { for (var j = (from == null ? P.i : from) + 1; j < P.steps.length; j++) if (P.steps[j].type === "work") return P.steps[j]; return null; }
    function remaining() { return P.paused != null ? P.paused : Math.max(0, (P.ends - Date.now()) / 1000); }
    function setTimer(sec) { P.ends = Date.now() + sec * 1000; P.dur = sec; P.fired = {}; P.half = false; }

    function go(state) {
      if (!P) return;
      P.state = state; P.paused = null;
      var s = step(), e = s && s.type === "work" ? ex(s) : null;
      persist();
      if (state === "intro") { voice(tp(T("v_session"), { s: P.ses.name, n: countEx(P.ses), m: estimate(P.prog, P.ses) }), true); draw(); return; }
      if (state === "explain") { voice(tp(T(P.i === 0 ? "v_ex" : "v_next_ex"), { e: bi(e.n) }), true); draw(); return; }
      if (state === "prep") { setTimer(st().prep || 5); voice(s.side ? T(s.side === "L" ? "v_side_L" : "v_side_R") + " " + T("v_pos") : T("v_pos"), true); draw(); return; }
      if (state === "work") {
        beep("go"); voice(T("v_go"), true);
        P.workStart = Date.now(); P.cueAt = Date.now() + 9000;
        if (s.sec) setTimer(s.sec); else { P.ends = 0; P.dur = 0; }
        draw(); return;
      }
      if (state === "record") { draw(); return; }
      if (state === "rest") {
        if (!s || s.type !== "rest") return advance();
        setTimer(s.sec);
        var nw = nextWork();
        if (s.sideSwitch) voice(T(nw && nw.side === "R" ? "v_side_R" : "v_side_L"), true);
        else if (s.transition && nw) voice(nw.block === "cooldown" && P.lastBlock !== "cooldown" ? T("v_cool") : "", true);
        else voice(T("v_rest"), true);
        draw(); return;
      }
      if (state === "done") { finish(); return; }
    }
    function logSet(extra) {
      var s = step(), e = ex(s);
      var entry = { ex: s.ex, orig: s.orig, name: bi(e.n), set: s.set, sets: s.sets, side: s.side, target: s.sec ? { sec: s.sec } : { reps: s.reps }, load: s.load, block: s.block, t: Math.round((Date.now() - (P.workStart || Date.now())) / 1000) };
      for (var k in extra) entry[k] = extra[k];
      P.log.push(entry);
      P.lastBlock = s.block;
    }
    function setDone(extra) {
      logSet(extra || {});
      beep("done"); voice(T("v_setdone"), true);
      advance(true);
    }
    function advance(afterSet) {
      P.i++;
      var s = step();
      if (!s) return go("done");
      if (s.type === "rest") return go("rest");
      // work step
      if (s.intro) return go("explain");
      if (st().auto || afterSet === "auto") return go("prep");
      draw("ready");
    }
    function skipExercise() {
      var cur = step(), id = cur.ex, blk = cur.block;
      // record each remaining set of this exercise as skipped: nothing is silently dropped
      while (P.i < P.steps.length) {
        var s = P.steps[P.i];
        if (s.type === "work" && (s.ex !== id || s.block !== blk)) break;
        if (s.type === "work") P.log.push({ ex: s.ex, orig: s.orig, name: bi(ex(s).n), set: s.set, sets: s.sets, side: s.side, target: s.sec ? { sec: s.sec } : { reps: s.reps }, block: s.block, skipped: true });
        P.i++;
      }
      while (P.i < P.steps.length && P.steps[P.i].type === "rest" && P.steps[P.i].transition) P.i++;
      if (P.i >= P.steps.length) return go("done");
      P.i--; advance();
    }
    function easier() {
      var cur = step(), e = ex(cur);
      if (!e.reg || !P.prog.ex[e.reg]) return;
      var from = cur.ex, to = e.reg;
      P.steps.forEach(function (s, j) { if (j >= P.i && s.type === "work" && s.ex === from && s.block === cur.block) s.ex = to; });
      P.subs.push({ from: from, to: to, at: P.i });
      persist(); draw();
    }
    function loop() {
      if (!P || P.paused != null) return;
      var s = step(); if (!s) return;
      var rem = remaining(), whole = Math.ceil(rem - 0.05);
      if (P.state === "prep") {
        if (!P.fired[whole] && whole > 0 && whole <= 5) { P.fired[whole] = 1; beep("tick"); voice(numWord(whole), true); }
        if (rem <= 0) return go("work");
      } else if (P.state === "work" && s.sec) {
        if (!P.half && s.sec >= 20 && rem <= s.sec / 2 && rem > 6) { P.half = true; voice(T("v_half"), true); }
        if (!P.fired[whole] && whole > 0 && whole <= 5) { P.fired[whole] = 1; beep("tick"); voice(numWord(whole), true); }
        if (rem <= 0) return setDone({ done: true });
        cue(rem);
      } else if (P.state === "work") {
        cue(99);
      } else if (P.state === "rest") {
        var nw = nextWork();
        if (rem <= 6 && rem > 5 && !P.fired.pre && !s.sideSwitch) { P.fired.pre = 1; if (nw && !nw.intro) voice(nw.set === nw.sets && nw.sets > 1 ? T("v_last") : T("v_next_set"), true); }
        if (!P.fired[whole] && whole > 0 && whole <= 3) { P.fired[whole] = 1; beep("tick"); }
        if (rem <= 0) return advance("auto");
      }
      update();
    }
    function cue(rem) {
      var mode = st().cues; if (mode === "off" || rem <= 7) return;
      var gap = mode === "low" ? 22000 : 13000;
      if (Date.now() < P.cueAt) return;
      P.cueAt = Date.now() + gap;
      var e = ex(), pool = lst(e.cues).concat(T("v_gen"));
      voice(pool[Math.floor(Math.random() * pool.length)], false);
    }
    function pause() { if (!P || P.paused != null) return; if (P.ends) P.paused = remaining(); else P.paused = 0; P.pauseAt = Date.now(); try { speechSynthesis.cancel(); } catch (e) {} draw(); }
    function resumeP() { if (!P || P.paused == null) return; if (P.ends) P.ends = Date.now() + P.paused * 1000; if (P.workStart) P.workStart += Date.now() - P.pauseAt; P.paused = null; draw(); }

    /* ----- drawing ----- */
    function ring(frac, big, small) {
      var r = 92, c = 2 * Math.PI * r;
      return '<div class="wp-ring"><svg viewBox="0 0 220 220"><circle cx="110" cy="110" r="' + r + '" class="rb"/><circle cx="110" cy="110" r="' + r + '" class="rf" stroke-dasharray="' + c + '" stroke-dashoffset="' + (c * (1 - Math.max(0, Math.min(1, frac)))) + '" transform="rotate(-90 110 110)"/></svg><div class="wp-ring-t"><b>' + big + "</b>" + (small ? "<small>" + small + "</small>" : "") + "</div></div>";
    }
    function progressBar() {
      var works = P.steps.filter(function (s) { return s.type === "work"; }).length, done = P.log.length;
      return '<div class="wp-prog"><i style="width:' + Math.round(done / Math.max(1, works) * 100) + '%"></i></div>';
    }
    function head(label) {
      return '<div class="wp-top"><button class="wp-x" data-a="quit" aria-label="' + T("p_quit") + '">✕</button><span>' + esc(label || P.ses.name) + "</span>" + (P.state === "work" || P.state === "rest" || P.state === "prep" ? '<button class="wp-x" data-a="' + (P.paused != null ? "resume" : "pause") + '" aria-label="' + T(P.paused != null ? "p_resume" : "p_pause") + '">' + (P.paused != null ? "▶" : "❚❚") + "</button>" : "<i></i>") + "</div>" + progressBar();
    }
    function setLabel(s) {
      var a = s.round ? tp(T("p_round"), { a: s.round, b: s.rounds }) : tp(T("p_set"), { a: s.set, b: s.sets });
      return a + (s.side ? " · " + T(s.side === "L" ? "p_side_L" : "p_side_R") : "");
    }
    function tgt(s, e) { return s.sec ? tp(T("sec"), { n: s.sec }) : tp(T("reps"), { n: s.reps }); }
    function tempoInfo(t) {
      var p = String(t || "").split(/[-–]/).map(Number); if (p.length < 3 || p.some(isNaN)) return "";
      var names = T("p_tempo_phase");
      return '<div class="wp-tempo" data-tempo="' + p.join(",") + '"><div class="wp-tempo-l">' + p.map(function (v, i) { return v ? "<span>" + names[i] + " " + v + " s</span>" : ""; }).join("") + '</div><div class="wp-tempo-bar"><i></i></div></div>';
    }
    function draw(sub) {
      if (!P || !root) return;
      var s = step(), e = s && s.type === "work" ? ex(s) : null, html = "";
      if (P.state === "intro") {
        var first = P.steps.filter(function (x) { return x.type === "work"; })[0];
        html = head(T("p_intro")) + '<div class="wp-body center"><p class="eyebrow">' + T("prog_by") + "</p><h1>" + esc(P.ses.name) + "</h1>" + (P.ses.objective ? '<p class="wp-lead">' + esc(P.ses.objective) + "</p>" : "") + '<div class="wp-meta"><span>' + tp(T("dur_est"), { n: estimate(P.prog, P.ses) }) + "</span><span>" + tp(T("ex_n"), { n: countEx(P.ses) }) + "</span></div>" + (first ? frames(P.prog.ex[first.ex], "intro") : "") + '</div><div class="wp-foot"><button class="btn btn-gold wide" data-a="begin">' + T("start") + "</button></div>";
      } else if (P.state === "explain" && e) {
        html = head(T("b_" + s.block)) + '<div class="wp-body"><h1>' + esc(bi(e.n)) + '</h1><p class="wp-sub">' + setLabel(s) + " · " + tgt(s, e) + (s.tempo ? " · " + tp(T("tempo"), { t: s.tempo }) : "") + (s.load ? " · " + esc(s.load) : "") + "</p>" + frames(e, "big") +
          (s.note ? '<div class="wp-note">' + esc(s.note) + "</div>" : "") +
          sec(T("p_why"), "<p>" + esc(bi(e.why)) + "</p>" + (P.prog.data.focus ? '<p class="wp-focus">' + T("pre_role") + " : " + esc(P.prog.data.focus) + "</p>" : "")) +
          sec(T("p_steps"), "<ol>" + lst(e.steps).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol>") +
          sec(T("p_cues"), "<ul>" + lst(e.cues).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>") +
          (lst(e.err).length ? sec(T("p_err"), "<ul>" + lst(e.err).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>") : "") +
          sec(T("p_br"), "<p>" + esc(bi(e.br)) + "</p>") +
          sec(T("p_mus"), "<p>" + (e.pm || []).map(function (m) { return MUS[m] ? MUS[m][lang() === "fr" ? 0 : 1] : m; }).join(", ") + "</p>") +
          sec(T("p_safe"), "<p>" + esc(bi(e.safe)) + "</p>") +
          '<div class="wp-alt">' + (e.reg && P.prog.ex[e.reg] ? '<button class="btn btn-ghost" data-a="easier">' + T("p_easier") + "</button>" : "") + '<button class="btn btn-ghost" data-a="skipex">' + T("p_skip_ex") + "</button></div></div>" +
          '<div class="wp-foot"><button class="btn btn-gold wide" data-a="ready">' + T("p_ready") + "</button></div>";
      } else if (sub === "ready" && e) {
        html = head(bi(e.n)) + '<div class="wp-body center"><h1>' + esc(bi(e.n)) + '</h1><p class="wp-sub">' + setLabel(s) + " · " + tgt(s, e) + "</p>" + frames(e, "big") + '</div><div class="wp-foot"><button class="btn btn-gold wide" data-a="ready">' + T("p_ready") + "</button></div>";
      } else if (P.state === "prep" && e) {
        html = head(bi(e.n)) + '<div class="wp-body center"><p class="wp-sub">' + setLabel(s) + "</p><h1>" + esc(bi(e.n)) + "</h1>" + ring(1, Math.ceil(remaining()), T("v_pos").replace(/\.$/, "")) + frames(e, "small") + "</div>" + pausedBadge();
      } else if (P.state === "work" && e) {
        var timed = !!s.sec;
        html = head(bi(e.n)) + '<div class="wp-body center"><p class="wp-sub">' + setLabel(s) + "</p><h1>" + esc(bi(e.n)) + "</h1>" +
          (timed ? ring(remaining() / s.sec, Math.ceil(remaining()), tgt(s, e)) : ring(1, s.reps, (lang() === "fr" ? "répétitions" : "reps") + ' · <span class="wp-el">0:00</span>')) +
          (s.tempo && !timed ? tempoInfo(s.tempo) : "") + frames(e, "small") + '<p class="wp-cue">' + esc(lst(e.cues)[0] || "") + "</p></div>" +
          (timed ? '<div class="wp-foot"><button class="btn btn-ghost wide" data-a="endset">' + T("p_done_set") + "</button></div>" : '<div class="wp-foot"><button class="btn btn-gold wide" data-a="repsdone">' + T("p_done_set") + "</button></div>") + pausedBadge();
      } else if (P.state === "record" && e) {
        html = head(bi(e.n)) + '<div class="wp-body center"><h1>' + T("p_done_set") + '</h1><p class="wp-sub">' + setLabel(s) + '</p><p class="eyebrow" style="margin-top:22px">' + T("p_reps_done") + '</p><div class="wp-step"><button data-a="r-">−</button><output id="wp-reps">' + s.reps + '</output><button data-a="r+">+</button></div><label class="field" style="max-width:260px;margin:14px auto 0"><span>' + T("p_load_used") + '</span><input id="wp-load" value="' + esc(s.load || "") + '" placeholder="kg"></label></div><div class="wp-foot"><button class="btn btn-gold wide" data-a="saverec">' + T("p_save") + "</button></div>";
      } else if (P.state === "rest" && s) {
        var nw = nextWork(), ne = nw ? P.prog.ex[nw.ex] : null;
        html = head(T("p_rest")) + '<div class="wp-body center"><h1>' + (s.sideSwitch ? T(nw && nw.side === "R" ? "p_side_R" : "p_side_L") : T("p_rest")) + "</h1>" + ring(remaining() / Math.max(1, s.sec), Math.ceil(remaining()), mmss(s.sec)) +
          (s.sideSwitch ? "" : '<p class="wp-lead">' + T("v_rest") + "</p>") +
          (ne ? '<div class="wp-next"><small>' + T("p_next") + "</small><b>" + esc(bi(ne.n)) + "</b><span>" + setLabel(nw) + " · " + tgt(nw, ne) + "</span>" + frames(ne, "mini") + "</div>" : "") +
          '</div><div class="wp-foot two"><button class="btn btn-ghost" data-a="add">' + T("p_add") + '</button><button class="btn btn-gold" data-a="skiprest">' + T("p_skiprest") + "</button></div>" + pausedBadge();
      }
      root.innerHTML = html;
      root.onclick = onClick;
      update();
    }
    function sec(title, body) { return '<details class="wp-sec"' + (title === T("p_steps") || title === T("p_why") ? " open" : "") + "><summary>" + title + "</summary>" + body + "</details>"; }
    function pausedBadge() { return P.paused != null ? '<div class="wp-paused"><b>' + T("p_paused") + '</b><button class="btn btn-gold" data-a="resume">' + T("p_resume") + "</button></div>" : ""; }
    function update() {
      if (!P || !root) return;
      var s = step();
      var rt = root.querySelector(".wp-ring");
      if (rt && (P.state === "prep" || P.state === "rest" || (P.state === "work" && s.sec))) {
        var rem = remaining(), tot = P.state === "prep" ? (st().prep || 5) : P.state === "rest" ? s.sec : s.sec;
        var c = 2 * Math.PI * 92, f = P.state === "prep" ? rem / tot : rem / Math.max(1, tot);
        rt.querySelector(".rf").setAttribute("stroke-dashoffset", c * (1 - Math.max(0, Math.min(1, f))));
        rt.querySelector("b").textContent = Math.max(0, Math.ceil(rem - 0.05));
        rt.classList.toggle("final", P.state === "work" && rem <= 5.05);
      }
      if (P.state === "work" && s && !s.sec) {
        var el = root.querySelector(".wp-el"), secs = (P.paused != null ? P.pauseAt : Date.now()) - P.workStart;
        if (el) el.textContent = mmss(secs / 1000);
        var tb = root.querySelector(".wp-tempo");
        if (tb) {
          var ph = tb.dataset.tempo.split(",").map(Number), cyc = ph.reduce(function (a, b) { return a + b; }, 0);
          if (cyc) { var x = (secs / 1000) % cyc, acc = 0, idx = 0; for (var i = 0; i < ph.length; i++) { if (x < acc + ph[i]) { idx = i; break; } acc += ph[i]; } var spans = tb.querySelectorAll(".wp-tempo-l span"); var k = 0; ph.forEach(function (v, j) { if (v) { if (spans[k]) spans[k].classList.toggle("on", j === idx); k++; } }); tb.querySelector("i").style.width = Math.round(((x - acc) / (ph[idx] || 1)) * 100) + "%"; }
        }
      }
    }
    function onClick(ev) {
      var b = ev.target.closest("[data-a]"); if (!b || !P) return;
      var a = b.dataset.a, s = step();
      if (a === "quit") { if (confirmBox(T("p_quit_q"))) { if (P.log.length) finish(true); else { clear(); close(); K.render(); } } return; }
      if (a === "pause") return pause();
      if (a === "resume") return resumeP();
      if (a === "begin") { P.i = 0; var f = step(); return f.type === "work" ? go(f.intro ? "explain" : "prep") : go("rest"); }
      if (a === "ready") return go("prep");
      if (a === "easier") return easier();
      if (a === "skipex") { if (confirmBox(T("p_skip_q"))) skipExercise(); return; }
      if (a === "endset") { return setDone({ done: true, early: Math.round(remaining()) }); }
      if (a === "repsdone") { P.restT = Math.round((Date.now() - P.workStart) / 1000); beep("rest"); return go("record"); }
      if (a === "r-" || a === "r+") { var o = root.querySelector("#wp-reps"); o.textContent = Math.max(0, Math.min(300, (+o.textContent) + (a === "r+" ? 1 : -1))); return; }
      if (a === "saverec") {
        var reps = +root.querySelector("#wp-reps").textContent, load = root.querySelector("#wp-load").value.trim().slice(0, 30);
        logSet({ done: true, reps: reps, load: load, t: P.restT });
        if (load) P.steps.forEach(function (x, j) { if (j > P.i && x.type === "work" && x.ex === s.ex) x.load = load; });
        voice(T("v_setdone"), true);
        return advance(true);
      }
      if (a === "add") { P.ends += 15000; P.fired = {}; return; }
      if (a === "skiprest") return advance("auto");
    }
    function confirmBox(q) { try { return window.confirm(q); } catch (e) { return true; } }

    /* ----- finish ----- */
    function finish(aborted) {
      var p = P; if (!p) return;
      var end = Date.now(), dur = Math.round((end - p.start) / 1000);
      var works = p.steps.filter(function (s) { return s.type === "work"; }).length;
      var done = p.log.filter(function (x) { return x.done; });
      var w = {
        id: K.uid().replace(/[^a-z0-9]/g, "").slice(0, 20), pid: p.prog.id, pv: p.prog.version, sid: p.ses.id, title: p.ses.name, day: K.dkey(), start: new Date(p.start).toISOString(), end: new Date(end).toISOString(), dur: dur,
        done: done.length, total: works, sets: p.log, subs: p.subs, ready: p.ready, opts: p.opts, aborted: aborted ? "stopped" : null
      };
      w.reps = done.reduce(function (a, x) { return a + (x.reps != null ? x.reps : x.target.reps || 0); }, 0);
      w.tut = done.reduce(function (a, x) { return a + (x.target.sec ? x.target.sec - (x.early || 0) : 0); }, 0);
      w.vol = done.reduce(function (a, x) { var kg = parseFloat(String(x.load || "").replace(",", ".")); return a + (isFinite(kg) && x.reps ? kg * x.reps : 0); }, 0);
      w.prs = prs(done);
      clear();
      if (!aborted) { beep("done"); voice(T("v_done"), true); }
      summary(w);
    }
    function prs(done) {
      var hist = {}; (S().wlog || []).forEach(function (w) { (w.sets || []).forEach(function (x) { if (x.done && x.reps) { var k = x.ex + "|" + (x.load || ""); hist[k] = Math.max(hist[k] || 0, x.reps); } }); });
      var out = {};
      done.forEach(function (x) { if (!x.reps) return; var k = x.ex + "|" + (x.load || ""); if (hist[k] && x.reps > hist[k] && (!out[x.ex] || x.reps > out[x.ex].reps)) out[x.ex] = { name: x.name, reps: x.reps, load: x.load }; });
      return Object.keys(out).map(function (k) { return out[k]; });
    }
    function summary(w) {
      var exn = {}; w.sets.forEach(function (x) { if (x.done) exn[x.ex] = 1; });
      var skipped = {}; w.sets.forEach(function (x) { if (x.skipped) skipped[x.name] = 1; });
      var stat = function (lab, val) { return '<div class="stat"><b>' + val + "</b><small>" + lab + "</small></div>"; };
      var sc = function (name, n, lo) { var o = ""; for (var i = lo; i <= n; i++) o += '<button type="button" data-v="' + i + '">' + i + "</button>"; return '<div class="dots wide" data-f="' + name + '">' + o + "</div>"; };
      var html = '<div class="wp-top"><i></i><span>' + esc(w.title) + '</span><i></i></div><div class="wp-body"><div class="wp-done-ic">' + ic("check") + "</div><h1 style='text-align:center'>" + T("d_title") + '</h1><div class="stats">' + stat(T("d_dur"), mmss(w.dur)) + stat(T("d_ex"), Object.keys(exn).length) + stat(T("d_sets"), w.done + "/" + w.total) + "</div>" +
        '<div class="stats">' + stat(T("d_reps"), w.reps) + stat(T("d_time"), mmss(w.tut)) + (w.vol ? stat(T("d_vol"), Math.round(w.vol) + " kg") : "") + "</div>" +
        (w.prs.length ? '<div class="wp-note">🏅 ' + T("d_pr") + " : " + w.prs.map(function (x) { return esc(x.name) + " " + x.reps + (x.load ? " × " + esc(x.load) : ""); }).join(", ") + "</div>" : "") +
        (Object.keys(skipped).length ? '<p class="small muted">' + T("d_skipped") + " : " + esc(Object.keys(skipped).join(", ")) + "</p>" : "") +
        "<h3>" + T("fb_t") + '</h3><label class="wp-l">' + T("fb_effort") + "</label>" + sc("effort", 10, 1) + '<label class="wp-l">' + T("fb_energy") + "</label>" + sc("energy", 5, 1) +
        '<label class="wp-l">' + T("fb_diff") + "</label>" + K.chips("diff", [["easy", T("fb_easy")], ["ok", T("fb_ok")], ["hard", T("fb_hard")]], "") +
        '<label class="wp-l">' + T("fb_pain") + '</label><div class="wp-range"><input type="range" min="0" max="10" value="0" id="fb-pain"><output>0</output></div><label class="field fb-where" hidden><span>' + T("fb_where") + '</span><input id="fb-where" maxlength="80"></label>' +
        '<label class="wp-l">' + T("fb_conf") + "</label>" + sc("conf", 5, 1) + '<label class="field"><span>' + T("fb_msg") + '</span><textarea id="fb-msg" rows="2" maxlength="400"></textarea></label></div><div class="wp-foot"><button class="btn btn-gold wide" data-a="fbsave">' + T("fb_save") + "</button></div>";
      if (!root) open();
      clearInterval(tick); tick = null; P = null;
      root.innerHTML = html; root.onclick = null;
      K.bindChips(root);
      var fb = { effort: 0, energy: 0, conf: 0, pain: 0 };
      root.querySelectorAll("[data-f]").forEach(function (g) { g.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; fb[g.dataset.f] = +b.dataset.v; g.querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", x === b); }); }); });
      var pr = root.querySelector("#fb-pain"); pr.addEventListener("input", function () { fb.pain = +pr.value; pr.nextElementSibling.textContent = pr.value; root.querySelector(".fb-where").hidden = fb.pain < 1; });
      root.querySelector('[data-a="fbsave"]').addEventListener("click", function () {
        fb.diff = K.chipVal(root, "diff") || ""; fb.where = root.querySelector("#fb-where").value.trim(); fb.msg = root.querySelector("#fb-msg").value.trim();
        w.fb = fb;
        var shared = storeWorkout(w);
        var msg = (fb.pain >= 4 ? T("fb_pain_warn") + " " : "") + (shared ? T("fb_shared") : T("fb_local"));
        close(); K.toast(fb.pain >= 4 ? T("fb_pain_warn") : shared ? T("fb_shared") : T("fb_local"));
        if (!shared || fb.pain >= 4) setTimeout(function () { K.sheet('<p class="small">' + esc(msg) + "</p>"); }, 300);
        K.render();
      });
    }
    return { start: start, resume: resume };
  })();

  function storeWorkout(w) {
    var s = S();
    s.wlog = (s.wlog || []).concat([w]).slice(-200);
    if (!w.aborted || w.done) {
      var d = K.day(w.day); d.h.train = 1; d.tr = d.tr || [];
      d.tr.push({ type: "strength", min: Math.max(1, Math.round(w.dur / 60)), rpe: (w.fb && w.fb.effort) || 0, note: w.title, wid: w.id });
    }
    K.save();
    if (s.share && s.auth) { fetch("/api/app/workout", { method: "POST", headers: { "content-type": "application/json", "x-app-token": s.auth.token }, body: JSON.stringify({ w: w }) }).catch(function () { s.wpend = (s.wpend || []).concat([w.id]); K.save(true); }); return true; }
    return false;
  }
  // workouts saved while offline (or before sharing) are sent when possible
  function flushPending() {
    var s = S(); if (!s.share || !s.auth || !s.wpend || !s.wpend.length) return;
    var ids = s.wpend.slice(); s.wpend = []; K.save(true);
    ids.forEach(function (id) { var w = (s.wlog || []).filter(function (x) { return x.id === id; })[0]; if (w) fetch("/api/app/workout", { method: "POST", headers: { "content-type": "application/json", "x-app-token": s.auth.token }, body: JSON.stringify({ w: w }) }).catch(function () { s.wpend.push(id); K.save(true); }); });
  }
  function savedCur() { try { var c = JSON.parse(localStorage.getItem(CUR) || "null"); if (c && Date.now() - c.saved < 6 * 3600 * 1000) return c; } catch (e) {} return null; }

  // card on the Today screen
  function todayCard() {
    var prog = cached(); if (!prog) return "";
    var ss = sessionsOn(prog, isoDow()); if (!ss.length) return "";
    var ses = ss[0], done = doneOn(K.dkey(), ses.id);
    return '<section class="card tr-today' + (done ? " done" : "") + '"><div class="tr-ses-h"><div><p class="eyebrow" style="margin:0 0 4px">' + T("today") + "</p><b>" + esc(ses.name) + "</b><small>" + tp(T("dur_est"), { n: estimate(prog, ses) }) + " · " + tp(T("ex_n"), { n: countEx(ses) }) + "</small></div>" + (done ? '<span class="tr-ok">' + ic("check") + "</span>" : '<button class="btn btn-gold" data-train-go>' + T("start") + "</button>") + "</div></section>";
  }
  function bindToday(el) {
    var b = el.querySelector("[data-train-go]");
    if (b) b.addEventListener("click", function () { var prog = cached(); var ss = prog && sessionsOn(prog, isoDow()); if (ss && ss[0]) preWorkout(prog, ss[0]); });
  }
  window.INNE_TRAIN = { view: view, label: function () { return T("tab"); }, todayCard: todayCard, bindToday: bindToday, flush: flushPending, refresh: fetchProgram };
  if (S().auth && !S().auth.revoked && S().profile && S().profile.done && !document.querySelector(".sheet-bg,.coach,.reader,.night,.voice-card")) K.render();
})();
