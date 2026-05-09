import sqlite3, json, pprint
from pathlib import Path
DB = Path(__file__).resolve().parents[1] / 'backend' / 'smart_uzhavan.db'
if not DB.exists():
    print('DB not found at', DB)
    raise SystemExit(1)
conn = sqlite3.connect(str(DB))
conn.row_factory = sqlite3.Row
cur = conn.cursor()
cur.execute('SELECT COUNT(*) FROM predictions')
print('TOTAL PREDICTIONS:', cur.fetchone()[0])
cur.execute('SELECT id,user_id,date,crop,disease,medicine,how,metadata FROM predictions ORDER BY id DESC LIMIT 20')
rows = cur.fetchall()
print('LATEST 20 PREDICTIONS:')
for r in rows:
    d = dict(r)
    meta = d.get('metadata')
    try:
        meta_parsed = json.loads(meta) if isinstance(meta, str) and meta else meta
    except Exception:
        meta_parsed = meta
    if isinstance(meta_parsed, dict):
        meta_preview = {k: meta_parsed.get(k) for k in ('recommendation','treatment','medication','how') if k in meta_parsed}
    else:
        meta_preview = meta_parsed
    d['metadata_preview'] = meta_preview
    d.pop('metadata', None)
    pprint.pprint(d)
conn.close()
