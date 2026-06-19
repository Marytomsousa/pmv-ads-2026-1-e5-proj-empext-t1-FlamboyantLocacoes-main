import urllib.request, re
urls=['https://descubraatibaia.tur.br/roteiros/aventura/monumento-natural-estadual-da-pedra-grande/','https://descubraatibaia.tur.br/mapa-de-atibaia/centro/museu-joao-batista-conti/']
pattern=re.compile(r'https?://[^\"\']*wp-content/uploads[^\"\']*')
for u in urls:
    print('URL:', u)
    c=urllib.request.urlopen(u, timeout=20).read().decode('utf-8','ignore')
    imgs=sorted(set(pattern.findall(c)))
    print('count', len(imgs))
    for m in imgs[:20]:
        print(m)
    print('---')
