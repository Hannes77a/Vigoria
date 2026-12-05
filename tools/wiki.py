#!/usr/bin/env python3
"""Erzeugt wiki/SYMBOLS.md: Dateiverzeichnis mit Zweck, Groesse und Funktionen (mit Zeilennummern).
Zweck: Eine KI muss nicht ganze Dateien lesen, sondern kann gezielt `sed -n 120,160p core/player.js` nutzen.
Aufruf im Projektordner:  python3 tools/wiki.py   (nach jeder Code-Aenderung, vor dem Packen)"""
import os, re
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
DIRS = ['core', 'config', 'data', 'tools', 'css']
OUT = os.path.join(ROOT, 'wiki', 'SYMBOLS.md')

def purpose(lines, py):
    for l in lines[:6]:
        t = l.strip()
        if py and t.startswith('"""'): return t.strip('"').strip()[:110]
        if t.startswith('//') : return t.lstrip('/ ').strip()[:110]
        if t.startswith('/*'): return t.strip('/* ').strip()[:110]
    return ''

rows = ['# SYMBOLS – Dateiverzeichnis (automatisch erzeugt von tools/wiki.py, nicht von Hand ändern)',
        'Nutzung: Datei suchen, dann nur den Funktionsbereich lesen (`sed -n START,ENDp datei`). Level-Dateien `levels/*.js` NIE lesen (vom Generator erzeugt).', '']
for d in DIRS:
    rows.append('## ' + d + '/')
    for f in sorted(os.listdir(os.path.join(ROOT, d))):
        p = os.path.join(ROOT, d, f)
        if not os.path.isfile(p) or f.endswith(('.png',)): continue
        txt = open(p, encoding='utf-8').read(); lines = txt.split('\n'); py = f.endswith('.py')
        if py: pat = re.compile(r'^\s*def (\w+)')
        else: pat = re.compile(r'^\s{2,4}function (\w+)')
        fn = []
        for i, l in enumerate(lines, 1):
            m = pat.match(l)
            if m and not m.group(1).startswith('_'): fn.append('%s:%d' % (m.group(1), i))
        more = ''
        if len(fn) > 45: more = ' … (+%d)' % (len(fn) - 45); fn = fn[:45]
        rows.append('- `%s/%s` (%d Zeilen, %.1f KB) – %s' % (d, f, len(lines), len(txt.encode('utf-8')) / 1024, purpose(lines, py)))
        if fn: rows.append('  - ' + ', '.join(fn) + more)
rows += ['', '## Sonstige', '- `index.html` (Skript-Ladereihenfolge!), `sw.js`/`manifest.webmanifest`/Icons (von tools/build.py erzeugt), `levels/` (vom Generator erzeugt, nie lesen)', '']
os.makedirs(os.path.dirname(OUT), exist_ok=True)
open(OUT, 'w', encoding='utf-8').write('\n'.join(rows))
print('wiki/SYMBOLS.md:', len(rows), 'Zeilen')
