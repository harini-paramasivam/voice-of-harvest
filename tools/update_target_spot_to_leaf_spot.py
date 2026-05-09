import json
from pathlib import Path

json_path = Path(r"k:\MyProject\crop-disease-app\backend\diseases-treatment.json")
backup_path = json_path.with_suffix('.json.leafspot.bak')

# Leaf-spot-specific wording
leaf_recommendation = (
    "Leaf spot — Fungicides: Copper oxychloride, Chlorothalonil or Mancozeb; systemic options where labeled. "
    "Use resistant varieties when available. Organic options: copper sprays, neem oil or Bordeaux mixture. "
    "Rotate modes of action to reduce resistance risk and follow label instructions."
)

leaf_treatment = (
    "Leaf spot treatment: Remove and destroy infected leaves and debris, improve air circulation and plant spacing, "
    "avoid overhead irrigation, and apply registered fungicides at first signs of disease. Repeat applications per label and local guidance. "
    "Maintain balanced nutrition (avoid excess nitrogen) and monitor regularly."
)

if not json_path.exists():
    raise SystemExit(f"File not found: {json_path}")

# Backup current file
backup_path.write_text(json_path.read_text(encoding='utf-8'), encoding='utf-8')

with json_path.open('r', encoding='utf-8') as f:
    data = json.load(f)

modified = False
for crop, diseases in data.items():
    if isinstance(diseases, dict) and 'Target spot' in diseases:
        diseases['Target spot']['recommendation'] = leaf_recommendation
        diseases['Target spot']['treatment'] = leaf_treatment
        modified = True

if modified:
    with json_path.open('w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    print(f"Updated 'Target spot' entries to leaf-spot wording in {json_path}")
else:
    print("No 'Target spot' entries found to update.")
