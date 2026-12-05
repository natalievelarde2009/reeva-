#!/usr/bin/env python3
"""
REEVA | optimizar-imagenes.py
Convierte las imágenes de img/ (png/jpg) a WebP y actualiza las rutas en html, css y js.
Los originales se mueven a img-originales/ (esa carpeta NO se sube: está en .gitignore).

Uso (desde la carpeta raíz del proyecto):
    pip install pillow
    python tools/optimizar-imagenes.py
"""
import os, re, shutil, glob
from PIL import Image

MAX_W = 1600          # ancho máximo en px (las fotos de celular son enormes)
QUALITY = 82          # 80-85 se ve igual y pesa mucho menos
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(ROOT, 'img')
BACKUP = os.path.join(ROOT, 'img-originales')

before = after = 0
converted = []
for path in glob.glob(os.path.join(IMG, '**', '*'), recursive=True):
    if not path.lower().endswith(('.png', '.jpg', '.jpeg')):
        continue
    rel = os.path.relpath(path, ROOT).replace(os.sep, '/')
    im = Image.open(path)
    if im.width > MAX_W:
        im = im.resize((MAX_W, round(im.height * MAX_W / im.width)), Image.LANCZOS)
    new = os.path.splitext(path)[0] + '.webp'
    im.save(new, 'WEBP', quality=QUALITY, method=6)      # conserva la transparencia de los PNG
    before += os.path.getsize(path); after += os.path.getsize(new)
    dest = os.path.join(BACKUP, os.path.relpath(path, IMG))
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    shutil.move(path, dest)
    converted.append(rel)

# Actualiza las rutas en el código
files = glob.glob(os.path.join(ROOT, '*.html')) + glob.glob(os.path.join(ROOT, 'css', '*.css')) + glob.glob(os.path.join(ROOT, 'js', '*.js'))
for f in files:
    s = open(f, encoding='utf-8').read()
    n = re.sub(r'(img/[\w/.-]+?)\.(?:png|jpe?g)\b', r'\1.webp', s)
    # data.js arma la ruta con '.png' en un string suelto
    n = n.replace("'/' + p.id + '.png'", "'/' + p.id + '.webp'").replace("p.id + '.png'", "p.id + '.webp'")
    if n != s:
        open(f, 'w', encoding='utf-8').write(n)

print(f'{len(converted)} imágenes convertidas: {before/1e6:.1f} MB -> {after/1e6:.1f} MB')
print('Originales guardados en img-originales/. Prueba el sitio y, si todo bien, sube los cambios.')
