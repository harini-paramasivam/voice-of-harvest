import sqlite3
import json

def query():
    conn = sqlite3.connect('backend/smart_uzhavan.db')
    conn.row_factory = sqlite3.Row
    cur = conn.cursor()
    sql = "select id,user_id,date,crop,disease,score,medicine,how from predictions where lower(disease) like '%rust%' or lower(crop) like '%corn%' order by date desc limit 20"
    rows = cur.execute(sql).fetchall()
    print(json.dumps([dict(r) for r in rows], default=str, indent=2))
    conn.close()

if __name__ == '__main__':
    query()
