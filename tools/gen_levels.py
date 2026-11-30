#!/usr/bin/env python3
"""Erzeugt levels/level-001..014.js aus Segment-Bausteinen. Ausgabe sind normale Level-Dateien (Daten, von Hand editierbar).
Aufruf: python3 tools/gen_levels.py   (im Projektordner). Boden-Oberkante = Zeile 11, Levelhöhe 14.
Regeln: Hauptweg ohne Fähigkeiten spielbar (Level 1-10); Geheimnisse nutzen Fähigkeiten (Doppelsprung/Gleiten/Rammstoß)."""
import random, os, json

G = 11
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'levels')


class Lv:
    def __init__(s, id, name, biome, music, seed, diff=0.3, kinds=('walker',), cover=''):
        s.id, s.name, s.biome, s.music, s.diff, s.kinds, s.cover = id, name, biome, music, diff, kinds, cover
        s.r = random.Random(seed)
        s.x = 0; s.last_cp = -99
        s.solids = []; s.oneways = []; s.movers = []; s.spikes = []; s.items = []; s.enemies = []; s.cracked = []; s.cps = []

    # ---- Hilfen ----
    def ground(s, x, n): s.solids.append([x, G, n, 3])
    def coins(s, x, y, n=1): s.items.append(['coin', x, y, n])

    def enemies_on(s, x, n, cnt):
        if n < 12: return
        slots = list(range(5, n - 5, 4)); s.r.shuffle(slots)
        for off in sorted(slots[:cnt]):
            k = s.r.choice(s.kinds)
            s.enemies.append([k, x + off, 8 if k == 'flyer' else 10] + ([{'range': 2}] if k == 'flyer' else []))

    def auto_en(s, n):
        d = s.diff; cnt = (1 if s.r.random() < 0.35 + 0.55 * d else 0) + (1 if n >= 14 and s.r.random() < d else 0)
        s.enemies_on(s.x, n, cnt)

    def maybe_cp(s, x):
        if x - s.last_cp > 55: s.cps.append([x + 1, 10]); s.last_cp = x

    # ---- Segmente (jeweils auf Boden beginnend und endend) ----
    def flat(s, n, en=None, coins=True, cp=True):
        x = s.x; s.ground(x, n)
        if cp: s.maybe_cp(x)
        if coins and n >= 7 and s.r.random() < 0.8: s.coins(x + s.r.randint(2, n - 5), s.r.choice([9, 10]), 3)
        if en is None: s.auto_en(n)
        elif en: s.enemies_on(x, n, en)
        s.x += n

    def gap(s, n=3):  # n <= 4
        s.coins(s.x, 8, n); s.x += n

    def stones(s, n=6):
        x = s.x; s.solids.append([x + (n - 2) // 2, 10, 2, 1]); s.coins(x + 1, 8, n - 2); s.x += n

    def mover_h(s, n=10):
        x = s.x; s.movers.append({'x': x + 1, 'y': 10, 'w': 3, 'dx': n - 4, 'dy': 0, 'period': round(3.8 + n * 0.1, 1)})
        s.coins(x + 1, 8, n - 2); s.x += n

    def mover_v(s, n=7):
        x = s.x; s.movers.append({'x': x + 2, 'y': 8, 'w': 3, 'dx': 0, 'dy': 3, 'period': 3.2}); s.coins(x + 2, 6, 3); s.x += n

    def hill(s, w=6, h=2, en=1):
        x = s.x; total = 4 * h + w - 2; s.ground(x, total)
        for i in range(h - 1): s.solids.append([x + 2 * i, 10 - i, 2, 1 + i])
        px = x + 2 * (h - 1); s.solids.append([px, 11 - h, w + 2, h])
        e = px + w + 2
        for k in range(h - 1): s.solids.append([e + 2 * k, 12 - h + k, 2, h - 1 - k])
        s.coins(px + 1, 10 - h, min(w, 5))
        if en and w >= 5: s.enemies.append([s.r.choice(s.kinds[:1]), px + w // 2 + 1, 10 - h])
        s.x += total

    def spikes_(s, k=2):
        x = s.x; n = 4 + k + 4; s.ground(x, n); s.maybe_cp(x)
        s.spikes.append([x + 4, 10, k]); s.coins(x + 3, 8, k + 2); s.x += n

    # ---- Geheimnisse ----
    def route_gem(s):      # Blockkette zum Edelstein (ohne Fähigkeit)
        x = s.x; s.ground(x, 18); s.maybe_cp(x)
        for dx, y in ((2, 9), (6, 7), (10, 5)): s.solids.append([x + dx, y, 3, 1])
        s.coins(x + 2, 8, 3); s.coins(x + 6, 6, 3); s.items.append(['gem', x + 12, 4]); s.coins(x + 10, 4, 2)
        s.enemies.append([s.kinds[0], x + 15, 10]); s.x += 18

    def ledge(s, item='gem'):  # hohe Kante (Doppelsprung)
        x = s.x; s.ground(x, 12); s.maybe_cp(x)
        s.solids.append([x + 4, 6, 3, 1]); s.items.append([item, x + 5, 5]); s.x += 12

    def glide_route(s, item='gem'):  # Treppe + 10 Felder Lücke in der Höhe (Gleiten)
        x = s.x; s.ground(x, 34); s.maybe_cp(x)
        for dx, y, w in ((1, 9, 2), (4, 7, 2), (7, 5, 3), (20, 5, 3)): s.solids.append([x + dx, y, w, 1])
        s.coins(x + 11, 4, 9); s.items.append([item, x + 22, 4]); s.x += 34

    def cache(s, item='gem'):  # niedriger Hügel mit Tunnel, Eingang brüchig (Rammstoß)
        x = s.x; s.ground(x, 14); s.maybe_cp(x)
        s.cracked.append([x + 3, 10, 1, 1]); s.solids.append([x + 3, 9, 7, 1]); s.solids.append([x + 9, 10, 1, 1])
        s.coins(x + 5, 10, 3); s.items.append([item, x + 7, 10]); s.x += 14

    # ---- Fähigkeits-Hauptwege (Geheimlevel 11-13) ----
    def cliff(s, h=5):     # Felswand: nur mit Doppelsprung
        x = s.x; s.ground(x, 14); s.maybe_cp(x); s.solids.append([x + 6, 11 - h, 3, h]); s.coins(x + 6, 10 - h, 3); s.x += 14

    def wide_pit(s, n=10):  # nur mit Gleiten
        s.coins(s.x + 1, 6, n - 2); s.x += n

    def door(s):            # brüchige Wand: nur mit Rammstoß
        x = s.x; s.ground(x, 10); s.maybe_cp(x); s.cracked.append([x + 5, 4, 1, 7]); s.coins(x + 7, 10, 3); s.x += 10

    def shrine(s, item):    # Belohnungsplatz mit Podest
        x = s.x; s.ground(x, 16); s.cps.append([x + 1, 10]); s.last_cp = x
        s.solids.append([x + 6, 10, 4, 1]); s.items.append([item, x + 7, 9]); s.coins(x + 11, 10, 3); s.x += 16

    def finish(s):
        x = s.x; s.ground(x, 12); s.x += 12
        s.goal = {'x': x + 8, 'y': 10}

    # ---- Ausgabe ----
    def js(s):
        def fmt(v): return json.dumps(v, ensure_ascii=False, separators=(', ', ': '))
        def lst(name, rows, per=1):
            if not rows: return ''
            lines = ['    ' + fmt(r) for r in rows]
            return '  %s: [\n%s\n  ],\n' % (name, ',\n'.join(lines))
        out = '// %s – %s%s\n// Erzeugt mit tools/gen_levels.py (Daten, von Hand editierbar). Maße in Tiles.\nMB.registerLevel({\n' % (s.id, s.name, ('. ' + s.cover) if s.cover else '')
        out += "  id: '%s', name: '%s', biome: '%s', music: '%s',\n  width: %d, height: 14,\n" % (s.id, s.name, s.biome, s.music, s.x + 4)
        out += "  start: { x: 2, y: 10 }, goal: { x: %d, y: %d },\n" % (s.goal['x'], s.goal['y'])
        out += '  checkpoints: %s,\n' % fmt(s.cps)
        out += lst('solids', s.solids) + lst('cracked', s.cracked) + lst('oneways', s.oneways) + lst('movers', s.movers) + lst('spikes', s.spikes)
        out += lst('items', s.items) + lst('enemies', s.enemies)
        return out.rstrip(',\n') + '\n});\n'


def start(L): L.flat(10, en=0, cp=False)


def body(L, length, pool, secrets):
    """pool: Liste (Name, Gewicht). secrets: Liste von Namen, die gleichmäßig verteilt werden."""
    names = [p[0] for p in pool]; weights = [p[1] for p in pool]
    marks = [(i + 1) / (len(secrets) + 1) * length for i in range(len(secrets))]
    secrets = list(secrets)
    L.flat(8)   # ruhiger Einstieg nach dem Startstück
    while L.x < length:
        if secrets and L.x >= marks[0]:
            marks.pop(0); name = secrets.pop(0)
            if name == 'route_gem': L.route_gem()
            elif name == 'ledge': L.ledge()
            elif name == 'glide_route': L.glide_route()
            elif name == 'cache': L.cache()
        else:
            k = L.r.choices(names, weights)[0]
            if k == 'gap': L.gap(L.r.choice([3, 4]))
            elif k == 'stones': L.stones(L.r.choice([5, 6, 7]))
            elif k == 'mover_h': L.mover_h(L.r.choice([9, 10, 12]))
            elif k == 'mover_v': L.mover_v(7)
            elif k == 'hill': L.hill(L.r.choice([5, 6, 8]), L.r.choice([2, 3]))
            elif k == 'spikes': L.spikes_(L.r.choice([2, 3]))
            elif k == 'flat': L.flat(L.r.randint(8, 14)); continue
        L.flat(L.r.randint(6, 10))


def make(id, name, biome, music, seed, length, diff, kinds, pool, secrets, shrine=None, cover=''):
    L = Lv(id, name, biome, music, seed, diff, kinds, cover); start(L)
    body(L, length, pool, secrets)
    if shrine: L.flat(8); L.shrine(shrine)
    L.flat(6); L.finish(); return L


EASY = [('flat', 3), ('gap', 3), ('hill', 3), ('spikes', 1), ('stones', 1)]
MID  = [('flat', 2), ('gap', 3), ('hill', 3), ('spikes', 2), ('stones', 2), ('mover_h', 2), ('mover_v', 1)]
HARD = [('gap', 3), ('hill', 3), ('spikes', 3), ('stones', 3), ('mover_h', 3), ('mover_v', 2)]

levels = [
    make('level-001', 'Wiesenpfad', 'grassland', 'meadow', 101, 150, 0.1, ('walker',), EASY, ['route_gem', 'ledge'], cover='Einstieg, ohne Fähigkeiten spielbar'),
    # Nord (Waldrand) -> Hoppel
    make('level-002', 'Blumenhang', 'grassland', 'meadow', 102, 190, 0.2, ('walker',), EASY, ['route_gem', 'ledge']),
    make('level-003', 'Birkenpfad', 'grassland_wood', 'wood', 103, 210, 0.3, ('walker', 'flyer'), MID, ['route_gem', 'cache']),
    make('level-004', 'Hoppels Hügel', 'grassland_wood', 'wood', 104, 230, 0.45, ('walker', 'flyer', 'hopper'), MID, ['route_gem', 'glide_route'], shrine='c_hoppel', cover='Ende der Nordroute: Begleiter Hoppel'),
    # Ost (Trockenland) -> Flatter
    make('level-005', 'Trockenwiese', 'grassland_dry', 'dry', 105, 200, 0.25, ('walker', 'hopper'), EASY + [('mover_h', 1)], ['route_gem', 'ledge']),
    make('level-006', 'Staubweg', 'grassland_dry', 'dry', 106, 220, 0.4, ('walker', 'hopper', 'flyer'), MID, ['route_gem', 'cache', 'ledge']),
    make('level-007', 'Flatters Klippe', 'grassland_dry', 'dry', 107, 240, 0.55, ('walker', 'hopper', 'flyer'), HARD, ['route_gem', 'glide_route'], shrine='c_flatter', cover='Ende der Ostroute: Begleiter Flatter'),
    # Süd (Moor) -> Brocki
    make('level-008', 'Schilfufer', 'grassland_marsh', 'marsh', 108, 200, 0.25, ('walker', 'flyer'), EASY + [('gap', 2)], ['route_gem', 'ledge']),
    make('level-009', 'Moorpfad', 'grassland_marsh', 'marsh', 109, 220, 0.4, ('walker', 'flyer', 'hopper'), MID, ['route_gem', 'cache', 'glide_route']),
    make('level-010', 'Brockis Grotte', 'grassland_marsh', 'marsh', 110, 240, 0.55, ('walker', 'flyer', 'hopper'), HARD, ['route_gem', 'ledge'], shrine='c_brocki', cover='Ende der Südroute: Begleiter Brocki'),
]


def gated(id, name, biome, music, seed, cover, build):
    L = Lv(id, name, biome, music, seed, 0.4, ('walker', 'hopper', 'flyer'), cover); start(L); build(L); L.flat(6); L.finish(); return L


def b11(L):  # Doppelsprung: Felswände auf dem Hauptweg
    for i in range(3): L.flat(8); L.cliff(5); L.flat(6); L.gap(3)
    L.flat(8); L.ledge('gem'); L.flat(8); L.cliff(5); L.flat(6); L.spikes_(3); L.flat(8)
    L.shrine('heartup')


def b12(L):  # Gleiten: 10 Felder breite Schluchten
    for i in range(3): L.flat(10); L.wide_pit(10); L.flat(8); L.hill(6, 2, 1)
    L.flat(8); L.spikes_(2); L.flat(10); L.wide_pit(10); L.flat(8); L.route_gem(); L.flat(8); L.wide_pit(10)
    L.flat(10); L.shrine('heartup')


def b13(L):  # Rammstoß: brüchige Wände auf dem Hauptweg
    for i in range(3): L.flat(10); L.door(); L.flat(6); L.hill(6, 2, 1)
    L.flat(8); L.route_gem(); L.flat(8); L.door(); L.flat(6); L.spikes_(3); L.flat(8); L.cache('gem'); L.flat(6); L.door()
    L.flat(8); L.shrine('heartup')


levels += [
    gated('level-011', 'Hochplateau', 'grassland_dry', 'dry', 111, 'Geheimweg: Felswände (Doppelsprung)', b11),
    gated('level-012', 'Windschlucht', 'grassland_wood', 'wood', 112, 'Geheimweg: breite Schluchten (Gleiten)', b12),
    gated('level-013', 'Felsenkammer', 'grassland_marsh', 'marsh', 113, 'Geheimweg: brüchige Wände (Rammstoß)', b13),
]
# Pilzhain: ruhiger Bonus mit vielen Münzen
P = Lv('level-014', 'Pilzhain', 'grassland_wood', 'wood', 114, 0.15, ('walker', 'flyer'), 'Geheimes Bonuslevel'); start(P)
body(P, 150, EASY + [('stones', 2)], ['route_gem', 'route_gem'])
for _ in range(1): pass
P.flat(8); P.shrine('heartup'); P.flat(6); P.finish(); levels.append(P)

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for L in levels:
        open(os.path.join(OUT, L.id + '.js'), 'w', encoding='utf-8').write(L.js())
    open(os.path.join(OUT, 'level-list.js'), 'w', encoding='utf-8').write(
        '// Liste aller Level-Dateien in levels/. Neues Level: Datei anlegen + hier eintragen (+ Knoten in data/world-map.js).\nMB.levelList = [%s];\n'
        % ', '.join("'%s'" % L.id for L in levels))
    for L in levels: print(L.id, L.name, 'Breite', L.x + 4, 'Items', len(L.items), 'Gegner', len(L.enemies))
