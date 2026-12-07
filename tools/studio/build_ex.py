import json, sys
sys.path.insert(0, ".")
from ex_data import EX
META = {
 "eq": {"none": ["Aucun", "None"], "bench": ["Banc / chaise", "Bench / chair"], "box": ["Marche / box", "Step / box"], "bar": ["Barre de traction", "Pull-up bar"], "band": ["Élastique long", "Long band"], "miniband": ["Mini-élastique", "Mini band"], "bosu": ["BOSU", "BOSU"], "ball": ["Ballon de stabilité", "Stability ball"], "medball": ["Medicine ball", "Medicine ball"], "kb": ["Kettlebell", "Kettlebell"], "db": ["Haltères", "Dumbbells"], "bb": ["Barre olympique", "Barbell"], "rack": ["Rack", "Rack"], "machine": ["Machine", "Machine"], "cable": ["Poulie", "Cable"], "roller": ["Rouleau", "Foam roller"]},
 "pat": {"squat": ["Squat", "Squat"], "hinge": ["Charnière de hanche", "Hinge"], "lunge": ["Fente", "Lunge"], "push_h": ["Poussée horizontale", "Horizontal push"], "push_v": ["Poussée verticale", "Vertical push"], "pull_h": ["Tirage horizontal", "Horizontal pull"], "pull_v": ["Tirage vertical", "Vertical pull"], "carry": ["Porter", "Carry"], "rotation": ["Rotation", "Rotation"], "anti_rot": ["Anti-rotation", "Anti-rotation"], "anti_ext": ["Anti-extension", "Anti-extension"], "anti_lat": ["Anti-flexion latérale", "Anti-lateral flexion"], "locomotion": ["Locomotion", "Locomotion"], "mobility": ["Mobilité", "Mobility"], "balance": ["Équilibre", "Balance"], "power": ["Puissance", "Power"]},
 "mus": {"quads": ["Quadriceps", "Quadriceps"], "glutes": ["Fessiers", "Glutes"], "hams": ["Ischio-jambiers", "Hamstrings"], "calves": ["Mollets", "Calves"], "adductors": ["Adducteurs", "Adductors"], "abductors": ["Moyen fessier", "Glute medius"], "core": ["Abdominaux profonds", "Deep core"], "obliques": ["Obliques", "Obliques"], "lowback": ["Lombaires", "Lower back"], "chest": ["Pectoraux", "Chest"], "lats": ["Grand dorsal", "Lats"], "upback": ["Haut du dos", "Upper back"], "delts": ["Épaules", "Shoulders"], "reardelts": ["Arrière d'épaule", "Rear delts"], "triceps": ["Triceps", "Triceps"], "biceps": ["Biceps", "Biceps"], "forearms": ["Avant-bras", "Forearms"], "hipflex": ["Fléchisseurs de hanche", "Hip flexors"], "spine": ["Colonne", "Spine"], "rotators": ["Coiffe des rotateurs", "Rotator cuff"], "ankle_stab": ["Stabilisateurs de cheville", "Ankle stabilizers"], "diaphragm": ["Diaphragme", "Diaphragm"]},
 "joints": {"shoulder": ["Épaule", "Shoulder"], "elbow": ["Coude", "Elbow"], "wrist": ["Poignet", "Wrist"], "lowback": ["Bas du dos", "Lower back"], "hip": ["Hanche", "Hip"], "knee": ["Genou", "Knee"], "ankle": ["Cheville", "Ankle"], "neck": ["Cou", "Neck"]},
 "goals": {"foundation": ["Fondation", "Foundation"], "endurance": ["Endurance", "Endurance"], "tone": ["Tonification", "Toning"], "strength": ["Force", "Strength"], "hypertrophy": ["Hypertrophie", "Hypertrophy"], "power": ["Puissance", "Power"], "cardio": ["Cardio", "Cardio"], "mobility": ["Mobilité", "Mobility"], "core": ["Gainage", "Core"], "posture": ["Posture", "Posture"], "balance": ["Équilibre", "Balance"], "calisthenics": ["Calisthénie", "Calisthenics"], "recovery": ["Récupération", "Recovery"]},
}
REMAP = {"squat_box": ["chair_stand", "chair_squat"], "pushup_decline": ["plank_decl", "plank_decl_low"], "step_up": ["step_start", "step_up"], "bench_db": ["bench_down", "bench_up"], "bench_bb": ["bench_down", "bench_up"], "bosu_balance": ["bosu_stand", "bosu_stand"], "foam_roll_quads": ["roll_quads", "roll_quads2"], "ankle_mob": ["kneel_wall", "kneel_wall2"], "farmer_carry": ["stand", "walk"], "carry_suitcase": ["stand", "walk"], "march": ["stand", "high_knee"]}
PROP = {"row_band": "band_f", "band_pull_apart": "band_h", "pallof_press": "band_f", "band_press": "band_b"}
FURN = {"bench_back", "bench_front", "bench_feet", "box", "bar_high", "bar_low", "wall", "bosu", "roller", "ball_feet", "ball_hands"}
for e in EX:
    if e["id"] in REMAP: e["poses"] = REMAP[e["id"]]
    if e["id"] in PROP: e["prop"] = PROP[e["id"]]
    elif e["prop"] in FURN: e["prop"] = None
ids = {e["id"] for e in EX}
assert len(ids) == len(EX), "dup ids"
bad = []
for e in EX:
    for k in ("reg", "prog"):
        if e[k] and e[k] not in ids: bad.append((e["id"], k, e[k]))
    for q in e["eq"]: assert q in META["eq"], (e["id"], q)
    assert e["pat"] in META["pat"], e["id"]
    for m in e["pm"] + e["sm"]: assert m in META["mus"], (e["id"], m)
    for j in e["joints"]: assert j in META["joints"], (e["id"], j)
    for g in e["goals"]: assert g in META["goals"], (e["id"], g)
    e["v"] = 1; e["status"] = "published"
print("bad refs", bad)
poses = sorted({p for e in EX for p in e["poses"]}); props = sorted({e["prop"] for e in EX if e["prop"]})
print(len(EX), "exercises;", len(poses), "poses:", " ".join(poses)); print("props:", " ".join(props))
json.dump({"v": 1, "meta": META, "ex": EX}, open("exercises.json", "w"), ensure_ascii=False, separators=(",", ":"))
