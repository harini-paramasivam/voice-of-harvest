import json
import os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
BACKEND = os.path.join(ROOT, 'backend', 'diseases-treatment.json')
FRONTEND = os.path.join(ROOT, 'src', 'data', 'diseases-treatment.json')

if not os.path.exists(BACKEND):
    print('Backend file not found:', BACKEND)
    raise SystemExit(1)
if not os.path.exists(FRONTEND):
    print('Frontend file not found:', FRONTEND)
    raise SystemExit(1)

with open(BACKEND, 'r', encoding='utf-8') as f:
    backend = json.load(f)
with open(FRONTEND, 'r', encoding='utf-8') as f:
    frontend = json.load(f)

# backup frontend
bak = FRONTEND + '.bak'
with open(bak, 'w', encoding='utf-8') as f:
    json.dump(frontend, f, indent=2, ensure_ascii=False)

updated = []
added_crops = []
for crop, be_data in backend.items():
    ts = None
    # try case-insensitive "Target spot"
    for k in be_data.keys():
        if k.lower() == 'target spot':
            ts = be_data[k]
            break
    if ts is None:
        continue
    # find matching crop in frontend (exact key), if not, try case-insensitive match
    if crop in frontend:
        fe = frontend[crop]
        # add if missing
        if not any(k.lower() == 'target spot' for k in fe.keys()):
            fe['Target spot'] = ts
            updated.append(crop)
    else:
        # add crop with only Target spot
        frontend[crop] = {'Target spot': ts}
        added_crops.append(crop)

# write back
with open(FRONTEND, 'w', encoding='utf-8') as f:
    json.dump(frontend, f, indent=2, ensure_ascii=False)

print('Backup written to', bak)
print('Updated crops (added Target spot to existing crops):', len(updated))
for c in updated:
    print(' -', c)
print('Added new crops with Target spot:', len(added_crops))
for c in added_crops:
    print(' +', c)
