#!/usr/bin/env python3
"""Baut ein Level-Paket (eine .js-Datei), das man im Spiel unter Optionen -> "Level-Paket laden" importiert.
Beispiel:  python3 tools/make_pack.py pack-biom2.js levels/level-015.js levels/level-016.js --map karte-teil.json
karte-teil.json (optional): {"nodes": {...}, "edges": [...], "labels": [...], "width": 1200, "height": 800}  (gleiches Format wie data/world-map.js)"""
import sys, json
args = sys.argv[1:]
if len(args) < 2: sys.exit(__doc__)
out, rest = args[0], args[1:]
mp = None
if '--map' in rest:
    i = rest.index('--map'); mp = rest[i + 1]; rest = rest[:i] + rest[i + 2:]
code = '// Monsterbound Level-Paket\n'
for f in rest: code += '\n// ---- %s ----\n' % f + open(f, encoding='utf-8').read() + '\n'
if mp: code += '\nMB.addToMap(%s);\n' % json.dumps(json.load(open(mp, encoding='utf-8')), ensure_ascii=False)
open(out, 'w', encoding='utf-8').write(code); print('Paket geschrieben:', out, len(code), 'Zeichen')
