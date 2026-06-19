import urllib.request
import re

urls = {
    'Lago do Major': 'https://descubraatibaia.tur.br/roteiros/lazer/lago-do-major/',
    'Parque Edmundo Zanoni': 'https://descubraatibaia.tur.br/roteiros/lazer/parque-edmundo-zanoni/',
    'Parque das Aguas e Jardim Japones': 'https://descubraatibaia.tur.br/roteiros/lazer/parque-das-aguas-e-jardim-japones/',
    'Festa do Morango': 'https://descubraatibaia.tur.br/roteiros/eventos/festa-do-morango-2024/'
}
pattern = re.compile(r'https?://[^"\']*wp-content/uploads[^"\']*')

for name, url in urls.items():
    print('===', name, '===')
    try:
        c = urllib.request.urlopen(url, timeout=20).read().decode('utf-8', 'ignore')
        imgs = sorted(set(pattern.findall(c)))
        for img in imgs:
            print(img)
    except Exception as e:
        print('ERROR', e)
    print()
