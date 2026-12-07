# INNÉ foundational exercise library (bilingual). Built into INNE-site/app-data/exercises.json
# Fields: id, names, equipment, pattern, primary/secondary muscles, level 1-5, mode r|t, unilateral,
# default prescription (sets, reps|sec, rest s, tempo), poses (start,end), prop, joints, impact,
# purpose, steps, cues, mistakes, breathing, safety, regression, progression.
EX = []
def E(id, fr, en, eq, pat, pm, sm, lvl, mode, uni, d, poses, prop, joints, impact,
      why, steps, cues, errs, br, safe, reg=None, prog=None, goals=None):
    EX.append(dict(id=id, n=dict(fr=fr, en=en), eq=eq, pat=pat, pm=pm, sm=sm, lvl=lvl, mode=mode, uni=uni,
                   d=dict(sets=d[0], reps=d[1] if mode == "r" else 0, sec=d[1] if mode == "t" else 0, rest=d[2], tempo=d[3]),
                   poses=poses, prop=prop, joints=joints, impact=impact,
                   why=dict(fr=why[0], en=why[1]),
                   steps=dict(fr=steps[0], en=steps[1]), cues=dict(fr=cues[0], en=cues[1]),
                   err=dict(fr=errs[0], en=errs[1]), br=dict(fr=br[0], en=br[1]), safe=dict(fr=safe[0], en=safe[1]),
                   reg=reg, prog=prog, goals=goals or []))

BR_PUSH = ("Inspire en descendant, expire en poussant.", "Breathe in on the way down, breathe out as you push.")
BR_PULL = ("Expire en tirant, inspire en revenant.", "Breathe out as you pull, breathe in on the way back.")
BR_SQ = ("Inspire en descendant, expire en remontant.", "Breathe in on the way down, breathe out on the way up.")
BR_HOLD = ("Respire calmement par le nez, sans bloquer.", "Breathe calmly through your nose, never hold your breath.")
BR_CORE = ("Expire lentement pendant l'effort, côtes basses.", "Breathe out slowly during the effort, ribs down.")
SAFE_KNEE = ("Arrête si une douleur vive apparaît au genou. Amplitude sans douleur uniquement.", "Stop if you feel sharp knee pain. Pain-free range only.")
SAFE_BACK = ("Garde le dos neutre. Arrête en cas de douleur lombaire vive.", "Keep a neutral spine. Stop if you feel sharp low-back pain.")
SAFE_SH = ("Reste dans une amplitude sans douleur pour l'épaule.", "Stay in a pain-free shoulder range.")
SAFE_GEN = ("Arrête en cas de douleur vive, de vertige ou d'essoufflement anormal.", "Stop if you feel sharp pain, dizziness or unusual breathlessness.")
SAFE_WRIST = ("Si les poignets gênent, passe sur les avant-bras ou sur des poings fermés.", "If your wrists hurt, use your forearms or closed fists.")

# ---------------- Bodyweight: lower body ----------------
E("squat_bw", "Squat au poids du corps", "Bodyweight squat", ["none"], "squat", ["quads", "glutes"], ["hams", "core", "adductors"], 1, "r", False, (3, 12, 60, "3-1-1-0"), ("stand", "squat"), None, ["knee", "hip", "ankle"], "low",
  ("Base de tous les mouvements du bas du corps : force des jambes et contrôle du genou.", "The foundation of lower-body movement: leg strength and knee control."),
  (["Pieds largeur d'épaules, pointes légèrement ouvertes.", "Pousse les hanches en arrière et plie les genoux, buste fier.", "Descends jusqu'à ce que les cuisses soient proches de l'horizontale, puis pousse dans le sol pour remonter."],
   ["Feet shoulder-width apart, toes slightly turned out.", "Push your hips back and bend your knees, chest proud.", "Lower until your thighs are close to parallel, then drive through the floor to stand."]),
  (["Genoux dans l'axe des orteils", "Poids sur tout le pied", "Buste long"], ["Knees in line with your toes", "Weight across the whole foot", "Long spine"]),
  (["Genoux qui rentrent vers l'intérieur", "Talons qui décollent"], ["Knees caving inward", "Heels lifting"]), BR_SQ, SAFE_KNEE, "squat_box", "squat_goblet_kb", ["foundation", "endurance", "tone"])
E("squat_box", "Squat sur chaise", "Box squat to chair", ["bench"], "squat", ["quads", "glutes"], ["hams", "core"], 1, "r", False, (3, 10, 60, "3-1-1-0"), ("stand", "squat"), "bench_back", ["knee", "hip"], "low",
  ("Version guidée du squat : la chaise donne un repère de profondeur et rassure.", "A guided squat: the chair gives you a depth target and confidence."),
  (["Tiens-toi devant une chaise stable, pieds largeur d'épaules.", "Assieds-toi lentement en poussant les hanches en arrière.", "Effleure la chaise sans te relâcher, puis relève-toi."],
   ["Stand in front of a stable chair, feet shoulder-width apart.", "Sit back slowly by pushing your hips back.", "Lightly touch the chair without relaxing, then stand up."]),
  (["Descends en 3 secondes", "Ne t'affale pas sur la chaise"], ["Lower in 3 seconds", "Don't drop onto the chair"]),
  (["Se laisser tomber", "Pencher le buste trop en avant"], ["Dropping down", "Leaning far forward"]), BR_SQ, SAFE_KNEE, None, "squat_bw", ["foundation"])
E("wall_sit", "Chaise au mur", "Wall sit", ["none"], "squat", ["quads"], ["glutes", "core"], 1, "t", False, (3, 30, 45, ""), ("wallsit", "wallsit"), None, ["knee"], "low",
  ("Endurance isométrique des cuisses, sans impact.", "Isometric thigh endurance with no impact."),
  (["Dos contre le mur, pieds à environ 50 cm du mur.", "Glisse vers le bas jusqu'à ce que les genoux soient pliés à environ 90°.", "Tiens la position en gardant le dos collé au mur."],
   ["Back against a wall, feet about 50 cm away.", "Slide down until your knees are bent about 90°.", "Hold, keeping your back against the wall."]),
  (["Genoux au-dessus des chevilles", "Respire régulièrement"], ["Knees over ankles", "Keep breathing"]),
  (["Genoux qui dépassent largement les orteils", "Bloquer la respiration"], ["Knees far past the toes", "Holding your breath"]), BR_HOLD, SAFE_KNEE, None, None, ["foundation", "endurance"])
E("lunge_rev", "Fente arrière", "Reverse lunge", ["none"], "lunge", ["quads", "glutes"], ["hams", "adductors", "core"], 2, "r", True, (3, 10, 60, "2-1-1-0"), ("stand", "lunge"), None, ["knee", "hip"], "low",
  ("Force unilatérale et équilibre ; plus douce pour les genoux que la fente avant.", "Single-leg strength and balance; easier on the knees than a forward lunge."),
  (["Debout, pieds largeur de hanches.", "Recule d'un grand pas et descends jusqu'à ce que le genou arrière frôle le sol.", "Pousse dans le talon avant pour revenir debout."],
   ["Stand with feet hip-width apart.", "Take a long step back and lower until your back knee nearly touches the floor.", "Push through your front heel to return to standing."]),
  (["Buste vertical", "Genou avant au-dessus de la cheville"], ["Upright torso", "Front knee over the ankle"]),
  (["Pas trop court", "Genou avant qui rentre"], ["Step too short", "Front knee caving in"]), BR_SQ, SAFE_KNEE, "split_squat", "split_bulgarian", ["tone", "strength"])
E("split_squat", "Fente statique", "Split squat", ["none"], "lunge", ["quads", "glutes"], ["adductors", "core"], 1, "r", True, (3, 10, 60, "2-1-1-0"), ("lunge", "lunge"), None, ["knee", "hip"], "low",
  ("Apprend la fente sans déplacement : stabilité du bassin et du genou.", "Teaches the lunge without stepping: pelvis and knee stability."),
  (["Place-toi en fente, un pied devant, un pied derrière.", "Descends verticalement en pliant les deux genoux.", "Remonte sans bouger les pieds."],
   ["Stand in a split stance, one foot forward, one back.", "Lower straight down by bending both knees.", "Rise without moving your feet."]),
  (["Descends comme dans un ascenseur", "Bassin de face"], ["Move straight down like an elevator", "Hips square"]),
  (["Pieds sur une même ligne", "Buste qui s'effondre"], ["Feet on a tightrope line", "Torso collapsing"]), BR_SQ, SAFE_KNEE, "squat_box", "lunge_rev", ["foundation"])
E("glute_bridge", "Pont fessier", "Glute bridge", ["none"], "hinge", ["glutes"], ["hams", "core"], 1, "r", False, (3, 15, 45, "2-2-1-0"), ("bridge_down", "bridge_up"), None, ["hip", "lowback"], "low",
  ("Active les fessiers et soulage le bas du dos ; idéal en début de séance.", "Wakes up the glutes and supports the lower back; great early in a session."),
  (["Allongé sur le dos, genoux pliés, pieds à plat.", "Serre les fessiers et monte le bassin jusqu'à aligner genoux, hanches et épaules.", "Tiens 2 secondes en haut, puis redescends lentement."],
   ["Lie on your back, knees bent, feet flat.", "Squeeze your glutes and lift your hips until knees, hips and shoulders line up.", "Hold for 2 seconds at the top, then lower slowly."]),
  (["Pousse dans les talons", "Côtes basses"], ["Drive through your heels", "Ribs down"]),
  (["Cambrer le bas du dos", "Pousser avec les pointes de pied"], ["Arching your lower back", "Pushing through your toes"]), BR_CORE, SAFE_BACK, None, "bridge_single", ["foundation", "tone"])
E("bridge_single", "Pont fessier une jambe", "Single-leg glute bridge", ["none"], "hinge", ["glutes"], ["hams", "core"], 2, "r", True, (3, 10, 45, "2-1-1-0"), ("bridge_down", "bridge_up1"), None, ["hip", "lowback"], "low",
  ("Renforce chaque fessier séparément et corrige les déséquilibres.", "Strengthens each glute separately and evens out imbalances."),
  (["Allongé sur le dos, un pied au sol, l'autre jambe tendue.", "Monte le bassin en poussant dans le talon au sol.", "Garde le bassin horizontal, puis redescends."],
   ["Lie on your back, one foot down, the other leg straight.", "Lift your hips by driving through the planted heel.", "Keep your pelvis level, then lower."]),
  (["Bassin bien horizontal", "Talon au sol actif"], ["Keep your pelvis level", "Planted heel active"]),
  (["Bassin qui bascule d'un côté", "Monter avec le dos"], ["Pelvis tilting to one side", "Lifting with your back"]), BR_CORE, SAFE_BACK, "glute_bridge", "hip_thrust_bb", ["tone", "strength"])
