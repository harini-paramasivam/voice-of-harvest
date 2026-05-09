import shutil
from pathlib import Path
base = Path(__file__).resolve().parents[1]
frontend = base / 'src' / 'data' / 'diseases-treatment.json'
backend = base / 'backend' / 'diseases-treatment.json'
frontend_bak = frontend.with_suffix('.json.bak')
shutil.copy2(frontend, frontend_bak)
shutil.copy2(backend, frontend)
print('Frontend backed up to', frontend_bak)
print('Frontend synced from backend')
