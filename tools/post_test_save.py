import json, base64, requests, os

THUMB = os.path.join('backend','static','thumbs','pred_1764463405221.png')
with open(THUMB, 'rb') as f:
    b = f.read()
    b64 = base64.b64encode(b).decode('ascii')

payload = {
    'user_id': 'VrTspuc0jLUFOLiK3pzAdDgyVvA2',
    'date': '2025-11-30T13:00:00Z',
    'crop': 'TestCrop',
    'disease': 'TestDisease',
    'confidence': 88.8,
    'score': 88.8,
    'stage': 'High',
    'medicine': 'TestMed',
    'how': 'TestHow',
    'imgUrl': b64,
    'metadata': {}
}

url = 'http://127.0.0.1:5000/save-prediction'
print('Posting to', url)
r = requests.post(url, json=payload, timeout=5)
print('Status', r.status_code)
try:
    print(r.json())
except Exception:
    print(r.text)