E("calf_raise", "Montée sur pointes", "Calf raise", ["none"], "locomotion", ["calves"], ["ankle_stab"], 1, "r", False, (3, 15, 45, "2-1-1-0"), ("stand", "tiptoe"), None, ["ankle"], "low",
  ("Mollets et chevilles plus forts pour la marche, la course et l'équilibre.", "Stronger calves and ankles for walking, running and balance."),
  (["Debout, pieds largeur de hanches, une main sur un mur si besoin.", "Monte sur la pointe des pieds le plus haut possible.", "Redescends lentement."],
   ["Stand with feet hip-width apart, a hand on the wall if needed.", "Rise onto the balls of your feet as high as you can.", "Lower slowly."]),
  (["Monte haut, descends lentement", "Poids sur le gros orteil"], ["Rise high, lower slowly", "Weight over the big toe"]),
  (["Rebondir", "Chevilles qui partent vers l'extérieur"], ["Bouncing", "Ankles rolling outward"]), BR_HOLD, SAFE_GEN, None, None, ["foundation"])
E("step_up", "Montée sur marche", "Step-up", ["box"], "lunge", ["quads", "glutes"], ["hams", "calves"], 2, "r", True, (3, 10, 60, "2-0-1-0"), ("stand", "step_up"), "box", ["knee", "hip"], "low",
  ("Force fonctionnelle des jambes, comme monter des escaliers.", "Functional leg strength, just like climbing stairs."),
  (["Place un pied entier sur une marche ou un banc stable.", "Pousse dans ce pied pour monter, sans t'aider de la jambe arrière.", "Redescends lentement en contrôlant."],
   ["Place your whole foot on a stable step or bench.", "Drive through that foot to step up without pushing off the back leg.", "Step down slowly with control."]),
  (["Le pied du haut fait le travail", "Genou dans l'axe"], ["The top foot does the work", "Knee tracks over toes"]),
  (["Sauter avec la jambe du bas", "Marche trop haute"], ["Bouncing off the back leg", "Step too high"]), BR_SQ, SAFE_KNEE, "split_squat", "split_bulgarian", ["strength", "tone"])
E("split_bulgarian", "Squat bulgare", "Bulgarian split squat", ["bench"], "lunge", ["quads", "glutes"], ["adductors", "hams", "core"], 3, "r", True, (3, 8, 75, "3-1-1-0"), ("split_high", "split_low"), "bench_back", ["knee", "hip"], "low",
  ("Un des meilleurs exercices de force pour les jambes sans charge lourde.", "One of the best leg strength exercises without heavy loading."),
  (["Dos à un banc, pose le dessus d'un pied derrière toi sur le banc.", "Descends en pliant le genou avant, buste légèrement penché.", "Remonte en poussant dans le pied avant."],
   ["Facing away from a bench, rest the top of one foot on it behind you.", "Lower by bending your front knee, torso slightly forward.", "Drive through your front foot to rise."]),
  (["Pied avant assez loin du banc", "Descends sous contrôle"], ["Front foot far enough from the bench", "Lower with control"]),
  (["Pied avant trop près", "Pousser avec la jambe arrière"], ["Front foot too close", "Pushing with the back leg"]), BR_SQ, SAFE_KNEE, "lunge_rev", "split_bulgarian_db", ["strength", "hypertrophy"])
E("lateral_lunge", "Fente latérale", "Lateral lunge", ["none"], "lunge", ["adductors", "glutes", "quads"], ["core"], 2, "r", True, (3, 8, 60, "2-1-1-0"), ("stand", "squat"), None, ["knee", "hip"], "low",
  ("Travaille dans le plan latéral : adducteurs, hanches et stabilité du genou.", "Trains side-to-side movement: adductors, hips and knee stability."),
  (["Debout, pieds joints.", "Fais un grand pas sur le côté et plie ce genou en poussant les hanches en arrière.", "Garde l'autre jambe tendue, puis pousse pour revenir."],
   ["Stand with feet together.", "Take a wide step to the side and bend that knee, hips back.", "Keep the other leg straight, then push back to the start."]),
  (["Pieds parallèles", "Hanches en arrière"], ["Feet parallel", "Hips back"]),
  (["Genou qui dépasse vers l'intérieur", "Dos rond"], ["Knee caving in", "Rounded back"]), BR_SQ, SAFE_KNEE, None, None, ["mobility", "tone"])

# ---------------- Bodyweight: upper body ----------------
E("pushup_incline", "Pompe inclinée", "Incline push-up", ["bench"], "push_h", ["chest", "triceps"], ["delts", "core"], 1, "r", False, (3, 10, 60, "2-1-1-0"), ("plank_incl", "plank_incl_low"), "bench_front", ["shoulder", "wrist", "elbow"], "low",
  ("Prépare aux pompes au sol : pectoraux, triceps et gainage.", "Builds up to floor push-ups: chest, triceps and core."),
  (["Mains sur un banc ou un plan de travail, largeur d'épaules.", "Corps gainé en ligne droite, descends la poitrine vers le support.", "Pousse pour revenir bras tendus."],
   ["Hands on a bench or counter, shoulder-width apart.", "Body braced in a straight line, lower your chest to the edge.", "Push back up to straight arms."]),
  (["Corps comme une planche", "Coudes à 45°"], ["Body like a plank", "Elbows at 45°"]),
  (["Hanches qui s'affaissent", "Coudes écartés à 90°"], ["Sagging hips", "Elbows flared to 90°"]), BR_PUSH, SAFE_WRIST, "pushup_wall", "pushup", ["foundation"])
E("pushup_wall", "Pompe au mur", "Wall push-up", ["none"], "push_h", ["chest", "triceps"], ["delts"], 1, "r", False, (2, 12, 45, "2-1-1-0"), ("plank_wall", "plank_wall_low"), "wall", ["shoulder", "wrist"], "low",
  ("Le point de départ le plus doux pour la poussée.", "The gentlest starting point for pushing strength."),
  (["Face au mur, mains à hauteur d'épaules.", "Recule les pieds, corps droit.", "Plie les bras pour approcher la poitrine du mur, puis pousse."],
   ["Face a wall, hands at shoulder height.", "Step your feet back, body straight.", "Bend your arms to bring your chest to the wall, then push away."]),
  (["Corps aligné", "Mouvement lent"], ["Body aligned", "Slow movement"]),
  (["Tête qui avance seule", "Fesses en arrière"], ["Head poking forward", "Hips sticking out"]), BR_PUSH, SAFE_SH, None, "pushup_incline", ["foundation"])
E("pushup", "Pompe", "Push-up", ["none"], "push_h", ["chest", "triceps"], ["delts", "core"], 2, "r", False, (3, 10, 75, "2-1-1-0"), ("plank_high", "plank_low"), None, ["shoulder", "wrist", "elbow"], "low",
  ("Exercice complet de poussée : haut du corps et gainage ensemble.", "A complete pushing exercise: upper body and core together."),
  (["Mains au sol un peu plus larges que les épaules, corps gainé.", "Descends la poitrine près du sol, coudes à environ 45°.", "Pousse le sol pour remonter en gardant la ligne du corps."],
   ["Hands slightly wider than shoulders, body braced.", "Lower your chest close to the floor, elbows about 45°.", "Push the floor away, keeping your body in line."]),
  (["Serre fessiers et abdos", "Pousse le sol loin de toi"], ["Squeeze glutes and abs", "Push the floor away"]),
  (["Hanches qui tombent", "Amplitude partielle"], ["Hips dropping", "Half reps"]), BR_PUSH, SAFE_WRIST, "pushup_incline", "pushup_decline", ["strength", "tone", "calisthenics"])
E("pushup_decline", "Pompe déclinée", "Decline push-up", ["bench"], "push_h", ["chest", "delts", "triceps"], ["core"], 3, "r", False, (3, 8, 90, "2-1-1-0"), ("plank_high", "plank_low"), "bench_feet", ["shoulder", "wrist"], "low",
  ("Plus de charge sur le haut des pectoraux et les épaules.", "More load on the upper chest and shoulders."),
  (["Pieds sur un banc, mains au sol.", "Descends la poitrine en gardant le corps gainé.", "Pousse pour revenir."], ["Feet on a bench, hands on the floor.", "Lower your chest, body braced.", "Push back up."]),
  (["Gainage total", "Tête dans l'axe"], ["Full-body tension", "Head neutral"]),
  (["Cambrure", "Coudes trop ouverts"], ["Arching", "Elbows flared"]), BR_PUSH, SAFE_SH, "pushup", None, ["strength", "calisthenics"])
E("dip_bench", "Dips sur banc", "Bench dip", ["bench"], "push_v", ["triceps"], ["chest", "delts"], 2, "r", False, (3, 10, 60, "2-1-1-0"), ("dip_top", "dip_bottom"), "bench_back", ["shoulder", "elbow", "wrist"], "low",
  ("Renforce les triceps avec une simple chaise ou un banc.", "Strengthens the triceps with just a chair or bench."),
  (["Mains sur le bord d'un banc derrière toi, jambes pliées.", "Descends en pliant les coudes vers l'arrière, jusqu'à environ 90°.", "Pousse pour tendre les bras."],
   ["Hands on the edge of a bench behind you, knees bent.", "Lower by bending your elbows back to about 90°.", "Press up to straight arms."]),
  (["Épaules basses", "Coudes vers l'arrière"], ["Shoulders down", "Elbows point back"]),
  (["Descendre trop bas", "Épaules qui montent aux oreilles"], ["Going too deep", "Shrugging"]), BR_PUSH, SAFE_SH, None, None, ["tone"])
E("row_inverted", "Tirage horizontal (rowing inversé)", "Inverted row", ["bar"], "pull_h", ["upback", "lats"], ["biceps", "reardelts", "core"], 2, "r", False, (3, 8, 75, "2-1-1-0"), ("row_inv_down", "row_inv_up"), "bar_low", ["shoulder", "elbow"], "low",
  ("Le tirage au poids du corps : dos, posture et épaules saines.", "Bodyweight pulling: upper back, posture and healthy shoulders."),
  (["Sous une barre basse ou une table solide, bras tendus, corps droit.", "Tire la poitrine vers la barre en serrant les omoplates.", "Redescends lentement."],
   ["Under a low bar or sturdy table, arms straight, body straight.", "Pull your chest to the bar, squeezing your shoulder blades.", "Lower slowly."]),
  (["Omoplates serrées en haut", "Corps gainé"], ["Squeeze shoulder blades at the top", "Body braced"]),
  (["Hanches qui tombent", "Tirer avec le cou"], ["Hips dropping", "Pulling with your neck"]), BR_PULL, SAFE_SH, "row_band", "pullup_neg", ["strength", "posture"])
