/* INNÉ app — texts for the guide reader, levels, daily/weekly/monthly reviews, the voice coach and Health import. */
(function () {
  var C = window.INNE_APP;
  Object.assign(C.ui.fr, {
    // guide
    book_t: "Ton guide", book_sub_men: "The Reconnection Protocol · Édition homme", book_sub_women: "The Reconnection Protocol · Édition femme",
    book_get: "Ouvrir le guide", book_loading: "Chargement du guide…", book_soon: "Le guide arrive très bientôt dans l'appli.", book_err: "Impossible de charger le guide. Vérifie ta connexion.",
    book_continue: "Continuer la lecture", book_start: "Commencer la lecture", book_read: "lu", book_en: "Le guide complet est en anglais. L'essentiel de chaque chapitre est résumé en français juste au-dessus.",
    book_key: "L'essentiel en français", book_missions: "Tes missions de ce chapitre", book_done: "Chapitre terminé", book_done_ok: "Chapitre terminé ✓", book_back: "Retour",
    book_intro: "Introduction", book_end: "Conclusion", book_tracker: "Suivi de la semaine", book_lessons: "Résumés rapides", mission_now: "Ta mission du moment", mission_open: "Voir le chapitre", mission_done: "Mission faite",
    // levels
    lvl: ["Graine", "Germe", "Pousse", "Jeune plant", "Arbuste", "Jeune arbre", "Arbre", "Arbre INNÉ"],
    lvl_t: "Mon arbre", lvl_pts: "pts", lvl_next: "Encore {n} pts pour devenir : {name}", lvl_max: "Tu es devenu ton propre arbre INNÉ. Continue à en prendre soin.", lvl_up: "Nouveau niveau !", lvl_titles: "Mes titres", lvl_none: "Tes titres apparaîtront ici à la fin du mois.",
    lvl_story: "Au début, tu es une petite graine : tu ne connais pas encore ton instinct. Chaque bonne action la fait grandir, jusqu'à devenir l'arbre INNÉ.",
    // daily review
    rev_btn: "Faire mon bilan du jour", rev_t: "Bilan du jour", rev_sm_q: "Combien de temps as-tu passé sur les réseaux sociaux aujourd'hui ?", rev_sm_hint: "Regarde dans Réglages → Temps d'écran (iPhone) ou Bien-être numérique (Android).",
    sm_20: "Moins de 30 min", sm_45: "30 min à 1 h", sm_75: "1 h à 1 h 30", sm_120: "Plus de 1 h 30", rev_next: "Voir mon bilan", rev_close: "Continuer",
    rev_line_hab: "Habitudes faites : {n} sur {t}", rev_line_all: "Tous tes objectifs de la journée sont remplis", rev_line_water: "Hydratation au top : {n} verres", rev_line_steps: "{n} pas aujourd'hui",
    rev_line_check: "Check-in du jour rempli", rev_line_meals: "{n} repas notés", rev_line_bal: "Alimentation équilibrée : {n} repas avec protéines et végétaux", rev_line_cr: "Tu as résisté à {n} envie(s) de sucreries",
    rev_line_mis: "{n} mission(s) du guide accomplie(s)", rev_line_sm: "Réseaux sociaux sous contrôle", rev_line_rev: "Bilan du jour fait",
    rev_msg_great: "Super journée, {name} ! Tu es sur la bonne route. Continue comme ça.", rev_msg_good: "Belle journée, {name}. Chaque petit pas compte, continue.", rev_msg_low: "Journée plus calme, {name}. Ce n'est pas grave : demain, on repart d'une habitude.",
    // week / month
    wk_t: "Bilan de la semaine", mo_t: "Bilan du mois", wk_days: "jours où tu as fait au moins 6 habitudes", wk_steps: "jours à 7 000 pas ou plus", wk_sleep: "de sommeil en moyenne", wk_cr: "envies de sucreries évitées", wk_read: "chapitres lus",
    mo_gift: "Ton cadeau du mois", mo_bonus: "+{n} pts bonus", mo_title: "Nouveau titre : {t}", mo_science: "Ce que disent les études", mo_note: "Ces chiffres viennent d'études menées sur de grands groupes de personnes : ils montrent une association, pas une garantie pour toi. INNÉ n'est pas un avis médical.",
    // voice coach (Jarvis)
    co_t: "Parler à INNÉ", co_ph: "Écris ou appuie sur le micro…", co_mic: "Parler", co_listen: "Je t'écoute…", co_send: "Envoyer", co_err: "Je n'ai pas pu répondre. Réessaie dans un instant.", co_limit: "On a beaucoup parlé aujourd'hui ! On se retrouve demain.",
    co_hello: "Salut {name}. Je suis là pour t'accompagner. Dis-moi ce que tu manges, comment tu te sens, ou demande-moi un conseil.", co_meal: "C'est bientôt l'heure de manger, {name}. Qu'est-ce que tu prévois ? Je te dis quelle option est la meilleure.",
    co_nomic: "Le micro n'est pas disponible sur ce téléphone : écris ta question.",
    hab_done: "Fait ✓", hab_skip: "Pas aujourd'hui", hab_of: "Habitude {n} sur {t}", hab_all: "Toutes tes habitudes du jour sont notées. Touche une icône pour changer ta réponse.",
    dict_t: "Ou décris ton repas à voix haute", dict_btn: "Dicter mon repas", dict_rec: "J'écoute… décris ce que tu manges", dict_stop: "Arrêter", dict_cancel: "Annuler", dict_use: "Utiliser ce texte", dict_again: "Recommencer",
    dict_polish: "Retranscription en cours…", dict_err: "Impossible d'accéder au micro. Autorise-le dans les réglages du téléphone.", dict_empty: "Je n'ai rien entendu. Réessaie en parlant près du téléphone.", dict_saved: "Vocal ajouté au repas", dict_voice: "Vocal",
    voice_pick: "Voix", voice_auto: "Automatique (la plus naturelle)", voice_tip: "Pour une voix bien plus naturelle sur iPhone : Réglages → Accessibilité → Contenu énoncé → Voix → Français → télécharge « Amélie (Premium) » ou « Thomas (Premium) ». Sur Android : Paramètres → Synthèse vocale → installe les voix haute qualité de Google.", crave_pass: "Je passe mon tour 💪", crave_take: "Je le prends quand même", crave_passed: "Bravo, +15 pts !", crave_taken: "Noté. Savoure-le tranquillement, sans culpabiliser.",
    rt_btn: "Commencer ma routine du matin", rt_done: "C'est fait", rt_skip: "Passer",
    rt_1: "Bonjour {name}. Il est {h}. Lève-toi et va voir la lumière du soleil pendant 10 minutes, sans regarder ton téléphone. Ça règle ton horloge interne et ton corps libère les bonnes hormones pour te réveiller en douceur. Appuie sur « C'est fait » en revenant.",
    rt_2: "Bravo. Maintenant, bois un grand verre d'eau : pendant la nuit, ton corps s'est déshydraté et il a besoin de se réhydrater pour bien démarrer.",
    rt_3: "Parfait. Place au petit-déjeuner : il recharge tes réserves de glycogène, vidées pendant la nuit. Un fruit est une très bonne idée. Qu'est-ce que tu as sous la main ? Dis-le-moi et je te conseille.",
    rt_end: "Belle journée, {name}. Tu as très bien commencé.",
    // night mode
    nm_t: "Mode nuit et réveil en douceur", nm_d: "Laisse ton téléphone branché, l'appli ouverte sur ce mode. À l'heure choisie, une musique douce monte, puis INNÉ te parle pour te lever.", nm_at: "Heure du réveil", nm_go: "Lancer le mode nuit",
    nm_screen: "Réveil à {h}", nm_tip: "Branche ton téléphone et laisse l'écran allumé. Touche l'écran pour quitter.", nm_stop: "Quitter le mode nuit", nm_up: "Je suis levé(e)", nm_snooze: "Encore 5 min", nm_nolock: "Garde l'écran allumé : ce téléphone ne permet pas de le bloquer automatiquement.",
    nm_say: "Il est {h}, {name}. Il est l'heure de te lever et d'aller voir la lumière du soleil. Ne touche pas encore ton téléphone.",
    // health import
    hk_t: "Santé et Apple Watch", hk_d: "Récupère automatiquement tes pas et ton sommeil depuis l'app Santé de l'iPhone (et donc de ton Apple Watch), grâce à un Raccourci qui s'exécute chaque soir.",
    hk_key: "Ta clé personnelle (à coller dans le Raccourci)", hk_copy: "Copier ma clé", hk_copied: "Clé copiée", hk_last: "Dernières données reçues", hk_none: "Aucune donnée reçue pour l'instant.", hk_guide: "Installer le Raccourci (une seule fois)",
    hk_steps: ["Ouvre l'app <b>Raccourcis</b> → onglet <b>Automatisation</b> → <b>+</b> → <b>Heure de la journée</b> → 21 h 30, <b>Quotidien</b>, <b>Exécuter immédiatement</b>.",
      "Ajoute <b>Rechercher des échantillons de santé</b> : Type <b>Pas</b>, Date de début <b>aujourd'hui</b>. Puis <b>Calculer des statistiques</b> → <b>Somme</b>.",
      "Ajoute <b>Rechercher des échantillons de santé</b> : Type <b>Analyse du sommeil</b>, Valeur <b>Endormi</b>, Date de début <b>au cours des 1 derniers jours</b>. Puis <b>Obtenir les détails</b> → <b>Durée</b>, puis <b>Calculer des statistiques</b> → <b>Somme</b>.",
      "Ajoute <b>Obtenir le contenu de l'URL</b> : <b>https://kenjiinne.com/api/app/health</b>, Méthode <b>POST</b>, Corps <b>JSON</b> avec 3 champs : <b>k</b> = ta clé, <b>steps</b> = le total des pas, <b>sleep</b> = le total du sommeil.",
      "Touche ▶︎ pour tester : tes chiffres apparaissent ici. Ensuite, c'est automatique chaque soir.", "<b>Android</b> : l'app Santé n'est pas accessible ; note tes pas à la main dans « Mes pas du jour »."],
  });
  Object.assign(C.ui.en, {
    book_t: "Your guide", book_sub_men: "The Reconnection Protocol · Men's edition", book_sub_women: "The Reconnection Protocol · Women's edition",
    book_get: "Open the guide", book_loading: "Loading the guide…", book_soon: "The guide is coming to the app very soon.", book_err: "Couldn't load the guide. Check your connection.",
    book_continue: "Continue reading", book_start: "Start reading", book_read: "read", book_en: "",
    book_key: "Key points", book_missions: "Your missions for this chapter", book_done: "Chapter finished", book_done_ok: "Chapter finished ✓", book_back: "Back",
    book_intro: "Introduction", book_end: "Conclusion", book_tracker: "Weekly tracker", book_lessons: "Quick summaries", mission_now: "Your current mission", mission_open: "See the chapter", mission_done: "Mission done",
    lvl: ["Seed", "Sprout", "Shoot", "Young plant", "Shrub", "Young tree", "Tree", "INNÉ tree"],
    lvl_t: "My tree", lvl_pts: "pts", lvl_next: "{n} more pts to become: {name}", lvl_max: "You have become your own INNÉ tree. Keep taking care of it.", lvl_up: "Level up!", lvl_titles: "My titles", lvl_none: "Your titles will appear here at the end of the month.",
    lvl_story: "At first you are a small seed: you don't know your instinct yet. Every good action makes it grow, until it becomes the INNÉ tree.",
    rev_btn: "Do my daily review", rev_t: "Daily review", rev_sm_q: "How much time did you spend on social media today?", rev_sm_hint: "Check Settings → Screen Time (iPhone) or Digital Wellbeing (Android).",
    sm_20: "Under 30 min", sm_45: "30 min to 1 h", sm_75: "1 h to 1 h 30", sm_120: "Over 1 h 30", rev_next: "See my review", rev_close: "Continue",
    rev_line_hab: "Habits done: {n} of {t}", rev_line_all: "All your goals for the day are done", rev_line_water: "Great hydration: {n} glasses", rev_line_steps: "{n} steps today",
    rev_line_check: "Daily check-in filled in", rev_line_meals: "{n} meals logged", rev_line_bal: "Balanced eating: {n} meals with protein and plants", rev_line_cr: "You resisted {n} sugar craving(s)",
    rev_line_mis: "{n} guide mission(s) completed", rev_line_sm: "Social media under control", rev_line_rev: "Daily review done",
    rev_msg_great: "Great day, {name}! You're on the right track. Keep it up.", rev_msg_good: "Nice day, {name}. Every small step counts, keep going.", rev_msg_low: "A quieter day, {name}. That's okay: tomorrow, start again with one habit.",
    wk_t: "Weekly review", mo_t: "Monthly review", wk_days: "days with at least 6 habits", wk_steps: "days with 7,000+ steps", wk_sleep: "of sleep on average", wk_cr: "sugar cravings avoided", wk_read: "chapters read",
    mo_gift: "Your gift this month", mo_bonus: "+{n} bonus pts", mo_title: "New title: {t}", mo_science: "What studies show", mo_note: "These figures come from studies of large groups of people: they show an association, not a guarantee for you. INNÉ is not medical advice.",
    co_t: "Talk to INNÉ", co_ph: "Type or tap the mic…", co_mic: "Talk", co_listen: "I'm listening…", co_send: "Send", co_err: "I couldn't answer. Try again in a moment.", co_limit: "We've talked a lot today! See you tomorrow.",
    co_hello: "Hi {name}. I'm here with you. Tell me what you're eating, how you feel, or ask me for advice.", co_meal: "It's almost time to eat, {name}. What are you planning? I'll tell you the best option.",
    co_nomic: "The mic isn't available on this phone: type your question.",
    hab_done: "Done ✓", hab_skip: "Not today", hab_of: "Habit {n} of {t}", hab_all: "All your habits for today are logged. Tap an icon to change your answer.",
    dict_t: "Or describe your meal out loud", dict_btn: "Dictate my meal", dict_rec: "Listening… describe what you're eating", dict_stop: "Stop", dict_cancel: "Cancel", dict_use: "Use this text", dict_again: "Start again",
    dict_polish: "Transcribing…", dict_err: "Can't access the mic. Allow it in your phone settings.", dict_empty: "I didn't hear anything. Try again closer to the phone.", dict_saved: "Voice note added to the meal", dict_voice: "Voice note",
    voice_pick: "Voice", voice_auto: "Automatic (most natural)", voice_tip: "For a much more natural voice on iPhone: Settings → Accessibility → Spoken Content → Voices → English → download a “Premium” or “Enhanced” voice. On Android: Settings → Text-to-speech → install Google's high-quality voices.", crave_pass: "I'll pass 💪", crave_take: "I'll have it anyway", crave_passed: "Well done, +15 pts!", crave_taken: "Noted. Enjoy it calmly, without guilt.",
    rt_btn: "Start my morning routine", rt_done: "Done", rt_skip: "Skip",
    rt_1: "Good morning {name}. It's {h}. Get up and go see the sunlight for 10 minutes, without looking at your phone. It sets your internal clock and your body releases the right hormones to wake you up gently. Tap “Done” when you're back.",
    rt_2: "Well done. Now drink a big glass of water: your body dehydrated during the night and needs to rehydrate to start well.",
    rt_3: "Perfect. Time for breakfast: it replenishes your glycogen stores, used up during the night. A piece of fruit is a great idea. What do you have at hand? Tell me and I'll advise you.",
    rt_end: "Have a great day, {name}. You started really well.",
    nm_t: "Night mode and gentle wake-up", nm_d: "Leave your phone plugged in with the app open on this mode. At the chosen time, soft music rises, then INNÉ talks to get you up.", nm_at: "Wake-up time", nm_go: "Start night mode",
    nm_screen: "Wake-up at {h}", nm_tip: "Plug in your phone and keep the screen on. Tap the screen to leave.", nm_stop: "Leave night mode", nm_up: "I'm up", nm_snooze: "5 more min", nm_nolock: "Keep the screen on: this phone can't keep it awake automatically.",
    nm_say: "It's {h}, {name}. Time to get up and go see the sunlight. Don't touch your phone yet.",
    hk_t: "Health and Apple Watch", hk_d: "Automatically get your steps and sleep from the iPhone Health app (and so from your Apple Watch), with a Shortcut that runs every evening.",
    hk_key: "Your personal key (paste it in the Shortcut)", hk_copy: "Copy my key", hk_copied: "Key copied", hk_last: "Latest data received", hk_none: "No data received yet.", hk_guide: "Install the Shortcut (only once)",
    hk_steps: ["Open the <b>Shortcuts</b> app → <b>Automation</b> tab → <b>+</b> → <b>Time of Day</b> → 9:30 pm, <b>Daily</b>, <b>Run Immediately</b>.",
      "Add <b>Find Health Samples</b>: Type <b>Steps</b>, Start Date <b>today</b>. Then <b>Calculate Statistics</b> → <b>Sum</b>.",
      "Add <b>Find Health Samples</b>: Type <b>Sleep Analysis</b>, Value <b>Asleep</b>, Start Date <b>in the last 1 day</b>. Then <b>Get Details</b> → <b>Duration</b>, then <b>Calculate Statistics</b> → <b>Sum</b>.",
      "Add <b>Get Contents of URL</b>: <b>https://kenjiinne.com/api/app/health</b>, Method <b>POST</b>, Request Body <b>JSON</b> with 3 fields: <b>k</b> = your key, <b>steps</b> = total steps, <b>sleep</b> = total sleep.",
      "Tap ▶︎ to test: your numbers appear here. Then it's automatic every evening.", "<b>Android</b>: the Health app isn't reachable; log your steps by hand in “My steps today”."],
  });
  C.titles = {
    fr: { light: "Maître(sse) de la lumière du matin", water: "Source d'eau vive", steps: "Grand(e) marcheur(se)", sleep: "Sommeil réparateur", food: "Assiette vivante", cr: "Plus fort(e) que le sucre", read: "Lecteur(rice) INNÉ", screens: "Esprit libre", habits: "Constance INNÉ" },
    en: { light: "Master of morning light", water: "Living spring", steps: "Great walker", sleep: "Restorative sleep", food: "Living plate", cr: "Stronger than sugar", read: "INNÉ reader", screens: "Free mind", habits: "INNÉ consistency" },
  };
  /* Sentences drawn from published studies (association, not individual promises). */
  C.science = {
    fr: {
      steps: "Marcher au moins 7 000 pas par jour est associé à un risque de mortalité 50 à 70 % plus bas qu'en dessous de 7 000 pas (Paluch et al., JAMA Network Open, 2021).",
      sleep: "Dormir 7 heures ou plus est recommandé aux adultes : dormir moins est associé à plus de prise de poids, de diabète, d'hypertension et de maladies cardiaques (American Academy of Sleep Medicine, 2015).",
      food: "Manger environ 800 g de fruits et légumes par jour est associé à un risque de mortalité prématurée environ 31 % plus bas (Aune et al., International Journal of Epidemiology, 2017).",
      train: "30 à 60 minutes de renforcement musculaire par semaine sont associées à un risque de mortalité 10 à 20 % plus bas (Momma et al., British Journal of Sports Medicine, 2022).",
      cr: "Une forte consommation d'aliments ultra-transformés est associée à plus de maladies cardiovasculaires, de diabète de type 2 et de troubles de l'humeur (Lane et al., BMJ, 2024).",
      screens: "Limiter les réseaux sociaux à 30 minutes par jour pendant 3 semaines a réduit la solitude et les symptômes dépressifs (Hunt et al., Journal of Social and Clinical Psychology, 2018).",
      light: "La lumière du jour le matin est le signal principal qui cale l'horloge interne : elle aide à s'endormir plus facilement le soir (recherches sur le rythme circadien).",
    },
    en: {
      steps: "Walking at least 7,000 steps a day is associated with a 50 to 70% lower risk of mortality than fewer than 7,000 (Paluch et al., JAMA Network Open, 2021).",
      sleep: "Adults are advised to sleep 7 hours or more: sleeping less is associated with weight gain, diabetes, high blood pressure and heart disease (American Academy of Sleep Medicine, 2015).",
      food: "Eating about 800 g of fruit and vegetables a day is associated with about a 31% lower risk of premature death (Aune et al., International Journal of Epidemiology, 2017).",
      train: "30 to 60 minutes of muscle-strengthening activity a week is associated with a 10 to 20% lower risk of mortality (Momma et al., British Journal of Sports Medicine, 2022).",
      cr: "High intake of ultra-processed foods is associated with more cardiovascular disease, type 2 diabetes and mood disorders (Lane et al., BMJ, 2024).",
      screens: "Limiting social media to 30 minutes a day for 3 weeks reduced loneliness and depressive symptoms (Hunt et al., Journal of Social and Clinical Psychology, 2018).",
      light: "Morning daylight is the main signal that sets the internal clock: it helps you fall asleep more easily at night (circadian rhythm research).",
    },
  };
  C.levels = [0, 300, 800, 1600, 2800, 4400, 6400, 9000];
})();
