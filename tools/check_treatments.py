import json
import re
from pathlib import Path

# Load backend treatments
base = Path(__file__).resolve().parents[1]
backend_json = base / 'backend' / 'diseases-treatment.json'
if not backend_json.exists():
    print('Backend diseases-treatment.json not found at', backend_json)
    raise SystemExit(1)

def load_json(p):
    with open(p, 'r', encoding='utf-8') as f:
        return json.load(f)

treat = load_json(backend_json)

# Dataset classes to check (last path component will be used)
classes = [
"K:\\Project\\Balanced_Dataset\\train\\bell_pepper_bacterial_spot",
"K:\\Project\\Balanced_Dataset\\train\\brownspot",
"K:\\Project\\Balanced_Dataset\\train\\cherry_powdery_mildew",
"K:\\Project\\Balanced_Dataset\\train\\chilli__damping_off",
"K:\\Project\\Balanced_Dataset\\train\\chilli_anthracnose",
"K:\\Project\\Balanced_Dataset\\train\\chilli_healthy",
"K:\\Project\\Balanced_Dataset\\train\\chilli_leaf_curl",
"K:\\Project\\Balanced_Dataset\\train\\chilli_leaf_spot",
"K:\\Project\\Balanced_Dataset\\train\\chilli_mottle",
"K:\\Project\\Balanced_Dataset\\train\\chilli_whitefly",
"K:\\Project\\Balanced_Dataset\\train\\chilli_yellowish",
"K:\\Project\\Balanced_Dataset\\train\\common_rust",
"K:\\Project\\Balanced_Dataset\\train\\corn_cercospora_leaf_spot",
"K:\\Project\\Balanced_Dataset\\train\\corn_common_rust",
"K:\\Project\\Balanced_Dataset\\train\\corn_gray_leaf_spot",
"K:\\Project\\Balanced_Dataset\\train\\corn_northern_leaf_blight",
"K:\\Project\\Balanced_Dataset\\train\\cotton_aphid",
"K:\\Project\\Balanced_Dataset\\train\\cotton_army_worm",
"K:\\Project\\Balanced_Dataset\\train\\cotton_bacterial_blight",
"K:\\Project\\Balanced_Dataset\\train\\cotton_mealy_bug",
"K:\\Project\\Balanced_Dataset\\train\\cotton_pink_bollworm",
"K:\\Project\\Balanced_Dataset\\train\\cotton_powdery_mildew",
"K:\\Project\\Balanced_Dataset\\train\\cotton_target_spot",
"K:\\Project\\Balanced_Dataset\\train\\cotton_whitefly",
"K:\\Project\\Balanced_Dataset\\train\\diseased_cucumber",
"K:\\Project\\Balanced_Dataset\\train\\diseased_rice",
"K:\\Project\\Balanced_Dataset\\train\\flag_smut",
"K:\\Project\\Balanced_Dataset\\train\\grape_black_rot",
"K:\\Project\\Balanced_Dataset\\train\\grape_esca_black_measles",
"K:\\Project\\Balanced_Dataset\\train\\grape_leaf_blight",
"K:\\Project\\Balanced_Dataset\\train\\gray_leaf_spot",
"K:\\Project\\Balanced_Dataset\\train\\groundnut_early_leaf_spot",
"K:\\Project\\Balanced_Dataset\\train\\groundnut_late_leaf_spot",
"K:\\Project\\Balanced_Dataset\\train\\groundnut_nutrition_deficiency",
"K:\\Project\\Balanced_Dataset\\train\\groundnut_rust",
"K:\\Project\\Balanced_Dataset\\train\\guava_anthracnose",
"K:\\Project\\Balanced_Dataset\\train\\guava_fruit_fly",
"K:\\Project\\Balanced_Dataset\\train\\healthy_apple",
"K:\\Project\\Balanced_Dataset\\train\\healthy_bean",
"K:\\Project\\Balanced_Dataset\\train\\healthy_bell_pepper",
"K:\\Project\\Balanced_Dataset\\train\\healthy_cherry",
"K:\\Project\\Balanced_Dataset\\train\\healthy_corn",
"K:\\Project\\Balanced_Dataset\\train\\healthy_cotton",
"K:\\Project\\Balanced_Dataset\\train\\healthy_cucumber",
"K:\\Project\\Balanced_Dataset\\train\\healthy_grape",
"K:\\Project\\Balanced_Dataset\\train\\healthy_groundnut",
"K:\\Project\\Balanced_Dataset\\train\\healthy_guava",
"K:\\Project\\Balanced_Dataset\\train\\healthy_lemon",
"K:\\Project\\Balanced_Dataset\\train\\healthy_maize",
"K:\\Project\\Balanced_Dataset\\train\\healthy_peach",
"K:\\Project\\Balanced_Dataset\\train\\healthy_potato",
"K:\\Project\\Balanced_Dataset\\train\\healthy_pumpkin",
"K:\\Project\\Balanced_Dataset\\train\\healthy_rice",
"K:\\Project\\Balanced_Dataset\\train\\healthy_strawberry",
"K:\\Project\\Balanced_Dataset\\train\\healthy_sugarcane",
"K:\\Project\\Balanced_Dataset\\train\\healthy_tomato",
"K:\\Project\\Balanced_Dataset\\train\\healthy_wheat",
"K:\\Project\\Balanced_Dataset\\train\\leaf_curl",
"K:\\Project\\Balanced_Dataset\\train\\leaf_smut",
"K:\\Project\\Balanced_Dataset\\train\\lemon_anthracnose",
"K:\\Project\\Balanced_Dataset\\train\\lemon_bacterial_blight",
"K:\\Project\\Balanced_Dataset\\train\\lemon_citrus_canker",
"K:\\Project\\Balanced_Dataset\\train\\lemon_curl_virus",
"K:\\Project\\Balanced_Dataset\\train\\lemon_deficiency",
"K:\\Project\\Balanced_Dataset\\train\\lemon_dry_leaf",
"K:\\Project\\Balanced_Dataset\\train\\lemon_sooty_mould",
"K:\\Project\\Balanced_Dataset\\train\\lemon_spider_mites",
"K:\\Project\\Balanced_Dataset\\train\\maize_armyworm",
"K:\\Project\\Balanced_Dataset\\train\\maize_ear_rot",
"K:\\Project\\Balanced_Dataset\\train\\maize_stem_borer",
"K:\\Project\\Balanced_Dataset\\train\\peach_bacterial_spot",
"K:\\Project\\Balanced_Dataset\\train\\potato_early_blight",
"K:\\Project\\Balanced_Dataset\\train\\potato_late_blight",
"K:\\Project\\Balanced_Dataset\\train\\pumpkin_bacterial_leaf_spot",
"K:\\Project\\Balanced_Dataset\\train\\pumpkin_downy_mildew",
"K:\\Project\\Balanced_Dataset\\train\\pumpkin_mosaic_disease",
"K:\\Project\\Balanced_Dataset\\train\\pumpkin_powdery_mildew",
"K:\\Project\\Balanced_Dataset\\train\\red_cotton_bug",
"K:\\Project\\Balanced_Dataset\\train\\rice_blast",
"K:\\Project\\Balanced_Dataset\\train\\strawberry_leaf_scorch",
"K:\\Project\\Balanced_Dataset\\train\\sugarcane_bacterial_blight",
"K:\\Project\\Balanced_Dataset\\train\\sugarcane_healthy",
"K:\\Project\\Balanced_Dataset\\train\\sugarcane_mosaic",
"K:\\Project\\Balanced_Dataset\\train\\sugarcane_red_rot",
"K:\\Project\\Balanced_Dataset\\train\\sugarcane_rust",
"K:\\Project\\Balanced_Dataset\\train\\sugarcane_yellow_leaf_disease",
"K:\\Project\\Balanced_Dataset\\train\\sugarcane_yellow_rust",
"K:\\Project\\Balanced_Dataset\\train\\thirps_on__cotton",
"K:\\Project\\Balanced_Dataset\\train\\tomato_bacterial_spot",
"K:\\Project\\Balanced_Dataset\\train\\tomato_early_blight",
"K:\\Project\\Balanced_Dataset\\train\\tomato_late_blight",
"K:\\Project\\Balanced_Dataset\\train\\tomato_septoria_leaf_spot",
"K:\\Project\\Balanced_Dataset\\train\\tomato_yellow_leaf_curl_virus",
"K:\\Project\\Balanced_Dataset\\train\\tungro",
"K:\\Project\\Balanced_Dataset\\train\\wheat_aphid",
"K:\\Project\\Balanced_Dataset\\train\\wheat_black_rust",
"K:\\Project\\Balanced_Dataset\\train\\wheat_blast",
"K:\\Project\\Balanced_Dataset\\train\\wheat_brown_leaf_rust",
"K:\\Project\\Balanced_Dataset\\train\\wheat_brown_rust",
"K:\\Project\\Balanced_Dataset\\train\\wheat_common_root_rot",
"K:\\Project\\Balanced_Dataset\\train\\wheat_fusarium_head_blight",
"K:\\Project\\Balanced_Dataset\\train\\wheat_leaf_blight",
"K:\\Project\\Balanced_Dataset\\train\\wheat_mildew",
"K:\\Project\\Balanced_Dataset\\train\\wheat_mite",
"K:\\Project\\Balanced_Dataset\\train\\wheat_powdery_mildew",
"K:\\Project\\Balanced_Dataset\\train\\wheat_scab",
"K:\\Project\\Balanced_Dataset\\train\\wheat_septoria",
"K:\\Project\\Balanced_Dataset\\train\\wheat_smut",
"K:\\Project\\Balanced_Dataset\\train\\wheat_stem_fly",
"K:\\Project\\Balanced_Dataset\\train\\wheat_tan_spot",
"K:\\Project\\Balanced_Dataset\\train\\wheat_yellow_rust",
"K:\\Project\\Balanced_Dataset\\train\\wilt",
"K:\\Project\\Balanced_Dataset\\train\\american_bollworm_on_cotton",
"K:\\Project\\Balanced_Dataset\\train\\apple_apple_scab",
"K:\\Project\\Balanced_Dataset\\train\\apple_black_rot",
"K:\\Project\\Balanced_Dataset\\train\\apple_cedar_apple_rust",
"K:\\Project\\Balanced_Dataset\\train\\army_worm",
"K:\\Project\\Balanced_Dataset\\train\\bacterial_blight_rice",
"K:\\Project\\Balanced_Dataset\\train\\bean_angular_leaf_spot",
"K:\\Project\\Balanced_Dataset\\train\\bean_rust",
]