E("pullup_neg", "Traction négative", "Negative pull-up", ["bar"], "pull_v", ["lats", "biceps"], ["upback", "core", "forearms"], 3, "r", False, (3, 5, 90, "5-0-0-0"), ("pull_top", "hang"), "bar_high", ["shoulder", "elbow"], "low",
  ("Construit la force des tractions par la phase de descente.", "Builds pull-up strength through the lowering phase."),
  (["Monte en haut de la barre à l'aide d'un support.", "Menton au-dessus de la barre, descends en 5 secondes.", "Bras tendus en bas, repose les pieds et recommence."],
   ["Use a step to get to the top position.", "Chin over the bar, lower yourself over 5 seconds.", "At straight arms, put your feet down and repeat."]),
  (["Descente lente et régulière", "Épaules engagées"], ["Slow, even lowering", "Shoulders engaged"]),
  (["Se laisser tomber", "Balancer"], ["Dropping", "Swinging"]), BR_PULL, SAFE_SH, "row_inverted", "pullup", ["strength", "calisthenics"])
E("pullup", "Traction", "Pull-up", ["bar"], "pull_v", ["lats", "biceps"], ["upback", "core", "forearms"], 4, "r", False, (4, 5, 120, "2-1-1-0"), ("hang", "pull_top"), "bar_high", ["shoulder", "elbow"], "low",
  ("Référence de la force relative du haut du corps.", "The benchmark of upper-body relative strength."),
  (["Suspendu, mains en pronation un peu plus larges que les épaules.", "Tire en ramenant les coudes vers les côtes jusqu'au menton au-dessus de la barre.", "Redescends bras tendus sous contrôle."],
   ["Hang with an overhand grip slightly wider than shoulders.", "Pull your elbows to your ribs until your chin clears the bar.", "Lower to straight arms with control."]),
  (["Poitrine vers la barre", "Pas d'élan"], ["Chest to the bar", "No momentum"]),
  (["Demi-amplitude", "Balancer les jambes"], ["Half reps", "Kipping"]), BR_PULL, SAFE_SH, "pullup_neg", None, ["strength", "calisthenics"])
E("chinup", "Traction supination", "Chin-up", ["bar"], "pull_v", ["lats", "biceps"], ["upback", "core"], 4, "r", False, (4, 5, 120, "2-1-1-0"), ("hang", "pull_top"), "bar_high", ["shoulder", "elbow"], "low",
  ("Tractions paumes vers soi : plus de biceps, souvent plus accessibles.", "Palms-facing pull-ups: more biceps, often more accessible."),
  (["Suspendu, paumes vers toi, mains largeur d'épaules.", "Tire jusqu'au menton au-dessus de la barre.", "Redescends lentement."], ["Hang with palms facing you, shoulder-width.", "Pull until your chin clears the bar.", "Lower slowly."]),
  (["Coudes vers les hanches", "Gainage"], ["Elbows to hips", "Brace"]),
  (["Élan", "Épaules relâchées en bas"], ["Momentum", "Loose shoulders at the bottom"]), BR_PULL, SAFE_SH, "pullup_neg", None, ["strength", "calisthenics"])

# ---------------- Core and stabilization ----------------
E("plank", "Gainage ventral", "Front plank", ["none"], "anti_ext", ["core"], ["glutes", "delts"], 1, "t", False, (3, 30, 45, ""), ("plank_fore", "plank_fore"), None, ["shoulder", "lowback"], "low",
  ("Stabilité du tronc qui protège le dos dans tous les mouvements.", "Trunk stability that protects your back in every movement."),
  (["En appui sur les avant-bras, coudes sous les épaules.", "Corps droit des talons à la tête, fessiers serrés.", "Tiens la position en respirant."],
   ["On your forearms, elbows under shoulders.", "Body straight from heels to head, glutes squeezed.", "Hold while breathing."]),
  (["Rentre légèrement le ventre", "Pousse le sol avec les avant-bras"], ["Draw your belly in slightly", "Push the floor away with your forearms"]),
  (["Fesses trop hautes", "Bas du dos creusé"], ["Hips too high", "Lower back sagging"]), BR_HOLD, SAFE_BACK, "plank_knee", "plank_shoulder_tap", ["foundation", "core"])
E("plank_knee", "Gainage sur les genoux", "Kneeling plank", ["none"], "anti_ext", ["core"], ["delts"], 1, "t", False, (3, 25, 40, ""), ("plank_fore_knee", "plank_fore_knee"), None, ["shoulder"], "low",
  ("Version accessible du gainage pour apprendre la bonne position.", "An accessible plank to learn the correct position."),
  (["Avant-bras au sol, genoux posés.", "Aligne genoux, hanches et épaules.", "Tiens la position."], ["Forearms down, knees on the floor.", "Line up knees, hips and shoulders.", "Hold."]),
  (["Fessiers serrés", "Regard vers le sol"], ["Glutes tight", "Eyes to the floor"]),
  (["Fesses en arrière", "Épaules affaissées"], ["Hips back", "Sinking shoulders"]), BR_HOLD, SAFE_GEN, None, "plank", ["foundation"])
E("plank_side", "Gainage latéral", "Side plank", ["none"], "anti_lat", ["obliques", "core"], ["glutes", "delts"], 2, "t", True, (3, 25, 40, ""), ("side_plank", "side_plank"), None, ["shoulder", "lowback"], "low",
  ("Renforce les obliques et la stabilité latérale du bassin.", "Strengthens the obliques and side-to-side pelvic stability."),
  (["Sur le côté, coude sous l'épaule, jambes tendues l'une sur l'autre.", "Monte le bassin pour former une ligne droite.", "Tiens, puis change de côté."],
   ["On your side, elbow under shoulder, legs stacked.", "Lift your hips into a straight line.", "Hold, then switch sides."]),
  (["Bassin haut", "Épaule loin de l'oreille"], ["Hips high", "Shoulder away from ear"]),
  (["Bassin qui tombe", "Corps qui bascule en avant"], ["Hips dropping", "Rolling forward"]), BR_HOLD, SAFE_SH, "plank_side_knee", None, ["core"])
E("plank_side_knee", "Gainage latéral genoux", "Kneeling side plank", ["none"], "anti_lat", ["obliques"], ["glutes"], 1, "t", True, (3, 20, 30, ""), ("side_plank", "side_plank"), None, ["shoulder"], "low",
  ("Version accessible du gainage latéral.", "An accessible side plank."),
  (["Sur le côté, coude sous l'épaule, genoux pliés.", "Monte le bassin.", "Tiens, puis change de côté."], ["On your side, elbow under shoulder, knees bent.", "Lift your hips.", "Hold, then switch sides."]),
  (["Ligne genoux–épaule", "Respire"], ["Knee-to-shoulder line", "Breathe"]),
  (["Bassin qui recule"], ["Hips sliding back"]), BR_HOLD, SAFE_GEN, None, "plank_side", ["foundation"])
E("plank_shoulder_tap", "Gainage touche épaule", "Plank shoulder tap", ["none"], "anti_rot", ["core", "obliques"], ["delts"], 3, "r", False, (3, 16, 45, ""), ("plank_high", "plank_high"), None, ["shoulder", "wrist"], "low",
  ("Gainage anti-rotation : le bassin reste immobile pendant que les bras bougent.", "Anti-rotation core: hips stay still while the arms move."),
  (["En planche bras tendus, pieds un peu écartés.", "Touche l'épaule opposée avec une main, sans bouger le bassin.", "Alterne les côtés."],
   ["In a high plank, feet slightly apart.", "Tap the opposite shoulder with one hand without moving your hips.", "Alternate sides."]),
  (["Bassin immobile", "Mouvement lent"], ["Hips still", "Slow movement"]),
  (["Bassin qui balance", "Pieds trop serrés"], ["Hips swaying", "Feet too close"]), BR_HOLD, SAFE_WRIST, "plank", None, ["core"])
E("dead_bug", "Dead bug", "Dead bug", ["none"], "anti_ext", ["core"], ["hipflex"], 1, "r", True, (3, 8, 45, "3-1-3-0"), ("dead_bug_a", "dead_bug_b"), None, ["lowback"], "low",
  ("Apprend à bouger bras et jambes avec un tronc stable : clé pour le dos.", "Teaches you to move limbs with a stable trunk: key for the back."),
  (["Sur le dos, bras vers le plafond, hanches et genoux à 90°.", "Allonge lentement un bras et la jambe opposée, bas du dos au sol.", "Reviens et change de côté."],
   ["On your back, arms up, hips and knees at 90°.", "Slowly extend one arm and the opposite leg, lower back on the floor.", "Return and switch sides."]),
  (["Bas du dos plaqué au sol", "Expire en allongeant"], ["Lower back pressed down", "Exhale as you extend"]),
  (["Dos qui se cambre", "Aller trop vite"], ["Back arching", "Rushing"]), BR_CORE, SAFE_BACK, None, "hollow_hold", ["foundation", "core"])
E("bird_dog", "Bird dog", "Bird dog", ["none"], "anti_rot", ["core", "glutes"], ["lowback", "delts"], 1, "r", True, (3, 8, 45, "2-2-2-0"), ("quadruped", "bird_dog"), None, ["lowback", "wrist"], "low",
  ("Stabilité du dos et coordination croisée bras-jambe.", "Back stability and cross-body arm-leg coordination."),
  (["À quatre pattes, mains sous les épaules, genoux sous les hanches.", "Allonge un bras devant et la jambe opposée derrière.", "Tiens 2 secondes, reviens et change."],
   ["On all fours, hands under shoulders, knees under hips.", "Reach one arm forward and the opposite leg back.", "Hold for 2 seconds, return and switch."]),
  (["Imagine un verre d'eau sur le dos", "Allonge, ne monte pas"], ["Imagine a glass of water on your back", "Reach long, not high"]),
  (["Cambrer", "Bassin qui tourne"], ["Arching", "Hips rotating"]), BR_CORE, SAFE_WRIST, None, None, ["foundation", "core"])
E("hollow_hold", "Hollow body hold", "Hollow body hold", ["none"], "anti_ext", ["core"], ["hipflex"], 3, "t", False, (3, 20, 45, ""), ("hollow", "hollow"), None, ["lowback"], "low",
  ("Gainage de base de la gymnastique : un tronc solide comme un bloc.", "The gymnastics core staple: a trunk solid as one block."),
  (["Sur le dos, bas du dos plaqué au sol.", "Décolle épaules et jambes tendues, bras au-dessus de la tête.", "Tiens la position en forme de banane."],
   ["On your back, lower back pressed down.", "Lift shoulders and straight legs, arms overhead.", "Hold the banana shape."]),
  (["Bas du dos collé", "Plie les genoux si besoin"], ["Lower back glued down", "Bend your knees if needed"]),
  (["Dos qui décolle", "Tirer sur la nuque"], ["Back lifting off", "Pulling on your neck"]), BR_HOLD, SAFE_BACK, "dead_bug", "hollow_rock", ["core", "calisthenics"])
E("hollow_rock", "Hollow body rock", "Hollow body rock", ["none"], "anti_ext", ["core"], ["hipflex"], 4, "r", False, (3, 12, 60, ""), ("hollow", "hollow"), None, ["lowback"], "low",
  ("Hollow dynamique : contrôle du tronc en mouvement.", "Dynamic hollow: trunk control in motion."),
  (["Prends la position hollow.", "Bascule d'avant en arrière sans perdre la forme.", "Garde bras et jambes tendus."], ["Get into the hollow position.", "Rock back and forth without losing the shape.", "Keep arms and legs long."]),
  (["Forme rigide", "Petit balancement"], ["Rigid shape", "Small rocks"]),
  (["Plier au milieu", "Bras qui tombent"], ["Folding in the middle", "Arms dropping"]), BR_HOLD, SAFE_BACK, "hollow_hold", None, ["calisthenics"])
