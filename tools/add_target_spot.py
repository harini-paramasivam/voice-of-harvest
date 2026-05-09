import json
from pathlib import Path

json_path = Path(r"k:\MyProject\crop-disease-app\backend\diseases-treatment.json")
backup_path = json_path.with_suffix('.json.bak')

entry = {
    "recommendation": "Fungicide: Chlorothalonil, Mancozeb or equivalent contact fungicides; use resistant varieties and cultural controls where available. Organic: copper sprays or neem-based treatments.",
    "treatment": "Remove and destroy infected debris, improve air circulation, avoid overhead irrigation, apply registered protective fungicides during warm, wet conditions, and rotate modes of action to prevent resistance."
}

if not json_path.exists():
    raise SystemExit(f"File not found: {json_path}")

# Backup
if not backup_path.exists():
    backup_path.write_text(json_path.read_text(), encoding='utf-8')

# Load
with json_path.open('r', encoding='utf-8') as f:
    data = json.load(f)

# Add entry to each top-level crop
modified = False
for crop, diseases in data.items():
    if isinstance(diseases, dict):
        if 'Target spot' not in diseases:
            diseases['Target spot'] = entry
            modified = True

if modified:
    with json_path.open('w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    print(f"Updated {json_path} with 'Target spot' for crops.")
else:
    print("No changes needed; 'Target spot' already present for all crops.")
