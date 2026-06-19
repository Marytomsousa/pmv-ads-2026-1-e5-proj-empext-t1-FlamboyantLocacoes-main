import urllib.request
import os

assets = {
    'lago-major.jpg': 'https://descubraatibaia.tur.br/wp-content/uploads/2021/05/Teleferico-e-Lago-do-Major-0x0.jpg',
    'zanoni.jpg': 'https://descubraatibaia.tur.br/wp-content/uploads/2021/05/Pq-Edmundo-Zanoni-2-0x0.jpg',
    'parque-aguas-japones.jpg': 'https://descubraatibaia.tur.br/wp-content/uploads/2021/05/pq-das-aguas-e-japones-0x0.jpg',
    'festa-do-morango.jpg': 'https://descubraatibaia.tur.br/wp-content/uploads/2021/04/Fotos.jpg'
}

for name, url in assets.items():
    dest = os.path.join('src', 'img', name)
    print('Downloading', url, '->', dest)
    urllib.request.urlretrieve(url, dest)