E("superman", "Superman", "Superman", ["none"], "hinge", ["lowback", "glutes"], ["upback", "hams"], 1, "r", False, (3, 10, 45, "2-2-2-0"), ("prone", "superman"), None, ["lowback"], "low",
  ("Renforce toute la chaîne arrière et la posture.", "Strengthens the whole back chain and posture."),
  (["Allongé sur le ventre, bras devant.", "Décolle doucement bras, poitrine et jambes.", "Tiens 2 secondes, puis repose."], ["Lie face down, arms forward.", "Gently lift arms, chest and legs.", "Hold for 2 seconds, then lower."]),
  (["Regard vers le sol", "Allonge-toi plutôt que monter"], ["Eyes to the floor", "Lengthen rather than lift"]),
  (["Tirer la tête en arrière", "Monter trop haut"], ["Cranking the neck back", "Lifting too high"]), BR_CORE, SAFE_BACK, None, None, ["foundation", "posture"])
E("back_plank", "Gainage dorsal", "Reverse plank", ["none"], "hinge", ["glutes", "hams", "lowback"], ["delts", "triceps"], 2, "t", False, (3, 20, 45, ""), ("reverse_plank", "reverse_plank"), None, ["shoulder", "wrist"], "low",
  ("Gainage de la chaîne arrière et ouverture des épaules.", "Back-chain bracing and shoulder opening."),
  (["Assis, mains derrière toi, doigts vers les pieds.", "Monte le bassin pour aligner talons, hanches et épaules.", "Tiens la position."], ["Sit with hands behind you, fingers toward your feet.", "Lift your hips so heels, hips and shoulders line up.", "Hold."]),
  (["Fessiers serrés", "Poitrine ouverte"], ["Glutes tight", "Chest open"]),
  (["Bassin qui tombe", "Épaules aux oreilles"], ["Hips sagging", "Shrugging"]), BR_HOLD, SAFE_SH, "glute_bridge", None, ["core"])
E("mountain_climber", "Mountain climber", "Mountain climber", ["none"], "locomotion", ["core", "hipflex"], ["delts", "quads"], 2, "t", True, (3, 30, 45, ""), ("plank_high", "climber"), None, ["shoulder", "wrist", "hip"], "med",
  ("Cardio et gainage en même temps, sans matériel.", "Cardio and core together, no equipment."),
  (["En planche bras tendus.", "Ramène un genou vers la poitrine, puis alterne rapidement.", "Garde les hanches basses."], ["In a high plank.", "Drive one knee to your chest, then alternate quickly.", "Keep your hips low."]),
  (["Épaules au-dessus des mains", "Rythme régulier"], ["Shoulders over hands", "Steady rhythm"]),
  (["Fesses en l'air", "Rebonds incontrôlés"], ["Hips piking up", "Sloppy bouncing"]), BR_HOLD, SAFE_WRIST, "plank", None, ["cardio", "tone"])

# ---------------- Bands ----------------
E("row_band", "Tirage élastique", "Band row", ["band"], "pull_h", ["upback", "lats"], ["biceps", "reardelts"], 1, "r", False, (3, 12, 60, "2-1-2-0"), ("row_stand_a", "row_stand_b"), "band", ["shoulder", "elbow"], "low",
  ("Renforce le haut du dos pour une posture droite.", "Strengthens the upper back for an upright posture."),
  (["Accroche l'élastique devant toi à hauteur de poitrine.", "Tire les poignées vers les côtes en serrant les omoplates.", "Reviens lentement bras tendus."],
   ["Anchor the band in front of you at chest height.", "Pull the handles to your ribs, squeezing your shoulder blades.", "Return slowly to straight arms."]),
  (["Épaules basses", "Coudes près du corps"], ["Shoulders down", "Elbows close"]),
  (["Hausser les épaules", "Se pencher en arrière"], ["Shrugging", "Leaning back"]), BR_PULL, SAFE_SH, None, "row_inverted", ["foundation", "posture"])
E("band_pull_apart", "Écartés élastique", "Band pull-apart", ["band"], "pull_h", ["reardelts", "upback"], ["rotators"], 1, "r", False, (3, 15, 45, "2-1-2-0"), ("arms_front", "arms_front"), "band", ["shoulder"], "low",
  ("Épaules saines et posture : l'antidote au dos voûté.", "Healthy shoulders and posture: the antidote to a slouched back."),
  (["Debout, élastique tenu bras tendus devant toi.", "Écarte les bras jusqu'à ce que l'élastique touche la poitrine.", "Reviens lentement."], ["Stand holding the band with straight arms in front of you.", "Pull your arms apart until the band touches your chest.", "Return slowly."]),
  (["Omoplates serrées", "Côtes basses"], ["Squeeze shoulder blades", "Ribs down"]),
  (["Cambrer le dos", "Plier les coudes"], ["Arching your back", "Bending the elbows"]), BR_PULL, SAFE_SH, None, None, ["posture"])
E("pallof_press", "Pallof press", "Pallof press", ["band"], "anti_rot", ["obliques", "core"], ["glutes"], 2, "r", True, (3, 10, 45, "2-2-2-0"), ("kneel", "kneel_press"), "band", ["lowback"], "low",
  ("Anti-rotation : apprend au tronc à résister aux torsions.", "Anti-rotation: teaches your trunk to resist twisting."),
  (["Élastique accroché sur le côté, à hauteur de poitrine, tenu à deux mains.", "Pousse les mains droit devant toi sans laisser le tronc tourner.", "Tiens 2 secondes, ramène, puis change de côté."],
   ["Band anchored to your side at chest height, held with both hands.", "Press your hands straight out without letting your trunk rotate.", "Hold 2 seconds, bring back, then switch sides."]),
  (["Ne laisse pas l'élastique te tourner", "Fessiers serrés"], ["Don't let the band turn you", "Glutes tight"]),
  (["Tourner le buste", "Cambrer"], ["Rotating the torso", "Arching"]), BR_CORE, SAFE_GEN, None, None, ["core"])
E("band_squat", "Squat avec élastique", "Banded squat", ["miniband"], "squat", ["quads", "glutes"], ["abductors"], 1, "r", False, (3, 12, 60, "3-1-1-0"), ("stand", "squat"), "miniband", ["knee", "hip"], "low",
  ("L'élastique aux genoux réveille les fessiers et guide l'axe du genou.", "The knee band wakes up the glutes and guides knee alignment."),
  (["Mini-élastique au-dessus des genoux, pieds largeur d'épaules.", "Squatte en poussant les genoux vers l'extérieur contre l'élastique.", "Remonte en gardant la tension."],
   ["Mini band above your knees, feet shoulder-width.", "Squat while pushing your knees out against the band.", "Stand up keeping tension."]),
  (["Genoux vers l'extérieur", "Pieds ancrés"], ["Knees out", "Feet rooted"]),
  (["Laisser l'élastique fermer les genoux"], ["Letting the band pull your knees in"]), BR_SQ, SAFE_KNEE, "squat_box", "squat_goblet_kb", ["foundation", "tone"])
E("band_walk", "Marche latérale élastique", "Lateral band walk", ["miniband"], "locomotion", ["abductors", "glutes"], ["quads"], 1, "r", True, (3, 12, 45, ""), ("squat_half", "squat_half"), "miniband", ["hip", "knee"], "low",
  ("Moyen fessier plus fort pour des genoux et hanches stables.", "A stronger glute medius for stable knees and hips."),
  (["Mini-élastique aux chevilles ou aux genoux, légère flexion.", "Fais de petits pas sur le côté en gardant la tension.", "Reviens dans l'autre sens."], ["Mini band at ankles or knees, slight squat.", "Take small side steps keeping tension.", "Come back the other way."]),
  (["Reste bas", "Pointes vers l'avant"], ["Stay low", "Toes forward"]),
  (["Pieds qui se touchent", "Buste qui balance"], ["Feet touching", "Torso swaying"]), BR_HOLD, SAFE_KNEE, None, None, ["foundation"])
E("clamshell", "Clamshell", "Clamshell", ["miniband"], "mobility", ["abductors", "glutes"], [], 1, "r", True, (2, 15, 30, "2-1-2-0"), ("side_lying", "side_clam"), "miniband", ["hip"], "low",
  ("Active le moyen fessier, utile pour les genoux qui rentrent.", "Activates the glute medius; useful when knees cave in."),
  (["Allongé sur le côté, genoux pliés, élastique au-dessus des genoux.", "Ouvre le genou du dessus sans bouger le bassin.", "Referme lentement."], ["Lie on your side, knees bent, band above knees.", "Open the top knee without moving your pelvis.", "Close slowly."]),
  (["Bassin immobile", "Pieds collés"], ["Pelvis still", "Feet together"]),
  (["Rouler le bassin en arrière"], ["Rolling the pelvis back"]), BR_HOLD, SAFE_GEN, None, "band_walk", ["foundation"])
E("band_press", "Développé élastique", "Band chest press", ["band"], "push_h", ["chest", "triceps"], ["delts", "core"], 1, "r", False, (3, 12, 60, "2-1-2-0"), ("stand_split_a", "arms_front"), "band", ["shoulder", "elbow"], "low",
  ("Poussée horizontale debout avec gainage.", "Standing horizontal press with core control."),
  (["Élastique accroché derrière toi, en fente.", "Pousse les poignées devant toi bras tendus.", "Reviens lentement."], ["Band anchored behind you, split stance.", "Press the handles forward to straight arms.", "Return slowly."]),
  (["Côtes basses", "Poignets droits"], ["Ribs down", "Wrists straight"]),
  (["Se cambrer", "Épaules qui avancent"], ["Arching", "Shoulders rolling forward"]), BR_PUSH, SAFE_SH, None, "pushup", ["foundation"])

# ---------------- Dumbbells ----------------
E("squat_goblet_db", "Squat goblet haltère", "Dumbbell goblet squat", ["db"], "squat", ["quads", "glutes"], ["core", "upback"], 2, "r", False, (3, 10, 75, "3-1-1-0"), ("goblet", "squat_goblet"), "db_chest", ["knee", "hip"], "low",
  ("Squat chargé qui favorise naturellement un buste droit.", "A loaded squat that naturally encourages an upright torso."),
  (["Tiens un haltère verticalement contre la poitrine.", "Descends entre les genoux, buste droit.", "Remonte en poussant dans le sol."], ["Hold a dumbbell vertically against your chest.", "Squat down between your knees, chest up.", "Drive through the floor to stand."]),
  (["Coudes entre les genoux", "Buste fier"], ["Elbows inside the knees", "Chest proud"]),
  (["Haltère qui s'éloigne", "Dos rond"], ["Weight drifting away", "Rounded back"]), BR_SQ, SAFE_KNEE, "squat_bw", "squat_bb", ["strength", "hypertrophy", "tone"])
