#!/usr/bin/env python3
"""Erzeugt die Handy-/Offline-Dateien fuer GitHub Pages:
  manifest.webmanifest, icon-192.png, icon-512.png  (App-Name, Symbol: "Zum Startbildschirm hinzufuegen")
  sw.js                                              (Service Worker: Offline-Liste aller Spieldateien; Netzwerk zuerst, damit Updates ankommen)
Aufruf im Projektordner:  python3 tools/build.py        (nach neuen/umbenannten Dateien, z. B. neuen Leveln)
Optional:                 python3 tools/build.py --einzeldatei   schreibt zusaetzlich Vigoria.html (alles in EINER Datei, nicht eingecheckt;
                          nur noetig, wenn das Spiel ohne Hosting aus einer einzelnen Datei laufen soll)."""
import os, re, sys, json, zlib, struct, time

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
def rd(p): return open(os.path.join(ROOT, p), encoding='utf-8').read()
def wr(p, s, mode='w'):
    with open(os.path.join(ROOT, p), mode, **({} if 'b' in mode else {'encoding': 'utf-8'})) as f: f.write(s)

# ---------- Icons (reine Python-PNG-Erzeugung) ----------
def png(size):
    px = bytearray()
    for y in range(size):
        px.append(0)
        for x in range(size):
            u, v = x / size, y / size
            c = (63, 156, 245) if v < 0.72 else (76, 195, 74)           # Himmel / Gras
            if v >= 0.80: c = (138, 90, 52)
            if 0.28 < u < 0.52 and 0.40 < v < 0.72: c = (232, 71, 60)    # Figur
            if 0.30 < u < 0.50 and 0.26 < v < 0.40: c = (255, 217, 179)
            if 0.55 < u < 0.80 and 0.52 < v < 0.72: c = (155, 77, 202)   # Gegner
            px += bytes(c)
    def chunk(t, d): return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    return b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 2, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(bytes(px), 9)) + chunk(b'IEND', b'')

wr('icon-192.png', png(192), 'wb'); wr('icon-512.png', png(512), 'wb')
wr('manifest.webmanifest', json.dumps({
    'name': 'Vigoria', 'short_name': 'Vigoria', 'start_url': './index.html', 'scope': './',
    'display': 'fullscreen', 'orientation': 'landscape', 'background_color': '#111111', 'theme_color': '#111111',
    'icons': [{'src': 'icon-192.png', 'sizes': '192x192', 'type': 'image/png'}, {'src': 'icon-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'any'}]
}, indent=2))

# ---------- Service Worker (offline; Netzwerk zuerst, damit Updates ankommen) ----------
SKIP_DIRS = ('tools/', '.git/', '.claude/', 'files/')
SKIP_FILES = ('sw.js', 'Vigoria.html', '.gitignore')
files = []
for d, _, fs in os.walk(ROOT):
    for f in fs:
        rel = os.path.relpath(os.path.join(d, f), ROOT).replace(os.sep, '/')
        if rel.startswith(SKIP_DIRS) or rel in SKIP_FILES or rel.endswith(('.md', '.py', '.zip', '.ini')): continue
        files.append(rel)
files.sort()
wr('sw.js', """const CACHE = 'vigoria-%d';
const FILES = %s;
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request)));
});
""" % (int(time.time()), json.dumps(['./'] + files)))
print('sw.js:', len(files), 'Dateien im Offline-Cache')

# ---------- Einzeldatei (nur auf Wunsch) ----------
if '--einzeldatei' in sys.argv:
    html = rd('index.html')
    html = re.sub(r'<!--PWA-->.*?<!--/PWA-->\n?', '', html, flags=re.S)
    html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', lambda m: '<style>\n' + rd(m.group(1)) + '\n</style>', html)
    html = re.sub(r'<script src="([^"]+)"></script>', lambda m: '<script>\n' + rd(m.group(1)).replace('</script', '<\\/script') + '\n</script>', html)
    ids = re.findall(r"'(level-\d+)'", rd('levels/level-list.js'))
    levels = ''.join('<script>\n' + rd('levels/%s.js' % i) + '\n</script>\n' for i in ids)
    html = html.replace('<script>VG.Game.init();</script>', levels + '<script>VG.inlineLevels = true; VG.Game.init();</script>')
    wr('Vigoria.html', html)
    print('Vigoria.html', round(len(html) / 1024), 'KB')
