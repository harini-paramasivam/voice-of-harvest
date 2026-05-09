#!/usr/bin/env python3
"""
Migration script: copy recommendation/treatment data from `metadata` JSON
into dedicated `medicine` and `how` columns in `backend/smart_uzhavan.db` predictions table.

Run from project root:
    python tools/migrate_metadata_to_columns.py

This script is idempotent: it only updates rows where `medicine` or `how` is NULL/empty
and `metadata` contains relevant keys.
"""
import sqlite3
import json
from pathlib import Path

BASE = Path(__file__).resolve().parents[1]
DB = BASE / 'backend' / 'smart_uzhavan.db'

if not DB.exists():
    print('Database not found at', DB)
    raise SystemExit(1)

conn = sqlite3.connect(str(DB))
conn.row_factory = sqlite3.Row
cur = conn.cursor()

# Find rows where medicine or how are missing but metadata present
cur.execute("SELECT id, metadata, medicine, how FROM predictions WHERE (medicine IS NULL OR medicine = '' OR medicine = '-') OR (how IS NULL OR how = '' OR how = '-')")
rows = cur.fetchall()
print(f'Found {len(rows)} candidate rows for migration.')

updated = 0
for r in rows:
    mid = r['id']
    med = r['medicine']
    how = r['how']
    meta_raw = r['metadata']
    if not meta_raw:
        continue
    try:
        meta = json.loads(meta_raw) if isinstance(meta_raw, str) else meta_raw
    except Exception:
        meta = {}
    # Common keys used in code: recommendation, medication, treatment, prevention
    new_med = med
    new_how = how
    if (not new_med or new_med == '' or new_med == '-'):
        new_med = meta.get('recommendation') or meta.get('medication') or meta.get('recommend') or new_med
    if (not new_how or new_how == '' or new_how == '-'):
        new_how = meta.get('treatment') or meta.get('prevention') or meta.get('how') or new_how

    if new_med is None and new_how is None:
        continue

    # Normalize empty strings to NULL or keep as-is
    try:
        cur.execute('UPDATE predictions SET medicine = ?, how = ? WHERE id = ?', (new_med, new_how, mid))
        updated += 1
    except Exception as e:
        print('Failed to update id', mid, e)

conn.commit()
conn.close()
print(f'Migration complete. Updated {updated} rows.')