E("rdl_db", "Soulevé de terre roumain haltères", "Dumbbell Romanian deadlift", ["db"], "hinge", ["hams", "glutes"], ["lowback", "forearms"], 2, "r", False, (3, 10, 75, "3-1-1-0"), ("stand", "hinge"), "db_hands", ["lowback", "hip"], "low",
  ("Apprend la charnière de hanche : ischios, fessiers et dos solide.", "Teaches the hip hinge: hamstrings, glutes and a strong back."),
  (["Debout, haltères devant les cuisses, genoux souples.", "Pousse les hanches en arrière en glissant les haltères le long des jambes.", "Descends jusqu'à la tension des ischios, puis serre les fessiers pour remonter."],
   ["Stand with dumbbells in front of your thighs, soft knees.", "Push your hips back, sliding the weights down your legs.", "Lower until your hamstrings stretch, then squeeze your glutes to stand."]),
  (["Dos plat", "Haltères près des jambes"], ["Flat back", "Weights close to your legs"]),
  (["Arrondir le dos", "Plier trop les genoux"], ["Rounding the back", "Turning it into a squat"]), BR_SQ, SAFE_BACK, "glute_bridge", "deadlift_kb", ["strength", "hypertrophy"])
E("row_db", "Rowing haltère un bras", "One-arm dumbbell row", ["db", "bench"], "pull_h", ["lats", "upback"], ["biceps", "reardelts"], 2, "r", True, (3, 10, 60, "2-1-2-0"), ("row_bent_a", "row_bent_b"), "db_hand", ["shoulder", "lowback"], "low",
  ("Développe le dos unilatéralement, avec appui pour protéger les lombaires.", "Builds the back one side at a time, supported to protect the low back."),
  (["Une main et un genou sur un banc, dos plat.", "Tire l'haltère vers la hanche, coude près du corps.", "Redescends bras tendu."], ["One hand and knee on a bench, flat back.", "Pull the dumbbell to your hip, elbow close.", "Lower to a straight arm."]),
  (["Coude vers la poche", "Épaule loin de l'oreille"], ["Elbow to your pocket", "Shoulder away from ear"]),
  (["Tourner le buste", "Tirer avec le biceps"], ["Twisting the torso", "Pulling with the biceps"]), BR_PULL, SAFE_BACK, "row_band", None, ["strength", "hypertrophy", "posture"])
E("press_db_floor", "Développé au sol haltères", "Dumbbell floor press", ["db"], "push_h", ["chest", "triceps"], ["delts"], 2, "r", False, (3, 10, 75, "2-1-1-0"), ("press_sup_down", "press_sup_up"), "db_hands", ["shoulder", "elbow"], "low",
  ("Développé couché sans banc, amplitude protectrice pour l'épaule.", "A bench press without a bench, with a shoulder-friendly range."),
  (["Allongé au sol, genoux pliés, haltères au-dessus de la poitrine.", "Descends jusqu'à ce que les bras touchent le sol.", "Pousse vers le plafond."], ["Lie on the floor, knees bent, dumbbells over your chest.", "Lower until your upper arms touch the floor.", "Press to the ceiling."]),
  (["Coudes à 45°", "Poignets droits"], ["Elbows at 45°", "Wrists straight"]),
  (["Laisser rebondir les coudes"], ["Bouncing the elbows"]), BR_PUSH, SAFE_SH, "pushup_incline", "bench_db", ["strength", "hypertrophy"])
E("bench_db", "Développé couché haltères", "Dumbbell bench press", ["db", "bench"], "push_h", ["chest", "triceps"], ["delts"], 3, "r", False, (4, 8, 90, "3-1-1-0"), ("press_sup_down", "press_sup_up"), "db_hands", ["shoulder", "elbow"], "low",
  ("Développement des pectoraux avec liberté de mouvement des épaules.", "Chest development with freedom of shoulder movement."),
  (["Allongé sur un banc, pieds au sol, haltères au-dessus de la poitrine.", "Descends les haltères sur les côtés de la poitrine.", "Pousse en rapprochant les haltères."], ["Lie on a bench, feet down, dumbbells over your chest.", "Lower the weights to the sides of your chest.", "Press up, bringing them together."]),
  (["Omoplates serrées", "Pieds ancrés"], ["Shoulder blades pinned", "Feet planted"]),
  (["Fesses qui décollent", "Descendre trop bas"], ["Hips lifting", "Going too deep"]), BR_PUSH, SAFE_SH, "press_db_floor", "bench_bb", ["strength", "hypertrophy"])
E("ohp_db", "Développé épaules haltères", "Dumbbell shoulder press", ["db"], "push_v", ["delts", "triceps"], ["upback", "core"], 2, "r", False, (3, 10, 75, "2-1-1-0"), ("press_rack", "press_top"), "db_hands", ["shoulder", "elbow", "lowback"], "low",
  ("Force des épaules au-dessus de la tête avec un tronc stable.", "Overhead shoulder strength with a stable trunk."),
  (["Debout, haltères à hauteur d'épaules, gainé.", "Pousse vers le plafond jusqu'aux bras tendus.", "Redescends aux épaules sous contrôle."], ["Stand braced, dumbbells at shoulder height.", "Press to the ceiling until your arms are straight.", "Lower to your shoulders with control."]),
  (["Côtes basses", "Biceps près des oreilles en haut"], ["Ribs down", "Biceps by your ears at the top"]),
  (["Cambrer le dos", "Pousser vers l'avant"], ["Arching your back", "Pressing forward"]), BR_PUSH, SAFE_SH, "band_press", "ohp_bb", ["strength", "hypertrophy"])
E("lunge_db", "Fente arrière haltères", "Dumbbell reverse lunge", ["db"], "lunge", ["quads", "glutes"], ["adductors", "forearms"], 3, "r", True, (3, 8, 75, "2-1-1-0"), ("stand", "lunge"), "db_hands", ["knee", "hip"], "low",
  ("Fente chargée pour la force et la masse musculaire des jambes.", "A loaded lunge for leg strength and muscle."),
  (["Haltères le long du corps.", "Recule d'un grand pas et descends.", "Pousse dans le pied avant pour revenir."], ["Dumbbells by your sides.", "Step back and lower.", "Drive through the front foot to return."]),
  (["Buste vertical", "Contrôle"], ["Upright torso", "Control"]),
  (["Genou qui rentre"], ["Knee caving in"]), BR_SQ, SAFE_KNEE, "lunge_rev", "split_bulgarian_db", ["strength", "hypertrophy"])
E("split_bulgarian_db", "Squat bulgare haltères", "Dumbbell Bulgarian split squat", ["db", "bench"], "lunge", ["quads", "glutes"], ["adductors", "forearms"], 4, "r", True, (3, 8, 90, "3-1-1-0"), ("split_high", "split_low"), "db_hands", ["knee", "hip"], "low",
  ("Force et hypertrophie des jambes, une jambe à la fois.", "Leg strength and hypertrophy, one leg at a time."),
  (["Haltères en mains, pied arrière sur le banc.", "Descends en contrôlant.", "Remonte en poussant dans le pied avant."], ["Dumbbells in hand, back foot on the bench.", "Lower with control.", "Drive up through the front foot."]),
  (["Descente lente", "Bassin de face"], ["Slow lowering", "Hips square"]),
  (["Rebondir en bas"], ["Bouncing at the bottom"]), BR_SQ, SAFE_KNEE, "split_bulgarian", None, ["strength", "hypertrophy"])
E("curl_db", "Curl biceps haltères", "Dumbbell curl", ["db"], "pull_v", ["biceps"], ["forearms"], 1, "r", False, (3, 12, 60, "2-1-2-0"), ("stand", "curl_top"), "db_hands", ["elbow"], "low",
  ("Isolation des biceps pour l'équilibre des bras.", "Biceps isolation for balanced arms."),
  (["Debout, haltères le long du corps, paumes vers l'avant.", "Plie les coudes pour monter les haltères aux épaules.", "Redescends lentement."], ["Stand with dumbbells by your sides, palms forward.", "Bend your elbows to bring the weights to your shoulders.", "Lower slowly."]),
  (["Coudes fixes", "Pas d'élan"], ["Elbows still", "No swinging"]),
  (["Balancer le buste"], ["Swinging the torso"]), BR_PULL, SAFE_GEN, None, None, ["hypertrophy", "tone"])
E("lat_raise_db", "Élévations latérales", "Lateral raise", ["db"], "push_v", ["delts"], ["upback"], 1, "r", False, (3, 12, 60, "2-1-2-0"), ("stand", "arms_side"), "db_hands", ["shoulder"], "low",
  ("Développe le deltoïde moyen pour des épaules plus larges.", "Builds the side delts for broader shoulders."),
  (["Debout, haltères légers le long du corps.", "Monte les bras sur les côtés jusqu'à hauteur d'épaules.", "Redescends lentement."], ["Stand with light dumbbells by your sides.", "Raise your arms out to shoulder height.", "Lower slowly."]),
  (["Coudes légèrement fléchis", "Mène avec les coudes"], ["Elbows slightly bent", "Lead with your elbows"]),
  (["Hausser les épaules", "Charge trop lourde"], ["Shrugging", "Too heavy"]), BR_PUSH, SAFE_SH, None, None, ["hypertrophy", "tone"])
E("triceps_db", "Extension triceps haltère", "Overhead triceps extension", ["db"], "push_v", ["triceps"], [], 2, "r", False, (3, 12, 60, "2-1-2-0"), ("press_top", "tri_bottom"), "db_hands", ["elbow", "shoulder"], "low",
  ("Isolation des triceps en position étirée.", "Triceps isolation in a lengthened position."),
  (["Tiens un haltère à deux mains au-dessus de la tête.", "Plie les coudes pour descendre l'haltère derrière la tête.", "Tends les bras."], ["Hold one dumbbell with both hands overhead.", "Bend your elbows to lower it behind your head.", "Straighten your arms."]),
  (["Coudes vers le plafond", "Côtes basses"], ["Elbows to the ceiling", "Ribs down"]),
  (["Coudes qui s'écartent"], ["Elbows flaring"]), BR_PUSH, SAFE_SH, "dip_bench", None, ["hypertrophy"])
E("farmer_carry", "Marche du fermier", "Farmer's carry", ["db"], "carry", ["forearms", "core", "upback"], ["glutes", "calves"], 1, "t", False, (3, 40, 60, ""), ("stand", "stand"), "db_hands", ["lowback"], "low",
  ("Gainage, poigne et posture en marchant : force de la vie quotidienne.", "Core, grip and posture while walking: real-life strength."),
  (["Prends deux charges lourdes, bras le long du corps.", "Marche à petits pas, grand et gainé.", "Pose les charges en pliant les jambes."], ["Pick up two heavy weights, arms by your sides.", "Walk with short steps, tall and braced.", "Set the weights down by bending your legs."]),
  (["Grand comme si un fil te tirait", "Épaules basses"], ["Tall as if pulled by a string", "Shoulders down"]),
  (["Pencher d'un côté", "Hausser les épaules"], ["Leaning to one side", "Shrugging"]), BR_HOLD, SAFE_BACK, None, None, ["strength", "posture"])

