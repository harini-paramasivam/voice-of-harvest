import sqlite3, json
conn = sqlite3.connect('backend/smart_uzhavan.db')
conn.row_factory = sqlite3.Row
cur = conn.cursor()
rows = cur.execute('select id,user_id,date,crop,disease,score,medicine,how from predictions order by id desc limit 10').fetchall()
print(json.dumps([dict(r) for r in rows], default=str, indent=2))
conn.close()