# helper normalize

def normalize(s):
    s = s.strip()
    s = re.sub(r'_+', '_', s)
    s = s.replace('-', ' ')
    s = s.replace('.',' ')
    return s

# Build searchable list of (crop, disease) pairs
pairs = []
for crop, diseases in treat.items():
    for disease in diseases.keys():
        pairs.append((crop, disease))

# function to try to match a class name to a pair

def find_match(class_name):
    orig = class_name
    # take last path component
    key = Path(class_name).name
    key = normalize(key)
    # produce variants
    variants = set()
    variants.add(key)
    variants.add(key.replace('_', ' '))
    variants.add(key.replace('_', ' ').title())
    variants.add(key.replace('_', ' ').lower())
    # split into words
    words = re.split('[ _]+', key)
    # try removing known crop prefixes
    if words and words[0] in ('healthy','diseased'):
        variants.add(' '.join(words[1:]))
    # also try removing common crop suffixes/prefixes
    variants.add(' '.join(words[-2:]))
    variants.add(' '.join(words[-3:]))

    # direct mapping heuristics e.g. 'bell_pepper_bacterial_spot' -> 'Bell Pepper Bacterial Spot'
    pretty = ' '.join(w.capitalize() for w in re.split('[ _]+', key))
    variants.add(pretty)

    # disease-centric variant: take last two words
    if len(words) >= 2:
        variants.add(' '.join(words[-2:]))
        variants.add(' '.join(words[-3:]))

    # clean variants
    variants = {v.strip() for v in variants if v and len(v) > 0}

    # search
    for v in sorted(variants, key=lambda x: -len(x)):
        lv = v.lower()
        for crop, disease in pairs:
            if lv == disease.lower() or lv in disease.lower() or disease.lower() in lv:
                return True, crop, disease, v
            # allow crop-level matches
            if lv == crop.lower() or lv in crop.lower() or crop.lower() in lv:
                return True, crop, disease, v
    return False, None, None, variants

# run checks
missing = []
found = []
for c in classes:
    ok, crop, disease, used = find_match(c)
    if ok:
        found.append((c, crop, disease, used))
    else:
        missing.append((c, used))

# Output report
out_lines = []
out_lines.append('CHECK REPORT FOR DATASET CLASSES vs backend/diseases-treatment.json')
out_lines.append('Total classes checked: %d' % len(classes))
out_lines.append('Matched: %d' % len(found))
out_lines.append('Missing: %d' % len(missing))
out_lines.append('')
if found:
    out_lines.append('Matches (class -> crop / disease / matched-variant):')
    for c, crop, disease, used in found:
        out_lines.append(f"- {Path(c).name} -> {crop} / {disease}  (variant='{used}')")
    out_lines.append('')
if missing:
    out_lines.append('Missing entries (class; generated variants tried):')
    for c, variants in missing:
        out_lines.append(f"- {Path(c).name}  ; tried variants: {sorted(list(variants))}")

report = '\n'.join(out_lines)
print(report)

# save report
repfile = base / 'tools' / 'check_treatments_report.txt'
with open(repfile, 'w', encoding='utf-8') as f:
    f.write(report)
print('\nReport written to', repfile)