# ---------------- Kettlebells ----------------
E("squat_goblet_kb", "Squat goblet kettlebell", "Kettlebell goblet squat", ["kb"], "squat", ["quads", "glutes"], ["core", "upback"], 2, "r", False, (3, 10, 75, "3-1-1-0"), ("goblet", "squat_goblet"), "kb_chest", ["knee", "hip"], "low",
  ("Squat chargé, simple à apprendre, très efficace.", "A loaded squat that is simple to learn and very effective."),
  (["Tiens la kettlebell par les cornes contre la poitrine.", "Descends entre les genoux, buste droit.", "Remonte en poussant dans le sol."], ["Hold the kettlebell by the horns at your chest.", "Squat down between your knees, chest up.", "Drive up through the floor."]),
  (["Coudes entre les genoux", "Talons au sol"], ["Elbows inside knees", "Heels down"]),
  (["Dos rond", "Genoux qui rentrent"], ["Rounded back", "Knees caving"]), BR_SQ, SAFE_KNEE, "squat_bw", "squat_bb", ["strength", "tone"])
E("deadlift_kb", "Soulevé de terre kettlebell", "Kettlebell deadlift", ["kb"], "hinge", ["glutes", "hams"], ["lowback", "forearms", "quads"], 2, "r", False, (3, 10, 75, "2-1-1-0"), ("deadlift_bottom", "stand"), "kb_floor", ["lowback", "hip"], "low",
  ("Apprend à soulever du sol en sécurité.", "Teaches you to lift from the floor safely."),
  (["Kettlebell entre les pieds.", "Pousse les hanches en arrière, dos plat, saisis la poignée.", "Pousse le sol et serre les fessiers pour te redresser."], ["Kettlebell between your feet.", "Push your hips back, flat back, grab the handle.", "Push the floor away and squeeze your glutes to stand."]),
  (["Dos plat", "Épaules au-dessus de la charge"], ["Flat back", "Shoulders over the weight"]),
  (["Tirer avec le dos", "Hyper-extension en haut"], ["Pulling with your back", "Leaning back at the top"]), BR_SQ, SAFE_BACK, "rdl_db", "swing_kb", ["strength"])
E("swing_kb", "Swing kettlebell", "Kettlebell swing", ["kb"], "hinge", ["glutes", "hams"], ["core", "lowback", "forearms"], 3, "r", False, (4, 15, 60, ""), ("hinge", "arms_front"), "kb_hands", ["lowback", "hip"], "med",
  ("Puissance des hanches et cardio : un exercice explosif complet.", "Hip power and conditioning: a complete explosive exercise."),
  (["Kettlebell devant toi, charnière de hanche, saisis-la à deux mains.", "Fais-la passer entre les jambes, puis claque les hanches vers l'avant.", "Laisse-la monter à hauteur de poitrine, puis redescendre en charnière."],
   ["Kettlebell in front, hinge and grab it with both hands.", "Hike it between your legs, then snap your hips forward.", "Let it float to chest height, then hinge as it comes down."]),
  (["Les hanches font le travail, pas les bras", "Gainé en haut"], ["Hips do the work, not the arms", "Braced at the top"]),
  (["Squatter au lieu de charnière", "Lever avec les bras"], ["Squatting instead of hinging", "Lifting with your arms"]), BR_CORE, SAFE_BACK, "deadlift_kb", None, ["power", "cardio"])
E("row_kb", "Rowing kettlebell", "Kettlebell row", ["kb"], "pull_h", ["lats", "upback"], ["biceps"], 2, "r", True, (3, 10, 60, "2-1-2-0"), ("row_bent_a", "row_bent_b"), "kb_hand", ["shoulder", "lowback"], "low",
  ("Tirage unilatéral pour un dos fort.", "Single-arm pulling for a strong back."),
  (["En fente, une main en appui sur la cuisse, dos plat.", "Tire la kettlebell vers la hanche.", "Redescends lentement."], ["Split stance, one hand on your thigh, flat back.", "Pull the kettlebell to your hip.", "Lower slowly."]),
  (["Coude vers la hanche", "Buste immobile"], ["Elbow to hip", "Torso still"]),
  (["Tourner le buste"], ["Twisting"]), BR_PULL, SAFE_BACK, "row_band", None, ["strength", "posture"])
E("press_kb", "Développé kettlebell un bras", "Kettlebell overhead press", ["kb"], "push_v", ["delts", "triceps"], ["core", "upback"], 3, "r", True, (3, 8, 75, "2-1-1-0"), ("press_rack", "press_top"), "kb_hand", ["shoulder", "elbow"], "low",
  ("Développé unilatéral qui demande stabilité de l'épaule et du tronc.", "A single-arm press demanding shoulder and trunk stability."),
  (["Kettlebell en position rack contre l'épaule.", "Pousse au-dessus de la tête jusqu'au bras tendu.", "Redescends en rack."], ["Kettlebell in the rack position at your shoulder.", "Press overhead to a straight arm.", "Lower back to the rack."]),
  (["Poignet droit", "Fessiers serrés"], ["Straight wrist", "Glutes tight"]),
  (["Pencher le buste"], ["Leaning sideways"]), BR_PUSH, SAFE_SH, "ohp_db", None, ["strength"])
E("carry_suitcase", "Marche valise", "Suitcase carry", ["kb"], "carry", ["obliques", "core", "forearms"], ["glutes"], 2, "t", True, (3, 30, 45, ""), ("stand", "stand"), "kb_hand", ["lowback"], "low",
  ("Gainage latéral en marchant avec une seule charge.", "Side core strength while walking with one weight."),
  (["Une charge dans une main, bras le long du corps.", "Marche droit sans pencher vers la charge.", "Change de main."], ["Hold one weight in one hand, arm by your side.", "Walk tall without leaning toward the weight.", "Switch hands."]),
  (["Épaules à niveau", "Pas réguliers"], ["Shoulders level", "Steady steps"]),
  (["Pencher d'un côté"], ["Leaning"]), BR_HOLD, SAFE_BACK, None, None, ["core", "strength"])

# ---------------- Barbell / gym ----------------
E("squat_bb", "Squat barre", "Barbell back squat", ["bb", "rack"], "squat", ["quads", "glutes"], ["hams", "core", "lowback"], 4, "r", False, (4, 6, 150, "3-1-1-0"), ("stand", "squat"), "bb_back", ["knee", "hip", "lowback"], "low",
  ("Exercice roi de la force du bas du corps.", "The king of lower-body strength."),
  (["Barre sur le haut du dos, pieds largeur d'épaules.", "Gainage, descends en poussant les hanches en arrière et les genoux vers l'extérieur.", "Remonte en poussant dans tout le pied."], ["Bar on your upper back, feet shoulder-width.", "Brace, then lower with hips back and knees out.", "Drive up through the whole foot."]),
  (["Gainage avant chaque répétition", "Genoux dans l'axe"], ["Brace before every rep", "Knees track over toes"]),
  (["Dos qui s'arrondit en bas", "Talons qui décollent"], ["Back rounding at the bottom", "Heels lifting"]), BR_SQ, SAFE_BACK, "squat_goblet_kb", None, ["strength", "hypertrophy"])
E("deadlift_bb", "Soulevé de terre barre", "Barbell deadlift", ["bb"], "hinge", ["glutes", "hams", "lowback"], ["quads", "forearms", "upback"], 4, "r", False, (4, 5, 150, "2-1-1-0"), ("deadlift_bottom", "stand"), "bb_floor", ["lowback", "hip"], "low",
  ("Force globale de la chaîne arrière.", "Total back-chain strength."),
  (["Barre au-dessus du milieu du pied.", "Saisis la barre, dos plat, poitrine haute.", "Pousse le sol, barre près des jambes, jusqu'à la position debout."], ["Bar over mid-foot.", "Grip the bar, flat back, chest up.", "Push the floor away, bar close to your legs, to standing."]),
  (["Barre collée aux jambes", "Dos neutre"], ["Bar against your legs", "Neutral spine"]),
  (["Dos rond", "Hanches qui montent trop vite"], ["Rounded back", "Hips shooting up"]), BR_SQ, SAFE_BACK, "deadlift_kb", None, ["strength"])
E("bench_bb", "Développé couché barre", "Barbell bench press", ["bb", "bench"], "push_h", ["chest", "triceps"], ["delts"], 4, "r", False, (4, 6, 150, "2-1-1-0"), ("press_sup_down", "press_sup_up"), "bb_press", ["shoulder", "elbow", "wrist"], "low",
  ("Référence de la force de poussée horizontale.", "The benchmark of horizontal pressing strength."),
  (["Allongé, yeux sous la barre, omoplates serrées.", "Descends la barre au bas des pectoraux.", "Pousse en ligne vers le haut."], ["Lie with eyes under the bar, shoulder blades pinned.", "Lower the bar to your lower chest.", "Press it back up."]),
  (["Pieds ancrés", "Poignets droits"], ["Feet planted", "Straight wrists"]),
  (["Rebond sur la poitrine", "Fesses qui décollent"], ["Bouncing off the chest", "Hips lifting"]), BR_PUSH, SAFE_SH, "bench_db", None, ["strength", "hypertrophy"])
E("ohp_bb", "Développé militaire barre", "Barbell overhead press", ["bb"], "push_v", ["delts", "triceps"], ["core", "upback"], 4, "r", False, (4, 6, 120, "2-1-1-0"), ("press_rack", "press_top"), "bb_press", ["shoulder", "lowback"], "low",
  ("Force des épaules debout, avec gainage total.", "Standing shoulder strength with total bracing."),
  (["Barre sur le haut des épaules, mains un peu plus larges.", "Pousse au-dessus de la tête en reculant légèrement la tête.", "Redescends sous contrôle."], ["Bar on your front shoulders, hands just wider.", "Press overhead, moving your head back slightly.", "Lower with control."]),
  (["Fessiers serrés", "Barre au-dessus du milieu du pied"], ["Glutes tight", "Bar over mid-foot"]),
  (["Cambrure excessive"], ["Excessive arching"]), BR_PUSH, SAFE_SH, "ohp_db", None, ["strength"])
