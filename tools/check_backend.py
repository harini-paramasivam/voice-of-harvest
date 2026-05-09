import urllib.request

FNAME = 'pred_1764463405221.png'
urls = [
    f'http://127.0.0.1:5000/thumbs/{FNAME}',
    f'http://127.0.0.1:5000/static/thumbs/{FNAME}'
]

for u in urls:
    try:
        resp = urllib.request.urlopen(u, timeout=3)
        print(u, '->', 'OK', resp.getcode())
    except Exception as e:
        print(u, '->', 'ERR', e)
