import sqlite3
import os
from datetime import datetime

DATABASE = os.path.join(os.path.dirname(__file__), "smart_uzhavan.db")
conn = sqlite3.connect(DATABASE)

# Simulating an outbreak in central India
conn.execute("INSERT INTO predictions (user_id, date, crop, disease, confidence, score, stage, medicine, how, img_url, metadata, lat, lon) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
             ('simulated_user', datetime.utcnow().isoformat(), 'Tomato', 'Severe Blight (Epidemiological Sim)', 0.99, '99.0%', 'High', 'N/A', 'N/A', '', '{}', 20.0, 77.0))
conn.commit()
conn.close()
print("Simulated outbreak successfully inserted into the database.")