E("hip_thrust_bb", "Hip thrust barre", "Barbell hip thrust", ["bb", "bench"], "hinge", ["glutes"], ["hams"], 3, "r", False, (4, 10, 90, "2-2-1-0"), ("thrust_down", "thrust_up"), "bb_hips", ["hip", "lowback"], "low",
  ("Le meilleur exercice d'isolation chargée pour les fessiers.", "The best loaded glute exercise."),
  (["Haut du dos contre un banc, barre sur les hanches (avec mousse).", "Pousse dans les talons pour monter le bassin.", "Tiens en haut, menton rentré, puis redescends."], ["Upper back against a bench, bar on your hips (padded).", "Drive through your heels to lift your hips.", "Hold at the top, chin tucked, then lower."]),
  (["Tibias verticaux en haut", "Côtes basses"], ["Shins vertical at the top", "Ribs down"]),
  (["Cambrer au lieu de serrer les fessiers"], ["Arching instead of squeezing glutes"]), BR_CORE, SAFE_BACK, "bridge_single", None, ["hypertrophy", "tone"])
E("leg_press", "Presse à cuisses", "Leg press", ["machine"], "squat", ["quads", "glutes"], ["hams"], 2, "r", False, (3, 10, 90, "3-1-1-0"), ("press_leg_a", "press_leg_b"), None, ["knee", "hip"], "low",
  ("Force des jambes avec un dos soutenu.", "Leg strength with a supported back."),
  (["Assis, pieds largeur d'épaules sur la plateforme.", "Plie les genoux en gardant le bas du dos contre le siège.", "Pousse sans verrouiller les genoux."], ["Sit with feet shoulder-width on the platform.", "Bend your knees keeping your lower back on the seat.", "Press without locking your knees."]),
  (["Bas du dos collé", "Genoux dans l'axe"], ["Lower back down", "Knees over toes"]),
  (["Verrouiller les genoux", "Fesses qui décollent"], ["Locking the knees", "Hips lifting"]), BR_SQ, SAFE_KNEE, None, None, ["strength", "hypertrophy"])
E("lat_pulldown", "Tirage vertical poulie", "Lat pulldown", ["cable"], "pull_v", ["lats"], ["biceps", "upback"], 2, "r", False, (3, 10, 75, "2-1-2-0"), ("pulldown_a", "pulldown_b"), None, ["shoulder", "elbow"], "low",
  ("Prépare aux tractions et développe la largeur du dos.", "Builds toward pull-ups and develops back width."),
  (["Assis, cuisses calées, mains un peu plus larges que les épaules.", "Tire la barre vers le haut de la poitrine.", "Remonte bras tendus sous contrôle."], ["Sit with thighs secured, hands just wider than shoulders.", "Pull the bar to your upper chest.", "Return to straight arms with control."]),
  (["Poitrine haute", "Coudes vers les côtes"], ["Chest up", "Elbows to ribs"]),
  (["Tirer derrière la nuque", "Se balancer"], ["Pulling behind the neck", "Swinging"]), BR_PULL, SAFE_SH, "row_band", "pullup_neg", ["strength", "hypertrophy"])
E("row_cable", "Tirage horizontal poulie", "Seated cable row", ["cable"], "pull_h", ["upback", "lats"], ["biceps", "reardelts"], 2, "r", False, (3, 10, 75, "2-1-2-0"), ("seat_row_a", "seat_row_b"), None, ["shoulder", "lowback"], "low",
  ("Épaisseur du dos et posture.", "Back thickness and posture."),
  (["Assis, pieds calés, dos droit.", "Tire la poignée vers le nombril en serrant les omoplates.", "Reviens bras tendus sans arrondir le dos."], ["Sit with feet braced, back straight.", "Pull the handle to your navel, squeezing shoulder blades.", "Return to straight arms without rounding."]),
  (["Buste stable", "Omoplates serrées"], ["Torso still", "Squeeze shoulder blades"]),
  (["Se balancer d'avant en arrière"], ["Rocking back and forth"]), BR_PULL, SAFE_BACK, "row_band", None, ["strength", "posture"])
E("leg_curl", "Leg curl machine", "Machine leg curl", ["machine"], "hinge", ["hams"], ["calves"], 1, "r", False, (3, 12, 60, "2-1-2-0"), ("prone", "curl_leg"), None, ["knee"], "low",
  ("Isolation des ischio-jambiers.", "Hamstring isolation."),
  (["Installe-toi, coussin au-dessus des talons.", "Plie les genoux en ramenant les talons vers les fessiers.", "Reviens lentement."], ["Set up with the pad above your heels.", "Curl your heels toward your glutes.", "Return slowly."]),
  (["Hanches collées", "Descente lente"], ["Hips down", "Slow return"]),
  (["Donner des à-coups"], ["Jerking the weight"]), BR_PULL, SAFE_KNEE, None, None, ["hypertrophy"])

# ---------------- Stability ball, BOSU, medicine ball ----------------
E("ball_curl", "Leg curl sur ballon", "Stability-ball hamstring curl", ["ball"], "hinge", ["hams", "glutes"], ["core"], 3, "r", False, (3, 10, 60, "2-1-2-0"), ("ball_bridge", "ball_curl"), "ball_feet", ["knee", "lowback"], "low",
  ("Ischios et fessiers avec un défi de stabilité.", "Hamstrings and glutes with a stability challenge."),
  (["Sur le dos, talons sur le ballon, bassin levé.", "Ramène le ballon vers toi en pliant les genoux.", "Tends les jambes sans laisser tomber le bassin."], ["On your back, heels on the ball, hips lifted.", "Roll the ball toward you by bending your knees.", "Straighten your legs without dropping your hips."]),
  (["Bassin haut", "Mouvement lent"], ["Hips high", "Slow movement"]),
  (["Bassin qui s'affaisse"], ["Hips sagging"]), BR_CORE, SAFE_BACK, "glute_bridge", None, ["strength", "core"])
E("ball_rollout", "Roll-out sur ballon", "Stability-ball rollout", ["ball"], "anti_ext", ["core"], ["lats", "delts"], 3, "r", False, (3, 8, 60, "3-1-2-0"), ("kneel_ball_a", "kneel_ball_b"), "ball_hands", ["lowback", "shoulder"], "low",
  ("Gainage anti-extension progressif.", "Progressive anti-extension core work."),
  (["À genoux, avant-bras sur le ballon.", "Roule le ballon vers l'avant en gardant le dos neutre.", "Reviens en contractant les abdos."], ["Kneel with forearms on the ball.", "Roll the ball forward keeping a neutral back.", "Pull back with your abs."]),
  (["Côtes basses", "Petite amplitude au début"], ["Ribs down", "Small range at first"]),
  (["Cambrer le bas du dos"], ["Arching the lower back"]), BR_CORE, SAFE_BACK, "plank", None, ["core"])
E("bosu_balance", "Équilibre unipodal (BOSU)", "Single-leg balance (BOSU)", ["bosu"], "balance", ["ankle_stab", "glutes"], ["core"], 2, "t", True, (3, 30, 30, ""), ("single_leg", "single_leg"), "bosu", ["ankle", "knee"], "low",
  ("Proprioception de la cheville et stabilité du genou.", "Ankle proprioception and knee stability."),
  (["Debout sur un pied sur le BOSU (ou au sol pour commencer).", "Genou légèrement fléchi, bassin stable.", "Tiens, puis change de pied."], ["Stand on one foot on the BOSU (or the floor to start).", "Knee slightly bent, pelvis level.", "Hold, then switch feet."]),
  (["Regard fixe devant toi", "Genou souple"], ["Eyes fixed ahead", "Soft knee"]),
  (["Genou qui rentre", "Bassin qui tombe"], ["Knee caving in", "Hip dropping"]), BR_HOLD, ("Fais-le près d'un mur ou d'un support.", "Do it near a wall or support."), "single_leg_floor", None, ["balance"])
E("single_leg_floor", "Équilibre sur un pied", "Single-leg stand", ["none"], "balance", ["ankle_stab"], ["glutes", "core"], 1, "t", True, (2, 30, 20, ""), ("single_leg", "single_leg"), None, ["ankle"], "low",
  ("Équilibre de base, utile à tout âge.", "Basic balance, useful at any age."),
  (["Debout près d'un support, lève un pied.", "Garde le bassin à niveau.", "Tiens, puis change."], ["Stand near a support and lift one foot.", "Keep your pelvis level.", "Hold, then switch."]),
  (["Grand", "Respire"], ["Stand tall", "Breathe"]),
  (["Se crisper"], ["Tensing up"]), BR_HOLD, ("Reste près d'un support.", "Stay near a support."), None, "bosu_balance", ["balance", "foundation"])
E("mb_slam", "Slam medicine ball", "Medicine-ball slam", ["medball"], "power", ["lats", "core"], ["delts", "glutes"], 3, "r", False, (4, 8, 60, ""), ("press_top", "squat"), "mb_hands", ["shoulder", "lowback"], "high",
  ("Puissance totale du corps et défoulement.", "Whole-body power and stress release."),
  (["Ballon au-dessus de la tête, sur la pointe des pieds.", "Lance-le au sol avec force en pliant les hanches.", "Rattrape-le et recommence."], ["Ball overhead, rise onto your toes.", "Slam it into the floor, hinging at the hips.", "Pick it up and repeat."]),
  (["Explosif", "Gainé"], ["Explosive", "Braced"]),
  (["Dos rond au ramassage"], ["Rounded back on the pickup"]), BR_CORE, ("Utilise un ballon prévu pour être lancé (slam ball).", "Use a ball built for slamming."), None, None, ["power", "cardio"])
E("mb_rotation", "Rotation medicine ball", "Medicine-ball rotation", ["medball"], "rotation", ["obliques", "core"], ["glutes"], 2, "r", True, (3, 10, 45, ""), ("arms_front", "arms_front"), "mb_hands", ["lowback"], "low",
  ("Rotation contrôlée du tronc, utile dans le sport et la vie quotidienne.", "Controlled trunk rotation, useful in sport and daily life."),
  (["Debout, ballon tenu devant la poitrine.", "Tourne le buste d'un côté en pivotant le pied arrière.", "Reviens et change de côté."], ["Stand holding the ball at your chest.", "Rotate your torso to one side, pivoting the back foot.", "Return and switch sides."]),
  (["Tourne depuis les hanches", "Contrôle"], ["Rotate from the hips", "Control"]),
  (["Tordre seulement le bas du dos"], ["Twisting only the low back"]), BR_CORE, SAFE_BACK, None, None, ["core", "power"])

# ---------------- Locomotion / cardio ----------------
E("march", "Marche sur place genoux hauts", "High-knee march", ["none"], "locomotion", ["hipflex", "calves"], ["core"], 1, "t", True, (2, 45, 30, ""), ("stand", "high_knee"), None, ["hip", "knee"], "low",
  ("Échauffement doux qui élève le pouls.", "A gentle warm-up that raises your heart rate."),
  (["Debout, grand.", "Monte un genou à hauteur de hanche, puis l'autre.", "Balance les bras en rythme."], ["Stand tall.", "Lift one knee to hip height, then the other.", "Swing your arms in rhythm."]),
  (["Grand", "Rythme régulier"], ["Tall", "Steady rhythm"]),
  (["Se pencher en arrière"], ["Leaning back"]), BR_HOLD, SAFE_GEN, None, "jumping_jack", ["cardio", "foundation"])
