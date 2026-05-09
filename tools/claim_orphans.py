import sqlite3
import argparse
import json

parser = argparse.ArgumentParser(description='Claim orphan prediction IDs for a user')
parser.add_argument('--user_id', required=True, help='User ID to assign')
parser.add_argument('--ids', nargs='+', type=int, required=True, help='Prediction IDs to claim')
args = parser.parse_args()

DB = r"backend\smart_uzhavan.db"
conn = sqlite3.connect(DB)
cur = conn.cursor()
updated = 0
for pid in args.ids:
    try:
        cur.execute('UPDATE predictions SET user_id = ? WHERE id = ?', (args.user_id, pid))
        if cur.rowcount:
            updated += cur.rowcount
            print(f'Claimed id {pid} -> {args.user_id}')
        else:
            print(f'No row updated for id {pid} (may not exist)')
    except Exception as e:
        print('Error claiming', pid, e)
conn.commit()
conn.close()
print('Done. Updated rows:', updated)
