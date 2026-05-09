"""
Conservative auto-filler for missing disease entries.
- Scans `backend/diseases-treatment.json` for missing/placeholder `recommendation` or `treatment`.
- Uses DuckDuckGo HTML search (site-restricted to curated domains) to find authoritative pages.
- Fetches the first result page, extracts plain text heuristically, and produces a short summary.
- Writes a draft JSON `backend/diseases-treatment.auto.json` with added fields: `source`, `needs_review`.

Notes:
- This is a heuristic helper. All auto-filled entries are marked `needs_review: true`.
- The script uses only Python stdlib (`urllib`, `html.parser`) to avoid external dependencies.
"""
from urllib import parse, request
from html.parser import HTMLParser
import json
import re
import os
import sys
import time

ROOT = os.path.dirname(os.path.dirname(__file__))  # tools/.. -> repo root
BACKEND_JSON = os.path.join(ROOT, 'backend', 'diseases-treatment.json')
OUT_JSON = os.path.join(ROOT, 'backend', 'diseases-treatment.auto.json')

# Curated domains to prefer
CURATED_DOMAINS = [
    'extension.org',
    '.edu',
    '.gov',
    'fao.org',
    'plantvillage.psu.edu',
    'apsnet.org',
    'agriculture.gov',
]

# Simple placeholders considered 'missing'
PLACEHOLDERS = set(['n/a', 'na', 'none', '', 'no data', 'not available'])

# DuckDuckGo HTML search endpoint
DDG_SEARCH = 'https://duckduckgo.com/html/'

class LinkParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self._record = False

    def handle_starttag(self, tag, attrs):
        if tag == 'a':
            href = None
            for k,v in attrs:
                if k=='href':
                    href = v
            if href:
                self.links.append(href)

class TextExtractor(HTMLParser):
    def __init__(self):
        super().__init__()
        self._texts = []
        self._in_script = False
        self._in_style = False

    def handle_starttag(self, tag, attrs):
        if tag=='script':
            self._in_script = True
        if tag=='style':
            self._in_style = True

    def handle_endtag(self, tag):
        if tag=='script':
            self._in_script = False
        if tag=='style':
            self._in_style = False

    def handle_data(self, data):
        if not self._in_script and not self._in_style:
            text = data.strip()
            if text:
                self._texts.append(text)

    def get_text(self):
        return ' '.join(self._texts)


def ddg_search(query, site=None):
    """Return list of result hrefs from DuckDuckGo HTML search for query (site optional)."""
    q = query
    if site:
        q = f"site:{site} {query}"
    params = {'q': q}
    url = DDG_SEARCH + '?' + parse.urlencode(params)
    try:
        with request.urlopen(url, timeout=15) as resp:
            html = resp.read().decode('utf-8', errors='ignore')
    except Exception as e:
        print('Search fetch error:', e)
        return []
    parser = LinkParser()
    parser.feed(html)
    # DuckDuckGo includes many redirect links; filter obvious ones
    links = []
    for href in parser.links:
        if href.startswith('/l/?kh=1&uddg='):
            m = re.search(r'uddg=(.*)$', href)
            if m:
                u = parse.unquote(m.group(1))
                links.append(u)
        elif href.startswith('http'):
            links.append(href)
    # dedupe preserving order
    seen = set(); out=[]
    for l in links:
        if l in seen: continue
        seen.add(l); out.append(l)
    return out


def fetch_page_text(url):
    try:
        headers = {'User-Agent': 'Mozilla/5.0 (compatible; AutoFillBot/1.0)'}
        req = request.Request(url, headers=headers)
        with request.urlopen(req, timeout=15) as resp:
            html = resp.read().decode('utf-8', errors='ignore')
    except Exception as e:
        print('Fetch error', url, e)
        return ''
    te = TextExtractor()
    te.feed(html)
    txt = te.get_text()
    # reduce whitespace
    txt = re.sub(r'\s+', ' ', txt)
    return txt


def summarize_text_for_treatment(text, disease_name):
    """Heuristic summarize: look for paragraphs containing keywords and disease name or common terms."""
    # split into sentences
    sents = re.split(r'(?<=[\.!?])\s+', text)
    # prefer sentences containing disease name or keywords
    keywords = ['control', 'management', 'treatment', 'apply', 'fungicide', 'insecticide', 'remove', 'rotate']
    candidates = []
    for s in sents:
        sl = s.lower()
        if disease_name.lower() in sl or any(k in sl for k in keywords):
            clean = s.strip()
            if 20 < len(clean) < 400:
                candidates.append(clean)
    # pick first few
    if not candidates:
        # fallback: return first 2 sentences
        pick = ' '.join(sents[:2]).strip()
    else:
        pick = ' '.join(candidates[:3]).strip()
    # trim
    pick = re.sub(r'\s+', ' ', pick)
    return pick[:1000]


def is_placeholder(val):
    if val is None: return True
    if not isinstance(val, str): return False
    s = val.strip().lower()
    s = re.sub(r"[^a-z0-9 ]+", ' ', s)
    return s in PLACEHOLDERS or len(s) < 10


def main(demo_limit=5):
    if not os.path.exists(BACKEND_JSON):
        print('Backend JSON not found at', BACKEND_JSON); sys.exit(1)
    with open(BACKEND_JSON, 'r', encoding='utf-8') as f:
        data = json.load(f)

    missing = []
    for crop, diseases in data.items():
        for dname, entry in diseases.items():
            rec = entry.get('recommendation', '')
            treat = entry.get('treatment', '')
            if is_placeholder(rec) or is_placeholder(treat):
                missing.append((crop, dname))
    print('Found', len(missing), 'placeholder/missing entries')
    if not missing:
        print('Nothing to do. Exiting.')
        return

    draft = json.loads(json.dumps(data))  # deep copy
    processed = 0
    for crop, dname in missing:
        if processed >= demo_limit: break
        print('\n===', crop, '->', dname)
        # Search curated domains first
        found_url = None
        found_text = ''
        for domain in CURATED_DOMAINS:
            print(' Searching site:', domain)
            links = ddg_search(dname + ' ' + crop, site=domain)
            # filter links containing disease or crop tokens
            for l in links:
                # ensure domain match
                try:
                    host = parse.urlparse(l).netloc.lower()
                except:
                    host = ''
                if any(d in host for d in ['edu', 'extension', 'gov', 'fao', 'plantvillage', 'apsnet']):
                    found_url = l; break
            if found_url: break
            # otherwise accept first result from this site
            if links:
                found_url = links[0]
                break
            time.sleep(1)
        if not found_url:
            print(' No result found for', dname); continue
        print('  ->', found_url)
        text = fetch_page_text(found_url)
        if not text:
            print('  failed to fetch or extract text'); continue
        summary = summarize_text_for_treatment(text, dname)
        treatment = summary  # simple approach: use same for both fields, reviewer will refine
        # update draft
        node = draft[crop][dname]
        node['recommendation'] = summary
        node['treatment'] = treatment
        node['source'] = found_url
        node['needs_review'] = True
        processed += 1
        time.sleep(1)

    # Save draft
    with open(OUT_JSON, 'w', encoding='utf-8') as f:
        json.dump(draft, f, indent=2, ensure_ascii=False)
    print('\nWrote draft to', OUT_JSON)

if __name__ == '__main__':
    lim = 5
    if len(sys.argv) > 1:
        try:
            lim = int(sys.argv[1])
        except:
            pass
    main(demo_limit=lim)
