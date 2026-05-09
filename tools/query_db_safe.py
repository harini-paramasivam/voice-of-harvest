#!/usr/bin/env python3
import sqlite3, os, json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DB_PATH = ROOT / 'backend' / 'smart_uzhavan.db'

if not DB_PATH.exists():
    print(f"DB not found at: {DB_PATH}")
    raise SystemExit(1)

conn = sqlite3.connect(str(DB_PATH))
conn.row_factory = sqlite3.Row
cur = conn.cursor()

print(f"DB path: {DB_PATH}")
# List tables
cur.execute("SELECT name FROM sqlite_master WHERE type='table'")
rows = cur.fetchall()
tables = [r['name'] for r in rows]
print("Tables:", tables)

# Print counts
for t in tables:
    try:
        cur.execute(f"SELECT COUNT(*) as c FROM {t}")
        c = cur.fetchone()['c']
        print(f"{t}: {c}")
    except Exception as e:
        print(f"Could not count table {t}: {e}")

# Show last 5 predictions with safe columns
if 'predictions' in tables:
    print('\nLast 5 rows from predictions (safe columns):')
    cur.execute("SELECT id, user_id, date, crop, disease, confidence, score, stage, medicine, how, img_url, metadata FROM predictions ORDER BY id DESC LIMIT 5")
    for r in cur.fetchall():
        row = dict(r)
        # Try to parse metadata safely and truncate large fields
        try:
            if row.get('metadata'):
                m = row['metadata']
                # If stored as JSON string, don't print huge blobs
                if isinstance(m, str) and len(m) > 400:
                    row['metadata'] = m[:400] + '... (truncated)'
                else:
                    row['metadata'] = m
        except Exception:
            row['metadata'] = str(row.get('metadata'))[:200]

        # Truncate img_url if long
        if row.get('img_url') and len(str(row.get('img_url'))) > 200:
            row['img_url'] = str(row['img_url'])[:200] + '... (truncated)'

        print(json.dumps(row, ensure_ascii=False, indent=2))
else:
    print('\nNo predictions table found.')

conn.close()