E("jumping_jack", "Jumping jack", "Jumping jack", ["none"], "locomotion", ["calves", "delts"], ["hipflex"], 1, "t", False, (3, 30, 30, ""), ("stand", "star"), None, ["ankle", "knee"], "med",
  ("Cardio simple pour s'échauffer ou en circuit.", "Simple cardio for warming up or circuits."),
  (["Debout, pieds joints.", "Saute en écartant pieds et bras.", "Reviens pieds joints."], ["Stand with feet together.", "Jump your feet out and raise your arms.", "Jump back in."]),
  (["Atterrissage léger", "Sur l'avant du pied"], ["Land softly", "On the balls of your feet"]),
  (["Atterrir talons lourds"], ["Landing heavily on your heels"]), BR_HOLD, ("Sans impact : écarte un pied après l'autre.", "No-impact: step out one foot at a time."), "march", None, ["cardio"])
E("squat_jump", "Squat sauté", "Jump squat", ["none"], "power", ["quads", "glutes"], ["calves"], 3, "r", False, (3, 8, 75, ""), ("squat", "jump"), None, ["knee", "ankle", "hip"], "high",
  ("Puissance des jambes et explosivité.", "Leg power and explosiveness."),
  (["Squatte jusqu'à mi-hauteur.", "Saute verticalement le plus haut possible.", "Atterris en douceur et enchaîne."], ["Squat to half depth.", "Jump straight up as high as you can.", "Land softly and go again."]),
  (["Atterrissage silencieux", "Genoux dans l'axe"], ["Quiet landing", "Knees over toes"]),
  (["Genoux qui rentrent à l'atterrissage"], ["Knees caving on landing"]), BR_SQ, SAFE_KNEE, "squat_bw", None, ["power", "cardio"])
E("burpee", "Burpee", "Burpee", ["none"], "locomotion", ["quads", "chest", "core"], ["delts", "calves"], 3, "r", False, (3, 8, 60, ""), ("squat", "plank_high"), None, ["shoulder", "wrist", "knee"], "high",
  ("Conditionnement global très exigeant.", "Very demanding full-body conditioning."),
  (["Accroupis-toi, mains au sol.", "Saute les pieds en planche, puis ramène-les.", "Relève-toi et saute bras en l'air."], ["Squat down, hands on the floor.", "Jump your feet back to a plank, then back in.", "Stand and jump with arms up."]),
  (["Gainage en planche", "Rythme constant"], ["Brace in the plank", "Steady pace"]),
  (["Hanches qui s'effondrent en planche"], ["Hips collapsing in the plank"]), BR_HOLD, ("Sans saut : recule un pied après l'autre.", "No-jump: step back one foot at a time."), "squat_bw", None, ["cardio"])

# ---------------- Mobility / recovery ----------------
E("cat_cow", "Chat-vache", "Cat-cow", ["none"], "mobility", ["spine"], [], 1, "r", False, (2, 8, 15, "3-0-3-0"), ("quadruped", "quadruped"), None, ["lowback"], "low",
  ("Mobilise toute la colonne en douceur.", "Gently mobilizes the whole spine."),
  (["À quatre pattes.", "Arrondis le dos en expirant, menton vers la poitrine.", "Creuse doucement en inspirant, regard devant."], ["On all fours.", "Round your back as you exhale, chin to chest.", "Gently arch as you inhale, eyes forward."]),
  (["Mouvement lent", "Vertèbre par vertèbre"], ["Slow movement", "One vertebra at a time"]),
  (["Forcer l'amplitude"], ["Forcing the range"]), (("Expire en arrondissant, inspire en creusant.", "Exhale as you round, inhale as you arch.")), SAFE_BACK, None, None, ["mobility"])
E("hip_flexor_stretch", "Étirement des fléchisseurs de hanche", "Half-kneeling hip flexor stretch", ["none"], "mobility", ["hipflex", "quads"], [], 1, "t", True, (2, 30, 10, ""), ("kneel", "kneel_up"), None, ["hip", "knee"], "low",
  ("Ouvre l'avant des hanches, souvent raides en position assise.", "Opens the front of the hips, often tight from sitting."),
  (["Un genou au sol, l'autre pied devant.", "Serre le fessier de la jambe au sol et bascule le bassin vers l'arrière.", "Avance légèrement les hanches jusqu'à sentir l'étirement."], ["One knee down, the other foot forward.", "Squeeze the glute of the down leg and tuck your pelvis.", "Shift your hips forward until you feel the stretch."]),
  (["Fessier serré", "Buste droit"], ["Glute squeezed", "Torso upright"]),
  (["Cambrer le dos"], ["Arching your back"]), BR_HOLD, ("Pose un coussin sous le genou.", "Put a cushion under your knee."), None, None, ["mobility"])
E("hamstring_stretch", "Étirement des ischios", "Seated hamstring stretch", ["none"], "mobility", ["hams"], ["lowback"], 1, "t", True, (2, 30, 10, ""), ("seated", "seated_fold"), None, ["lowback"], "low",
  ("Assouplit l'arrière des cuisses.", "Loosens the back of the thighs."),
  (["Assis, une jambe tendue.", "Penche-toi en avant depuis les hanches, dos long.", "Tiens sans rebondir."], ["Sit with one leg straight.", "Lean forward from your hips, long back.", "Hold without bouncing."]),
  (["Dos long", "Respire dans l'étirement"], ["Long back", "Breathe into the stretch"]),
  (["Arrondir le dos pour aller plus loin"], ["Rounding to reach further"]), BR_HOLD, SAFE_BACK, None, None, ["mobility"])
E("childs_pose", "Posture de l'enfant", "Child's pose", ["none"], "mobility", ["lowback", "lats"], [], 1, "t", False, (1, 45, 0, ""), ("child", "child"), None, ["knee"], "low",
  ("Relâchement du dos et retour au calme.", "Back release and cool-down."),
  (["À genoux, assieds-toi sur les talons.", "Allonge les bras devant et pose le front au sol.", "Respire lentement dans le dos."], ["Kneel and sit back on your heels.", "Reach your arms forward and rest your forehead down.", "Breathe slowly into your back."]),
  (["Relâche les épaules", "Respiration lente"], ["Relax your shoulders", "Slow breathing"]),
  ([], []), (("Inspire 4 secondes, expire 6 secondes.", "Breathe in for 4 seconds, out for 6.")), SAFE_KNEE, None, None, ["mobility", "recovery"])
E("thoracic_rotation", "Rotation thoracique", "Thoracic rotation", ["none"], "mobility", ["spine", "upback"], [], 1, "r", True, (2, 8, 15, "2-1-2-0"), ("quadruped", "quad_rot"), None, ["lowback", "shoulder"], "low",
  ("Mobilité du haut du dos pour une meilleure posture et des épaules libres.", "Upper-back mobility for better posture and freer shoulders."),
  (["À quatre pattes, une main derrière la tête.", "Tourne le coude vers le plafond en suivant du regard.", "Reviens et change de côté."], ["On all fours, one hand behind your head.", "Rotate your elbow to the ceiling, following with your eyes.", "Return and switch sides."]),
  (["Hanches immobiles", "Mouvement depuis le haut du dos"], ["Hips still", "Move from the upper back"]),
  (["Tourner le bassin"], ["Rotating the pelvis"]), BR_HOLD, SAFE_GEN, None, None, ["mobility", "posture"])
E("worlds_greatest", "World's greatest stretch", "World's greatest stretch", ["none"], "mobility", ["hipflex", "hams", "spine"], [], 2, "r", True, (2, 5, 15, ""), ("lunge", "lunge_reach"), None, ["hip", "knee"], "low",
  ("Échauffement complet : hanches, ischios et colonne en un mouvement.", "Complete warm-up: hips, hamstrings and spine in one movement."),
  (["Grande fente avant, mains au sol.", "Ouvre un bras vers le plafond en tournant le buste.", "Reviens, puis change de côté."], ["Long forward lunge, hands down.", "Open one arm to the ceiling, rotating your torso.", "Return, then switch sides."]),
  (["Jambe arrière active", "Respire"], ["Back leg active", "Breathe"]),
  (["Aller trop vite"], ["Rushing"]), BR_HOLD, SAFE_GEN, None, None, ["mobility"])
E("ankle_mob", "Mobilité de cheville au mur", "Knee-to-wall ankle mobility", ["none"], "mobility", ["calves"], ["ankle_stab"], 1, "r", True, (2, 10, 10, ""), ("kneel", "kneel"), "wall", ["ankle"], "low",
  ("Améliore la flexion de cheville, utile au squat et à la course.", "Improves ankle bend, useful for squats and running."),
  (["Face au mur, en fente, pied avant à quelques centimètres du mur.", "Avance le genou vers le mur sans décoller le talon.", "Reviens et répète."], ["Face a wall in a half kneel, front foot a few centimetres away.", "Drive your knee toward the wall without lifting the heel.", "Return and repeat."]),
  (["Talon au sol", "Genou au-dessus du 2e orteil"], ["Heel down", "Knee over the second toe"]),
  (["Talon qui décolle"], ["Heel lifting"]), BR_HOLD, SAFE_GEN, None, None, ["mobility"])
E("foam_roll_quads", "Rouleau sur cuisses", "Foam roll quads", ["roller"], "mobility", ["quads"], [], 1, "t", True, (1, 45, 0, ""), ("plank_fore", "plank_fore"), "roller", ["knee"], "low",
  ("Relâche les tensions avant ou après l'effort.", "Releases tension before or after training."),
  (["Allongé sur le ventre, rouleau sous les cuisses.", "Roule lentement de la hanche au-dessus du genou.", "Fais une pause sur les zones tendues, sans douleur vive."], ["Lie face down, roller under your thighs.", "Roll slowly from hip to above the knee.", "Pause on tight spots, never sharp pain."]),
  (["Lent", "Respire"], ["Slow", "Breathe"]),
  (["Rouler sur le genou"], ["Rolling over the knee"]), BR_HOLD, ("Évite les articulations et les zones douloureuses.", "Avoid joints and painful areas."), None, None, ["recovery"])
E("breathing_box", "Respiration carrée", "Box breathing", ["none"], "mobility", ["diaphragm"], [], 1, "t", False, (1, 120, 0, "4-4-4-4"), ("seated_tall", "seated_tall"), None, [], "low",
  ("Retour au calme du système nerveux en fin de séance.", "Calms the nervous system at the end of a session."),
  (["Assis ou allongé confortablement.", "Inspire 4 s, retiens 4 s, expire 4 s, retiens 4 s.", "Répète calmement."], ["Sit or lie comfortably.", "Breathe in 4 s, hold 4 s, breathe out 4 s, hold 4 s.", "Repeat calmly."]),
  (["Ventre qui se gonfle", "Épaules relâchées"], ["Belly expands", "Shoulders relaxed"]),
  ([], []), (("Respiration nasale, lente.", "Slow nasal breathing.")), ("Si tu as la tête qui tourne, respire normalement.", "If you feel light-headed, breathe normally."), None, None, ["recovery"])
