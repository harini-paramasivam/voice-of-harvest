import sqlite3, json, os, sys
DB = os.path.join('backend', 'smart_uzhavan.db')
if not os.path.exists(DB):
    print('NO_DB')
    sys.exit(0)
conn = sqlite3.connect(DB)
conn.row_factory = sqlite3.Row
cur = conn.cursor()
# Print last 20 rows
cur.execute('SELECT id,user_id,date,crop,disease,confidence,score,stage,medicine,how,img_url,metadata FROM predictions ORDER BY id DESC LIMIT 20')
rows = cur.fetchall()
print(json.dumps([dict(r) for r in rows], default=str, indent=2))
conn.close()
