import sqlite3, json
DB = r"backend\smart_uzhavan.db"
conn = sqlite3.connect(DB)
conn.row_factory = sqlite3.Row
cur = conn.cursor()
cur.execute("SELECT id, date, crop, disease, img_url, metadata FROM predictions WHERE user_id IS NULL OR user_id = '' ORDER BY id DESC")
rows = cur.fetchall()
out = []
for r in rows:
    out.append({
        'id': r['id'], 'date': r['date'], 'crop': r['crop'], 'disease': r['disease'], 'img_url': r['img_url'],
        'metadata': r['metadata']
    })
print(json.dumps(out, indent=2))
conn.close()
