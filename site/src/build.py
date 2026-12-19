#!/usr/bin/env python3
"""Tiny static-site builder: wraps each src/*.html fragment in the shared layout."""
import re, pathlib
SRC = pathlib.Path(__file__).parent
OUT = pathlib.Path('/home/claude/site')

NAV = [('index', 'Overview'), ('engine', 'Engine'), ('powertrain', 'Powertrain'), ('build', 'Build'),
       ('collection', 'Collection'), ('specs', 'Specs'), ('buy', 'Buy')]

LAYOUT = '''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#050505">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' fill='%23050505'/%3E%3Ccircle cx='16' cy='16' r='9' fill='none' stroke='%23b08d57' stroke-width='2'/%3E%3Ccircle cx='16' cy='16' r='4.5' fill='%23b08d57'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/style.css">
</head>
<body data-page="{page}">
<header class="nav" role="banner"><div class="in">
  <a class="brand" href="index.html" aria-label="Royal Enfield home"><i></i>Royal Enfield</a>
  <nav aria-label="Primary"><ul class="links">{links}</ul></nav>
  <a class="btn sm nav-cta" href="buy.html">Experience the Machine</a>
  <button class="burger" aria-label="Menu" aria-expanded="false"><span></span><span></span></button>
</div></header>
<main>
{content}
</main>
<footer class="footer"><div class="wrap">
  <div class="fgrid">
    <div><a class="brand" href="index.html"><i></i>Royal Enfield</a><p style="margin-top:18px;font-size:14.5px;max-width:34ch">Built with soul. Engineered for the road. Timeless motorcycling, refined for today.</p></div>
    <div><h4>Explore</h4><ul><li><a href="index.html">Overview</a></li><li><a href="engine.html">Engine</a></li><li><a href="powertrain.html">Powertrain</a></li><li><a href="build.html">Build</a></li></ul></div>
    <div><h4>Machines</h4><ul><li><a href="collection.html">Collection</a></li><li><a href="specs.html">Specs</a></li><li><a href="buy.html">Configure</a></li><li><a href="buy.html#ride">Book a test ride</a></li></ul></div>
    <div><h4>Heritage</h4><ul><li><a href="index.html#heritage">Since 1901</a></li><li><a href="build.html#craft">Craft</a></li><li><a href="engine.html#lab">Assembly lab</a></li></ul></div>
  </div>
  <div class="legal"><span>© 2026 Concept project. Not affiliated with, or endorsed by, Royal Enfield / Eicher Motors Ltd. Royal Enfield is a trademark of its owner.</span><span>Illustrations are stylised; figures are indicative — confirm on royalenfield.com.</span></div>
</div></footer>
<script src="js/bikes.js"></script>
<script src="js/main.js"></script>
<script>document.querySelectorAll('[data-bike]').forEach(function(el){{var b=RE.BIKES.find(function(x){{return x.id===el.dataset.bike}});if(b)el.innerHTML=RE.bikeImg(b)}});</script>
{scripts}
</body>
</html>
'''

def build():
    for f in sorted(SRC.glob('*.html')):
        raw = f.read_text()
        m = re.match(r'<!--\s*(.*?)\s*\|\s*(.*?)\s*-->\s*', raw, re.S)
        title, desc = m.group(1), m.group(2)
        body = raw[m.end():]
        content, _, scripts = body.partition('<!--SCRIPTS-->')
        page = f.stem
        def lk(p, n):
            on = ' class="on" aria-current="page"' if p == page else ''
            return '<li><a href="%s.html"%s>%s</a></li>' % (p, on, n)
        links = ''.join(lk(p, n) for p, n in NAV)
        (OUT / f'{page}.html').write_text(LAYOUT.format(title=title, desc=desc, page=page, links=links, content=content, scripts=scripts))
        print('built', page)

if __name__ == '__main__':
    build()
