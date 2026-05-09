import sqlite3
import pprint
import os

DB = r"K:/MyProject/crop-disease-app/backend/smart_uzhavan.db"
print('DB path:', DB)
if not os.path.exists(DB):
    print('Database file not found')
    raise SystemExit(1)

conn = sqlite3.connect(DB)
cur = conn.cursor()

try:
    tables = cur.execute("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;").fetchall()
    print('Tables:', tables)
except Exception as e:
    print('Error listing tables:', e)

# Predictions
try:
    cnt = cur.execute('SELECT COUNT(*) FROM predictions').fetchone()[0]
    print('Predictions count:', cnt)
    rows = cur.execute('SELECT id,user_id,date,crop,disease,confidence,score,stage,medicine,how,img_url FROM predictions ORDER BY id DESC LIMIT 10').fetchall()
    print('--- recent predictions ---')
    pprint.pprint(rows)
except Exception as e:
    print('Predictions query error:', e)

# Users
try:
    cnt = cur.execute('SELECT COUNT(*) FROM users').fetchone()[0]
    print('Users count:', cnt)
    rows = cur.execute('SELECT id,email,display_name,phone,created_at FROM users ORDER BY id DESC LIMIT 10').fetchall()
    print('--- recent users ---')
    pprint.pprint(rows)
except Exception as e:
    print('Users query error:', e)

conn.close()
