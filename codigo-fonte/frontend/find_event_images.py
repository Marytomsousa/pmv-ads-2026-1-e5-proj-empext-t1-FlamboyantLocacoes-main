import urllib.request
import re

queries = [
    'festa+do+morango',
    'morango',
    'festa-do-morango',
    'festa_do_morango',
    'festa-do-morango-2023',
    'festa-do-morango-2025',
]
pattern = re.compile(r'https?://[^"\']*wp-content/uploads[^"\']*')

for q in queries:
    url = f'https://descubraatibaia.tur.br/?s={q}'
    print('SEARCH', q, url)
    try:
        c = urllib.request.urlopen(url, timeout=20).read().decode('utf-8', 'ignore')
        imgs = sorted(set(pattern.findall(c)))
        for img in imgs:
            print(' ', img)
    except Exception as e:
        print('ERROR', e)
    print()
