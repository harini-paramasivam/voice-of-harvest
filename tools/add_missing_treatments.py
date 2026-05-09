import json
from pathlib import Path
import shutil

base = Path(__file__).resolve().parents[1]
backend_path = base / 'backend' / 'diseases-treatment.json'
frontend_path = base / 'src' / 'data' / 'diseases-treatment.json'

if not backend_path.exists():
    print('backend JSON not found:', backend_path)
    raise SystemExit(1)

# Load
with open(backend_path, 'r', encoding='utf-8') as f:
    data = json.load(f)

# Backup backend
bak = backend_path.with_suffix('.json.bak')
shutil.copy2(backend_path, bak)
print('Backend backup written to', bak)

# Ensure crop groups exist helper
def ensure_crop_group(crop_name):
    if crop_name not in data:
        data[crop_name] = {}

# Missing classes mapping -> (crop_group, disease_key, recommendation, treatment)
entries = [
    ('Non-Crop / Wild Plants', 'Brownspot',
     'Inspect host crop; for fungal brown spot use copper or mancozeb; improve nutrition and drainage.',
     'Remove infected tissue, avoid prolonged leaf wetness, apply protectant fungicide as labeled and rotate chemistries.'),

    ('Bell Pepper / Chili / Pepper', 'Damping off',
     'Use fungicide seed treatments (e.g., metalaxyl) and ensure good seedbed hygiene; use raised beds and avoid overwatering.',
     'Improve drainage, use treated seed, avoid overwatering and thin seedlings to reduce damping-off; apply approved seed/soil treatments.'),

    ('Bell Pepper / Chili / Pepper', 'Chilli Mottle',
     'Likely viral — control vectors (aphids/whiteflies); use virus-free seed and remove infected plants.',
     'Rogue infected plants, control insect vectors, use certified disease-free transplants and resistant varieties if available.'),

    ('Bell Pepper / Chili / Pepper', 'Chilli Yellowish',
     'Symptom-based: could be nutrient deficiency or viral; run soil test and control vectors if virus suspected.',
     'Correct nutrient deficiencies per soil test, remove severely affected plants, control aphids/whiteflies and improve irrigation.'),

    ('Wheat', 'Flag smut',
     'Use resistant cultivars and certified seed; seed treatment with appropriate fungicide can reduce risk.',
     'Use clean seed, rotate crops, treat seed with recommended fungicide and remove volunteer hosts.'),

    ('Guava', 'Fruit fly',
     'Use male annihilation/pheromone traps, sanitation and bait traps (spinosad) for fruit fly control.',
     'Collect and destroy fallen fruit, use bait or protein traps, apply approved insecticides or release sterile insect technique where available.'),

    ('Rice', 'Leaf smut',
     'Fungicide seed treatment and resistant varieties reduce incidence; practice proper crop hygiene.',
     'Use certified seed, seed treatments, and rotate crops; remove heavily infected areas.'),

    ('Corn / Maize', 'Maize Armyworm',
     'Monitor with pheromone traps; use biologicals (Bt) or spinosad and selective insecticides when thresholds exceeded.',
     'Early scouting, use Bt or biological controls, and apply targeted insecticides at larval stages if necessary.'),

    ('Corn / Maize', 'Armyworm',
     'Similar to maize armyworm: monitor and treat with Bt or spinosad when larvae are present.',
     'Scout fields, introduce natural enemies, and use targeted insecticides if economic thresholds are exceeded.'),
]

added = []
skipped = []
for crop, disease, rec, trt in entries:
    ensure_crop_group(crop)
    group = data[crop]
    if disease in group:
        skipped.append((crop, disease))
        continue
    group[disease] = {
        'recommendation': rec,
        'treatment': trt
    }
    added.append((crop, disease))

# Write backend file
with open(backend_path, 'w', encoding='utf-8') as f:
    json.dump(data, f, indent=2, ensure_ascii=False)
print('Updated backend written. Added %d entries; skipped %d existing.' % (len(added), len(skipped)))
for a in added:
    print(' +', a)
for s in skipped:
    print(' - already exists', s)

# Backup frontend and sync
frontend_bak = frontend_path.with_suffix('.json.bak')
shutil.copy2(frontend_path, frontend_bak)
print('Frontend backup written to', frontend_bak)

with open(frontend_path, 'w', encoding='utf-8') as f:
    json.dump(data, f, indent=2, ensure_ascii=False)
print('Frontend synced from backend.')

# Run verification script
check_script = base / 'tools' / 'check_treatments.py'
print('Re-running verification...')
import subprocess
res = subprocess.run(['python', str(check_script)], cwd=str(base))
print('Verification exit code', res.returncode)

# report path
print('Report available at', base / 'tools' / 'check_treatments_report.txt')
