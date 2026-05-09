import sqlite3
import os

DATABASE = os.path.join(os.path.dirname(__file__), "smart_uzhavan.db")
print(f"Migrating {DATABASE}...")
conn = sqlite3.connect(DATABASE)
try:
    conn.execute("ALTER TABLE predictions ADD COLUMN lat REAL")
    conn.execute("ALTER TABLE predictions ADD COLUMN lon REAL")
    print("Coordinates columns added successfully.")
except sqlite3.OperationalError as e:
    print(f"Migration notice: {e} (Columns might already exist)")
finally:
    conn.commit()
    conn.close()
