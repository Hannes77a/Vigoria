#!/usr/bin/env python3
"""Erzeugt levels/level-001..018.js aus Bausteinen (Version 2: mehr Abwechslung, grosse Spielfigur).
Aufruf im Projektordner:  python3 tools/gen_levels.py   danach:  node tools/validate_levels.js   (prueft Erreichbarkeit)

Masse in Tiles (1 Tile = 32 px). Spielfigur = 26 x 36 px  ->  braucht mind. 2 Tiles Durchgangshoehe.
Regeln, die der Generator einhaelt:
  * Unter Plattformen/Decken immer >= 2 Tiles Platz (nie 1 Tile: dort passt die Figur nicht durch). Hoehlen haben 4 Tiles.
  * Normale Spruenge: Hoehe <= 3 Tiles, Weite <= 4 Tiles. Doppelsprung ~6 Tiles, Gleiten ~10+ Tiles.
  * Hauptweg ohne Faehigkeiten spielbar (Level 1-10, 14); die Level 11-13 brauchen Doppelsprung/Gleiten/Rammstoss.
Die erzeugten Dateien sind normale Leveldaten (von Hand aenderbar - dann den Generator nicht erneut laufen lassen)."""
import random, os, json, sys

H = 24                      # Levelhoehe in Tiles (14 Zeilen Himmel/Luft ueber dem Boden, 10 Zeilen darunter fuer unterirdische Gaenge)
G0 = 14                     # Standard-Boden-Oberkante (Zeile)
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'levels')


class Lv:
    def __init__(s, id, name, biome, music, seed, diff=0.3, kinds=('walker',), cover=''):
        s.id, s.name, s.biome, s.music, s.diff, s.kinds, s.cover = id, name, biome, music, diff, list(kinds), cover
        s.r = random.Random(seed)
        s.x = 0; s.g = G0; s.last_cp = -99
        s.solids = []; s.oneways = []; s.movers = []; s.spikes = []; s.items = []; s.enemies = []
        s.cracked = []; s.cps = []; s.springs = []; s.secretWalls = []; s.hidden = []; s.dark = []
        # Mechaniken (siehe LEVEL_BAUKASTEN.md)
        s.climb = []; s.ice = []; s.belts = []; s.crumble = []; s.gates = []; s.plates = []; s.winds = []; s.vents = []; s.pipes = []; s.torches = []
        # Zusatz-Mechaniken (Version 3)
        s.waters = []; s.chimneys = []; s.firebars = []; s.stalactites = []; s.chases = []; s.blocks = []; s.fireflies = []
        s.goal = None

    # ------------------------------------------------------------- Hilfen
    def ground(s, n, x=None):
        x = s.x if x is None else x
        s.solids.append([x, s.g, n, H - s.g])

    def block(s, x, y, w):
        """Fester Block von Zeile y bis zum Boden (keine Taschen darunter)."""
        s.solids.append([x, y, w, H - y])

    def coins(s, x, y, n=1, dx=1, dy=0):
        s.items.append(['coin', x, y, n] + ([dx, dy] if (dx != 1 or dy) else []))

    def arc(s, x, n, y):
        for i in range(n):
            s.items.append(['coin', x + i, y - (1 if 0 < i < n - 1 else 0), 1])

    def enemy(s, kind, x, y=None, **o):
        if y is None: y = (s.g - 3) if kind in ('flyer', 'bat') else (s.g - 1)
        s.enemies.append([kind, x, y] + ([o] if o else []))

    def en_on(s, x, n, cnt, kinds=None):
        if n < 8 or cnt <= 0: return
        slots = list(range(3, n - 3, 3)); s.r.shuffle(slots)
        for off in sorted(slots[:cnt]):
            k = s.r.choice(kinds or s.kinds)
            if k in ('flyer', 'bat'): s.enemy(k, x + off, s.g - 3, range=2)
            else: s.enemy(k, x + off)

    def walker_kind(s):
        ks = [k for k in s.kinds if k not in ('flyer', 'bat')]
        return s.r.choice(ks) if ks else 'walker'

    def cp(s, x):
        s.cps.append([x, s.g - 1]); s.last_cp = x

    def maybe_cp(s, x, gap=50):
        if x - s.last_cp > gap: s.cp(x + 1)

    def rnd(s, a, b): return s.r.randint(a, b)

    # ------------------------------------------------------------- Grundbausteine
    def flat(s, n, en=None, coins=True, cp=True):
        x = s.x; s.ground(n)
        if cp and n >= 8: s.maybe_cp(x)
        if coins and n >= 7 and s.r.random() < 0.75:
            s.coins(x + s.rnd(2, n - 5), s.g - s.r.choice([1, 3]), 3)
        if en is None:
            ex = n / 9.0 * (0.5 + 0.9 * s.diff); en = int(ex) + (1 if s.r.random() < ex - int(ex) else 0)
        s.en_on(x, n, en)
        s.x += n

    def gap(s, n=3):
        s.arc(s.x, n, s.g - 2); s.x += n

    def stones(s, n=7):
        """Abgrund mit schwebenden Steinen (Hoehe wechselt um max. 1)."""
        x = s.x; cx = x + 1; y = s.g
        while cx + 2 <= x + n - 1:
            y = max(s.g - 2, min(s.g, y + s.r.choice([-1, 0, 1])))
            s.solids.append([cx, y, 2, 1]); s.coins(cx, y - 2, 2)
            cx += 2 + s.rnd(1, 2)
        s.x += n

    def pipes(s, k=3):
        for i in range(k):
            s.flat(s.rnd(3, 4), en=0, cp=False, coins=False)
            h = s.r.choice([2, 3]); x = s.x
            s.block(x, s.g - h, 2); s.coins(x, s.g - h - 2, 2)
            if s.diff > 0.4 and i == k - 1: s.enemy('walker', x - 2)
            s.x += 2
        s.flat(4, en=0, cp=False, coins=False)

    def stairs(s, up, steps, rise=1, tread=2):
        """Treppe aufwaerts (up=True) oder abwaerts. Aendert die Boden-Hoehe."""
        for i in range(steps):
            top = s.g - (i + 1) * rise if up else s.g + (i + 1) * rise
            s.block(s.x + i * tread, top, tread)
        s.g += (-1 if up else 1) * steps * rise
        s.x += steps * tread

    def hill(s, w=6, h=2):
        s.stairs(True, h, 1, 2)
        x = s.x; s.ground(w)
        s.coins(x + 1, s.g - 2, min(w - 2, 4))
        if s.diff > 0.2 and w >= 5: s.enemy(s.walker_kind(), x + w // 2)
        s.x += w
        s.stairs(False, h, 1, 2)

    def mountain(s, steps=3, rise=2, summit=9):
        """Steiler Berg (Stufen 2 hoch), Gipfel mit Gegnern, auf der anderen Seite wieder hinunter."""
        steps = min(steps, (s.g - 7) // rise)
        s.stairs(True, steps, rise, 3)
        x = s.x; s.ground(summit); s.maybe_cp(x - 3, 30)
        s.coins(x + 1, s.g - 2, 3); s.coins(x + summit - 4, s.g - 2, 3)
        if s.diff > 0.25: s.enemy(s.walker_kind(), x + summit // 2)
        s.x += summit
        s.stairs(False, steps, rise, 3)

    def spikes_(s, k=2):
        x = s.x; n = 4 + k + 4; s.ground(n); s.maybe_cp(x, 35)
        s.spikes.append([x + 4, s.g - 1, k]); s.arc(x + 3, k + 2, s.g - 2); s.x += n

    def spike_pit(s, k=3):
        """Stacheln zwischen zwei Bloecken: Blockhoehe ausnutzen."""
        x = s.x; n = 12; s.ground(n)
        s.block(x + 2, s.g - 2, 2)
        s.spikes.append([x + 5, s.g - 1, k]); s.block(x + 5 + k + 1, s.g - 2, 2)
        s.arc(x + 4, k + 2, s.g - 4)
        s.x += n

    def platform_run(s, n=18):
        """Boden mit schwebender Plattformreihe (4 ueber Boden, darunter 3 Tiles Platz) + Aufstiegs-Block."""
        x = s.x; s.ground(n); s.maybe_cp(x, 40)
        s.block(x + 1, s.g - 2, 2)
        px = x + 3
        while px + 3 < x + n - 2:
            w = s.rnd(3, 5); s.solids.append([px, s.g - 4, w, 1]); s.coins(px, s.g - 6, w)
            px += w + s.rnd(1, 3)
        s.en_on(x, n, 1 + (1 if s.diff > 0.4 else 0)); s.x += n

    def high_road(s, n=24):
        """Boden mit hoher Nebenroute (Muenzen + Herz)."""
        x = s.x; s.ground(n); s.maybe_cp(x, 40)
        s.block(x + 1, s.g - 2, 2); s.block(x + 5, s.g - 4, 2); s.block(x + 9, s.g - 6, 2)
        s.solids.append([x + 12, s.g - 8, n - 14, 1])
        s.coins(x + 12, s.g - 10, n - 14); s.items.append(['heart', x + n // 2 + 3, s.g - 10])
        s.en_on(x, n, 1 + (1 if s.diff > 0.4 else 0)); s.x += n

    def bridge(s, n=12, hole=True):
        """Holzbruecke (One-Way: thematisch passend) ueber einen Abgrund."""
        x = s.x
        if hole and n >= 10:
            a = n // 2 - 1; s.oneways.append([x, s.g, a]); s.oneways.append([x + a + 2, s.g, n - a - 2])
        else: s.oneways.append([x, s.g, n])
        s.coins(x + 1, s.g - 2, n - 2)
        if s.diff > 0.3: s.enemy('flyer', x + n // 2, s.g - 4, range=3)
        s.x += n

    def cave(s, n=22, bats=True, deep=False):
        """Hoehle: Decke mit 4 Tiles Platz, Boden mit kleinen Absaetzen. deep=True: tiefe Dunkelheit, Sicht nur im Licht von Figur und Fackeln."""
        x = s.x; ceil = s.g - 4
        s.solids.append([x, 0, n, ceil])
        s.ground(n); s.maybe_cp(x, 30); s.dark.append([x, s.g - 4, n, 4] + (['deep'] if deep else []))
        if deep:
            for tx in range(x + 3, x + n - 2, 9): s.torches.append([tx, s.g - 1])
        cx = x + 5
        while cx < x + n - 6:
            t = s.r.choice(['bump', 'coins', 'enemy', 'coins'])
            if t == 'bump': s.block(cx, s.g - 1, 2); s.coins(cx, s.g - 3, 2)
            elif t == 'coins': s.coins(cx, s.g - 1, 3)
            else:
                if bats and s.r.random() < 0.6: s.enemy('bat', cx, s.g - 3, range=3)
                else: s.enemy(s.r.choice(['walker', 'beetle', 'spiny'] if s.diff > 0.4 else ['walker']), cx)
            cx += s.rnd(4, 6)
        s.x += n

    def cave_pit(s, n=3):
        x = s.x; s.solids.append([x, 0, n, s.g - 4]); s.dark.append([x, s.g - 4, n, 4]); s.arc(x, n, s.g - 2); s.x += n

    def lift_h(s, n=12):
        x = s.x; dx = n - 3
        s.movers.append({'x': x, 'y': s.g, 'w': 3, 'dx': dx, 'dy': 0, 'period': round(2.0 + dx * 0.6, 1)})
        s.coins(x + 2, s.g - 3, n - 4)
        if s.diff > 0.35: s.enemy('flyer', x + n // 2, s.g - 5, range=2)
        s.x += n

    def lift_v(s, rise=5):
        """Aufzug in einem Schacht: danach liegt der Boden `rise` Tiles hoeher."""
        if s.g - rise < 8: return s.gap(3)
        x = s.x
        s.movers.append({'x': x + 0.5, 'y': s.g, 'w': 3, 'dx': 0, 'dy': -rise, 'period': 4.6})
        s.coins(x + 1, s.g - rise - 1, 3)
        s.x += 4; s.g -= rise

    def spring_leap(s, pit=3):
        """Mulde mit Feder, danach ein 3 Tiles hoher Felsblock: hineinspringen = hochfedern (Sprungtaste halten = weiter/hoeher)."""
        x = s.x; g = s.g
        s.solids.append([x, g + 1, 3, H - g - 1]); s.springs.append([x + 1, g + 1, 1])
        s.block(x + 3 + 3, g - 3, 4)
        s.arc(x + 3, 3, g - 4); s.coins(x + 6, g - 5, 4)
        s.x += 10

    def spring_cache(s, item=None):
        """Mulde mit Feder, hohe schwebende Plattform (Sprungtaste halten). Belohnung oben."""
        x = s.x; n = 16; g = s.g
        s.solids.append([x, g, 2, H - g]); s.solids.append([x + 2, g + 1, 3, H - g - 1]); s.solids.append([x + 5, g, n - 5, H - g])
        s.springs.append([x + 3, g + 1, 1]); s.maybe_cp(x, 40)
        s.solids.append([x + 8, g - 6, 5, 1])
        s.coins(x + 8, g - 8, 5)
        if item: s.items.append([item, x + 10, g - 7])
        s.en_on(x + 5, n - 5, 1); s.x += n

    # ------------------------------------------------------------- Parallele Wege (Himmel / Untergrund)
    def dip(s, x, w=3):
        """Mulde (1 Tile tiefer) mit Feder: Hineinfallen = Hochfedern."""
        s.solids.append([x, s.g + 1, w, H - s.g - 1]); s.springs.append([x + w // 2, s.g + 1, 1])

    def clouds(s, x0, n, y0, item_heart=True):
        """Wolkenpfad (One-Way) auf Hoehe ~y0, Luecken 2-3, Hoehenwechsel max. 1-2. Gibt Ende-x zurueck."""
        cx = x0; y = y0; end = x0; i = 0
        while cx + 3 <= x0 + n:
            w = s.rnd(3, 4); y = max(y0 - 2, min(y0 + 1, y + s.r.choice([-1, 0, 0, 1])))
            s.oneways.append([cx, y, w]); s.coins(cx, y - 2, w)
            if item_heart and i == 3: s.items.append(['heart', cx + 1, y - 3])
            if s.diff > 0.3 and s.r.random() < 0.35: s.enemy('flyer', cx + 1, y - 4, range=2)
            end = cx + w; cx = end + s.rnd(2, 3); i += 1
        return end

    def sky_road(s, n=34):
        """Parallelweg im Himmel: Feder in der Mulde -> Wolkenpfad hoch ueber dem Boden. Unten laeuft die normale Strecke."""
        x = s.x; g = s.g
        s.solids.append([x, g, 2, H - g]); s.dip(x + 2, 3); s.solids.append([x + 5, g, n - 5, H - g]); s.maybe_cp(x, 40)
        s.clouds(x + 8, n - 14, g - 6)
        if s.diff > 0.3: s.spikes.append([x + 20, g - 1, 2])
        s.en_on(x + 5, n - 5, 2); s.x += n

    def sky_over_pit(s, pit=14):
        """Abgrund: unten Steine, oben ein Wolkenpfad (Aufstieg ueber Felsstufen)."""
        x = s.x; g = s.g
        s.ground(8); s.maybe_cp(x, 40)
        s.block(x + 2, g - 2, 2); s.block(x + 5, g - 4, 2)
        s.x += 8
        px = s.x
        s.stones(pit)
        cx = px; y = g - 6; first = True; end = px
        while cx < px + pit + 1:
            w = 3; y = max(g - 7, min(g - 6, y + s.r.choice([-1, 0, 1])))
            s.oneways.append([cx, y, w]); s.coins(cx, y - 2, w)
            end = cx + w; cx = end + 2
        s.ground(7); s.x += 7
        s.items.append(['heart', px + pit // 2, g - 9])

    def underground(s, C=24, ladder=None):
        """Unterirdischer Parallelweg (wie im ersten Mario): oben laeuft der Boden weiter, unten ein Gang mit Muenzen und Gegnern.
        Einstieg: 3 Tiles breiter Schacht (ungefaehrlich), Ausstieg: Treppe hinauf durch eine Bruecke."""
        x = s.x; g = s.g; F = g + 7
        s.solids.append([x, g, 2, H - g])                      # Boden links vom Schacht
        s.solids.append([x + 2, F, 3 + C, H - F])              # Gangboden (inkl. Schachtboden)
        s.solids.append([x + 5, g, C, 3])                      # Gangdecke = Boden der oberen Strecke
        s.dark.append([x + 2, g, 3, 7]); s.dark.append([x + 5, g + 3, C, 4])
        xe = x + 5 + C
        if ladder:   # Ausstieg: Schacht mit Leiter/Ranke (hoch klettern) statt Treppe
            s.solids.append([xe + 1, g, 5, H - g]); s.climb.append([xe, g, 1, F - g, ladder]); s.dark.append([xe, g, 1, 3])
        else:
            s.solids.append([xe, g + 5, 2, H - g - 5]); s.solids.append([xe + 2, g + 3, 2, H - g - 3]); s.solids.append([xe + 4, g + 1, 2, H - g - 1])
            s.oneways.append([xe, g, 6]); s.dark.append([xe, g + 1, 6, 6])
        s.maybe_cp(x, 40)
        # Gang: Muenzen, Gegner, kleines Herz am Ende
        s.coins(x + 3, F - 1, 3); cx = x + 8
        while cx < xe - 6:
            t = s.r.choice(['coins', 'coins', 'enemy', 'enemy', 'bump'])
            if t == 'coins': s.coins(cx, F - 1, 4)
            elif t == 'bump': s.block(cx, F - 1, 2); s.coins(cx, F - 3, 2)
            else:
                k = s.r.choice(['bat', 'walker', 'beetle'] if s.diff > 0.3 else ['walker', 'bat'])
                if k == 'bat': s.enemy('bat', cx, F - 3, range=3)
                else: s.enemy(k, cx, F - 1)
            cx += s.rnd(4, 6)
        s.items.append(['heart', xe - 3, F - 1])
        # obere Strecke: Gegner/Muenzen auf der Decke
        s.coins(x + 8, g - 1, 4); s.coins(x + 8 + C // 2, g - 3, 3)
        for off in (7, 14):
            if off < C - 3: s.enemy(s.walker_kind(), x + 5 + off, g - 1)
        s.x = xe + 6

    def bounce_chain(s, k=3):
        """Springende Inseln ueber einem Abgrund (Federn): Sprungtaste halten, um weit zu kommen."""
        g = s.g
        for i in range(k):
            s.x += 4 if i == 0 else 5
            s.arc(s.x - (4 if i == 0 else 5), 4 if i == 0 else 5, g - 3)
            s.solids.append([s.x, g, 3, H - g]); s.springs.append([s.x, g, 3])
            s.coins(s.x, g - 8, 3)
            if s.diff > 0.4 and i == 1: s.enemy('flyer', s.x + 1, g - 5, range=2)
            s.x += 3
        s.arc(s.x, 4, g - 3); s.x += 4

    def rolling(s, k=5):
        """Huegelige Landschaft: Boden wechselt in Stufen von 1-2 Tiles auf und ab."""
        for i in range(k):
            w = s.rnd(4, 6); dg = s.r.choice([-2, -1, 1, 2])
            if not (11 <= s.g + dg <= 15): dg = -dg
            s.g += dg; s.ground(w)
            s.coins(s.x + 1, s.g - 2, min(3, w - 1))
            if s.r.random() < 0.5 + s.diff / 2: s.enemy(s.walker_kind(), s.x + w // 2)
            s.maybe_cp(s.x, 45); s.x += w
        while s.g != G0:
            st = min(2, abs(G0 - s.g)) * (1 if G0 > s.g else -1)
            s.g += st; s.ground(4); s.x += 4

    # ------------------------------------------------------------- Mechanik-Bausteine: Geschick
    def climb_cliff(s, h=6, style='vine', item=None):
        """Felswand mit Ranke/Leiter links daneben: nur Klettern bringt einen hinauf. Oben Plateau, rechts springt man wieder hinunter."""
        if s.g - h < 5: return s.gap(3)
        x = s.x; g = s.g; top = g - h
        s.ground(6); s.maybe_cp(x, 36)
        s.climb.append([x + 5, top, 1, h, style])
        s.solids.append([x + 6, top, 9, H - top])
        s.coins(x + 5, top + 1, h - 2, 0, 1); s.coins(x + 7, top - 1, 3); s.coins(x + 11, top - 1, 2)
        if item: s.items.append([item, x + 9, top - 1])
        if s.diff > 0.3: s.enemy(s.walker_kind(), x + 12, top - 1)
        s.x += 15

    def vine_net(s, w=9):
        """Abgrund mit Rankennetz: hineinspringen, Hoch halten, seitlich hangeln. Unten ist Abgrund."""
        x = s.x; g = s.g
        s.ground(5); s.maybe_cp(x, 36)
        nx = x + 5
        s.climb.append([nx, g, w, 3, 'vine'])
        s.solids.append([nx + w, g, 5, H - g])
        s.coins(nx + 1, g + 1, w - 2)
        if s.diff > 0.3: s.enemy('bat', nx + w // 2, g + 1, range=2)
        s.x = nx + w + 5

    def ice_run(s, n=20, gaps=True):
        """Eisbahn: kaum Halt, langes Rutschen. Mit Luecken: Anlauf und Absprung richtig dosieren."""
        x = s.x; g = s.g
        if gaps and n >= 18:
            a = n // 2 - 2
            s.ground(a); s.ice.append([x, g, a, 1])
            s.ground(n - a - 3, x + a + 3); s.ice.append([x + a + 3, g, n - a - 3, 1])
            s.arc(x + a, 3, g - 2)
        else:
            s.ground(n); s.ice.append([x, g, n, 1])
        s.maybe_cp(x, 36); s.coins(x + 2, g - 2, 3)
        if s.diff > 0.3: s.enemy('walker', x + 4)
        s.x += n

    def belt_run(s, n=14, d=-1):
        """Foerderband-Boden: schiebt die Figur (d=-1 nach links, 1 nach rechts)."""
        x = s.x; g = s.g
        s.ground(n); s.belts.append([x, g, n, d]); s.maybe_cp(x, 36); s.coins(x + 2, g - 2, n - 4)
        if s.diff > 0.4: s.enemy('beetle', x + n // 2)
        s.x += n

    def belt_pit(s, d=-1):
        """Abgrund mit zwei schwebenden Foerderbaendern."""
        x = s.x; g = s.g
        s.belts.append([x + 1, g, 5, d]); s.belts.append([x + 9, g, 5, -d if s.r.random() < 0.5 else d])
        s.coins(x + 1, g - 2, 5); s.coins(x + 9, g - 2, 5)
        s.x += 15

    def crumble_bridge(s, k=4):
        """Bruecke aus Broeckelbloecken: stuerzen kurz nach dem Betreten ein, kommen spaeter wieder. Unten Abgrund."""
        x = s.x; g = s.g
        for i in range(k):
            px = x + 2 + 5 * i; s.crumble.append([px, g, 3, 1]); s.coins(px, g - 2, 3)
        if s.diff > 0.35: s.enemy('flyer', x + 2 + 5 * (k // 2), g - 4, range=3)
        s.x += 5 * k + 2

    def crumble_stairs(s, item=None):
        """Aufsteigende Broeckelstufen zu einer hohen Kante (Geschick, Belohnung oben)."""
        if s.g < 10: return s.gap(3)
        x = s.x; g = s.g
        s.ground(4); s.maybe_cp(x, 40)
        for i in range(4): s.crumble.append([x + 5 + i * 4, g - 1 - i, 3, 1]); s.coins(x + 5 + i * 4, g - 3 - i, 3)
        s.solids.append([x + 21, g - 5, 6, H - g + 5]); s.coins(x + 22, g - 7, 3)
        if item: s.items.append([item, x + 24, g - 6])
        s.x += 27; s.g = g - 5

    def wind_cliff(s, h=8):
        """Felswand mit Aufwind-Saeule davor: hineinstellen, nach oben tragen lassen, oben auf die Kante steuern."""
        if s.g - h < 5: return s.gap(3)
        x = s.x; g = s.g; top = g - h
        s.ground(6); s.maybe_cp(x, 36)
        s.winds.append([x + 3, top - 2, 3, h + 2])
        s.solids.append([x + 6, top, 8, H - top])
        s.coins(x + 4, top - 1, h, 0, 1); s.coins(x + 7, top - 1, 4)
        s.x += 14

    def wind_pit(s, pit=8, rise=4):
        """Abgrund, in dessen Mitte ein Aufwind steigt: hineinfallen, hochtragen lassen, auf die hoehere Kante steuern."""
        if s.g - rise < 6: return s.gap(3)
        x = s.x; g = s.g
        s.ground(2); s.maybe_cp(x, 36)
        s.winds.append([x + 3, g - rise - 3, 4, rise + 7])
        s.solids.append([x + pit, g - rise, 6, H - g + rise]); s.coins(x + 4, g - rise - 2, rise + 3, 0, 1)
        s.coins(x + pit, g - rise - 2, 3)
        s.x += pit + 6; s.g = g - rise

    def vent_run(s, n=20, k=3):
        """Boden mit Flammenrohren: Feuer im Takt (Vorwarnung mit Funken). Timing statt Kraft."""
        x = s.x; g = s.g
        s.ground(n); s.maybe_cp(x, 36)
        for i in range(k):
            vx = x + 4 + i * ((n - 8) // max(1, k - 1) if k > 1 else 0)
            s.vents.append([vx, g, s.r.choice([2, 3]), 3.4, round(i * 1.1, 1)]); s.coins(vx - 1, g - 4, 3)
        s.x += n


    # ------------------------------------------------------------- Mechanik-Bausteine (Version 3): Geschick
    def wall_chimney(s, h=8):
        """Wandsprung-Kamin: unter der haengenden Wand in den Schacht gehen, zwischen den Moos-Felswaenden hochspringen (Sprungtaste an der Wand), oben aufs Plateau."""
        if s.g - h < 5: return s.gap(3)
        x = s.x; g = s.g; top = g - h
        s.ground(11); s.maybe_cp(x, 36)
        s.solids.append([x + 6, top, 2, h - 2])      # haengende linke Wand (unten 2 Tiles Durchgang)
        s.block(x + 11, top, 9)                      # rechte Wand = Plateau
        s.chimneys.append([x + 8, top, 3, h])        # Schacht (die Waende daneben werden Moos-Fels)
        s.coins(x + 9, top + 1, h - 2, 0, 1); s.coins(x + 13, top - 1, 4)
        if s.diff > 0.3: s.enemy(s.walker_kind(), x + 16, top - 1)
        s.x += 20

    def water_pool(s, n=14, depth=4, tunnel=False, item='gem'):
        """Wasserbecken: hineinfallen, schwimmen (Sprungtaste halten = aufwaerts), am Ufer aus dem Wasser huepfen. tunnel=True: Geheimgang in der Ausgangswand."""
        depth = max(3, min(depth, H - s.g - 3))
        x = s.x; g = s.g; px = x + 4; fl = g + depth
        s.ground(4); s.maybe_cp(x, 36)
        s.solids.append([px, fl, n, H - fl]); s.waters.append([px, g, n, depth])
        s.ground(5, x=px + n)
        s.coins(px + 2, fl - 2, n - 4); s.coins(px + 3, g - 3, n - 6)
        if tunnel:
            s.hidden.append([px + n, fl - 2, 6, 2]); s.coins(px + n - 4, fl - 1, 4)     # Muenzspur endet an der Wand
            s.coins(px + n + 1, fl - 1, 3)
            if item: s.items.append([item, px + n + 4, fl - 1])
            if s.r.random() < 0.6: s.fireflies.append([px + n - 1, fl - 3, 3])
        if s.diff > 0.45: s.enemy('bat', px + n // 2, g - 3, range=3)
        s.x = px + n + 5

    def dive_tunnel(s, n=22, depth=5):
        """Becken mit Trennwand, die weit ueber das Wasser ragt: nur unten fuehrt ein 2 Tiles hoher Tauchgang durch."""
        depth = max(4, min(depth, H - s.g - 3))
        x = s.x; g = s.g; px = x + 4; fl = g + depth; mid = px + n // 2 - 1
        s.ground(4); s.maybe_cp(x, 36)
        s.solids.append([px, fl, n, H - fl]); s.waters.append([px, g, n, depth])
        s.solids.append([mid, g - 6, 3, (fl - 2) - (g - 6)])
        s.ground(5, x=px + n)
        s.coins(px + 2, fl - 1, n - 4); s.coins(px + 2, g - 3, 5)
        s.x = px + n + 5

    def firebar_run(s, n=26, k=2):
        """Drehende Feuerbalken (wie Mario) ueber dem Weg: Timing beim Durchlaufen/Huepfen."""
        x = s.x; g = s.g
        s.ground(n); s.maybe_cp(x, 36)
        for i in range(k):
            bx = x + 7 + i * ((n - 14) // max(1, k - 1) if k > 1 else 0)
            s.solids.append([bx, g - 4, 1, 1])
            s.firebars.append([bx, g - 4, 3, s.r.choice([-1.5, 1.5, 1.7, -1.7]), round(i * 1.9, 1)])
            s.coins(bx - 2, g - 1, 5)
        s.x += n

    def orbit_ring(s, pit=14):
        """Abgrund mit zwei Plattformen, die auf einer Kreisbahn ueber den Abgrund kreisen: aufspringen, mitfahren, am anderen Ufer abspringen."""
        x = s.x; g = s.g; cx = x + 4 + pit // 2
        s.ground(4); s.maybe_cp(x, 36)
        s.movers.append({'x': cx, 'y': g - 2, 'w': 3, 'orbit': 5, 'period': 8, 'phase': 0})
        s.movers.append({'x': cx, 'y': g - 2, 'w': 3, 'orbit': 5, 'period': 8, 'phase': 4})
        s.ground(5, x=x + 4 + pit)
        s.coins(cx - 1, g - 5, 3)
        s.x += 4 + pit + 5

    def stalactite_run(s, n=24, k=5):
        """Felsdecke mit Stalaktiten: wackeln, wenn man darunter steht (Schatten am Boden), fallen dann. Nicht trödeln."""
        x = s.x; g = s.g
        s.ground(n); s.maybe_cp(x, 36)
        s.solids.append([x + 2, 0, n - 4, g - 6]); s.dark.append([x + 2, g - 6, n - 4, 6])
        gap = (n - 10) // max(1, k - 1)
        for i in range(k): s.stalactites.append([x + 5 + i * gap, g - 6]); s.coins(x + 5 + i * gap, g - 2, 2)
        s.solids.append([x + n // 2 + 1, g - 1, 2, 1])          # niedriges Hindernis: zum Springen gezwungen
        s.x += n

    def boulder_chase(s, n=44):
        """Fluchtabschnitt: nach dem Ausloeser rollt von links ein Felsbrocken heran (schneller als die Figur). Flacher Boden, Huerden zum Springen."""
        s.flat(16, en=0, cp=False, coins=False)            # Anlauf: flach, damit der Fels sauber rollt
        x = s.x; g = s.g
        s.ground(n); s.cp(x + 1)
        s.chases.append([x + 4, x - 10, x + n - 2, round(7.6 + 2.0 * s.diff, 1)])
        for hx in (x + 12, x + 22, x + 31): s.solids.append([hx, g - 1, 1, 1]); s.arc(hx - 2, 5, g - 2)
        s.x += n

    # ------------------------------------------------------------- Mechanik-Bausteine: Entdecken
    def plate_hut(s, id='red'):
        """Tarnerde-Huette mit Druckplatte darin: oeffnet irgendwo im Level ein Tor."""
        x = s.x; w = 5; n = w + 8; s.ground(n); s.maybe_cp(x, 40)
        bx = x + 4
        s.solids.append([bx, s.g - 3, w, 1]); s.hidden.append([bx, s.g - 2, w, 2])
        s.plates.append([bx + w // 2, s.g - 1, id]); s.coins(bx + 1, s.g - 1, 1); s.coins(bx - 2, s.g - 1, 1)
        s.x += n

    def key_hut(s, id='red'):
        """Tarnerde-Huette mit Schluessel darin."""
        s.hut(5, 'key_' + id)

    def gate_vault(s, id='red', item='gem'):
        """Kleines Haus auf dem Weg (3 Tiles hoch, ueberspringbar) mit verschlossenem Tor: Schatz dahinter ist durch die Gitter sichtbar."""
        x = s.x; g = s.g; n = 18
        s.ground(n); s.maybe_cp(x, 40)
        bx = x + 5
        s.solids.append([bx, g - 3, 9, 1]); s.gates.append([bx, g - 2, 1, 2, id]); s.solids.append([bx + 8, g - 2, 1, 2])
        s.dark.append([bx + 1, g - 2, 7, 2])
        s.coins(bx + 2, g - 1, 5)
        if item: s.items.append([item, bx + 4, g - 2])
        s.x += n

    def lock_gate(s, id='blue', style='vine'):
        """Schlosstor auf dem Hauptweg: der Schluessel liegt sichtbar auf einer Kante ueber dem Weg (Ranke hinauf), das Tor kommt danach."""
        if s.g - 6 < 5: return s.gap(3)
        x = s.x; g = s.g
        s.ground(22); s.maybe_cp(x, 40)
        s.climb.append([x + 2, g - 6, 1, 6, style]); s.solids.append([x + 3, g - 6, 7, 1])
        s.items.append(['key_' + id, x + 8, g - 7]); s.coins(x + 4, g - 8, 3); s.coins(x + 2, g - 5, 4, 0, 1)
        s.solids.append([x + 15, 0, 2, g - 2]); s.gates.append([x + 15, g - 2, 2, 2, id]); s.coins(x + 19, g - 1, 2)
        if s.diff > 0.4: s.enemy('walker', x + 12)
        s.x += 22

    def pipe_sky(s):
        """Warp-Roehre am Boden, Gegenstueck auf einer unerreichbaren Wolkeninsel: auf die Roehre stellen und nach unten druecken."""
        if s.g - 13 < 1: return s.gap(3)
        x = s.x; g = s.g; n = 18
        s.ground(n); s.maybe_cp(x, 40)
        s.block(x + 3, g - 2, 2)
        s.solids.append([x + 7, g - 11, 9, 1])
        s.solids.append([x + 10, g - 13, 2, 2])
        s.pipes.append([x + 3, g - 2, x + 10, g - 13])
        s.coins(x + 7, g - 13, 2); s.coins(x + 13, g - 13, 3); s.items.append(['heart', x + 15, g - 13])
        s.x += n

    def pipe_vault(s, item='gem'):
        """Warp-Roehre am Boden, Gegenstueck in einer verschlossenen Kammer unter dem Weg."""
        if s.g != G0: return s.gap(3)
        x = s.x; g = s.g; n = 20; F = g + 8
        s.solids.append([x, g, n, 3]); s.solids.append([x, g + 3, 2, H - g - 3]); s.solids.append([x + n - 2, g + 3, 2, H - g - 3]); s.solids.append([x, F, n, H - F])
        s.dark.append([x + 2, g + 3, n - 4, 5]); s.maybe_cp(x, 40)
        s.solids.append([x + 3, g - 2, 2, 2])
        s.solids.append([x + 14, F - 2, 2, 2]); s.pipes.append([x + 3, g - 2, x + 14, F - 2])
        s.coins(x + 3, F - 1, 6); s.items.append([item, x + 8, F - 1])
        s.x += n


    # ------------------------------------------------------------- Mechanik-Bausteine (Version 3): Entdecken (Details nur in wiki/SPOILER-geheimnisse.md)
    def hidden_blocks(s, item='gem', k=1):
        """Muenzreihe mit Luecke: dort versteckt sich ein unsichtbarer Block (von unten dagegenspringen)."""
        x = s.x; g = s.g; n = 16; br = g - 3; bx = x + 7
        s.ground(n); s.maybe_cp(x, 40)
        cols = set(range(bx, bx + k))
        for c in range(x + 4, x + 12 + k):
            if c not in cols: s.coins(c, br, 1)
        s.blocks.append([bx, br, item])
        if k > 1: s.blocks.append([bx + 1, br, 'heart' if item != 'heart' else 'coin'])
        if s.r.random() < 0.4: s.fireflies.append([bx, br - 2, 3])
        s.x += n

    def timer_vault(s, id='green', item='gem', secs=7):
        """Sichtbare Druckplatte oeffnet ein Tor nur fuer secs Sekunden (Rennen). Im Schatzraum liegt eine zweite Platte, die es wieder oeffnet (kein Einsperren)."""
        x = s.x; g = s.g; n = 34; bx = x + 16
        s.ground(n); s.maybe_cp(x, 40)
        s.plates.append([x + 4, g - 1, id, secs])
        s.solids.append([x + 10, g - 1, 2, 1]); s.arc(x + 8, 6, g - 2)
        s.solids.append([bx, g - 3, 9, 1]); s.gates.append([bx, g - 2, 1, 2, id]); s.solids.append([bx + 8, g - 2, 1, 2]); s.dark.append([bx + 1, g - 2, 7, 2])
        s.plates.append([bx + 6, g - 1, id, secs]); s.coins(bx + 2, g - 1, 3)
        if item: s.items.append([item, bx + 4, g - 2])
        s.x += n

    # ------------------------------------------------------------- Geheimnisse (tauchen nur im Spiel auf)
    def hut(s, w=5, item=None):
        """Erdblock, in den man hineinlaufen kann (Tarnerde)."""
        x = s.x; n = w + 8; s.ground(n); s.maybe_cp(x, 40)
        bx = x + 4
        s.solids.append([bx, s.g - 3, w, 1]); s.hidden.append([bx, s.g - 2, w, 2])
        s.coins(bx + 1, s.g - 1, max(1, w - 2))
        if item: s.items.append([item, bx + w // 2, s.g - 1])
        s.coins(bx - 2, s.g - 1, 1)
        if s.r.random() < 0.35: s.fireflies.append([bx + w // 2, s.g - 5, 3])
        s.en_on(x, n, 1)
        s.x += n

    def secret_pit(s, item=None, n=4):
        """Flacher Abgrund mit Boden; in der rechten Wand liegt ein getarnter Tunnel."""
        if s.g != G0: return s.gap(3)
        x = s.x; fl = s.g + 3
        s.solids.append([x, fl, n + 9, 1])
        s.coins(x + 1, s.g - 2, n - 1)
        s.hidden.append([x + n, fl - 2, 9, 2])
        s.coins(x + n + 1, fl - 1, 5)
        if s.r.random() < 0.5: s.fireflies.append([x + n - 1, fl - 3, 3])
        if item: s.items.append([item, x + n + 7, fl - 1])
        s.x += n

    def dash_vault(s, item='gem'):
        """Gewoelbe hinter Rammstoss-Wand (sieht wie Erde aus, feine Risse)."""
        x = s.x; n = 16; s.ground(n); s.maybe_cp(x, 40)
        bx = x + 4
        s.solids.append([bx, s.g - 3, 8, 1])
        s.secretWalls.append([bx, s.g - 2, 1, 2])
        s.hidden.append([bx + 1, s.g - 2, 6, 2])
        s.solids.append([bx + 7, s.g - 2, 1, 2])
        s.coins(bx + 2, s.g - 1, 3)
        if item: s.items.append([item, bx + 5, s.g - 1])
        s.en_on(x + 13, 3, 0); s.x += n

    def gem_tower(s, item='gem'):
        """Treppe aus Bloecken zu einem Edelstein (ohne Faehigkeit)."""
        x = s.x; n = 18; s.ground(n); s.maybe_cp(x, 40)
        s.block(x + 1, s.g - 2, 2); s.block(x + 5, s.g - 4, 2); s.block(x + 9, s.g - 6, 3)
        s.coins(x + 1, s.g - 4, 2); s.coins(x + 5, s.g - 6, 2); s.items.append([item, x + 10, s.g - 7]); s.coins(x + 9, s.g - 9, 3)
        s.enemy(s.walker_kind(), x + 15)
        s.x += n

    def ledge(s, item='gem'):
        """Hohe Kante (Doppelsprung)."""
        x = s.x; n = 12; s.ground(n); s.maybe_cp(x, 40)
        s.solids.append([x + 4, s.g - 5, 3, 1]); s.items.append([item, x + 5, s.g - 6]); s.coins(x + 3, s.g - 3, 1); s.x += n

    def glide_route(s, item='gem'):
        x = s.x; n = 34; s.ground(n); s.maybe_cp(x, 40)
        s.block(x + 1, s.g - 2, 2); s.block(x + 4, s.g - 4, 2); s.block(x + 7, s.g - 6, 3)
        s.solids.append([x + 21, s.g - 6, 3, 1])
        s.coins(x + 11, s.g - 8, 9); s.items.append([item, x + 22, s.g - 7]); s.x += n

    # ------------------------------------------------------------- Faehigkeits-Hauptwege
    def cliff(s, h=5):
        x = s.x; s.ground(14); s.maybe_cp(x, 40); s.block(x + 6, s.g - h, 3); s.coins(x + 6, s.g - h - 2, 3); s.x += 14

    def wide_pit(s, n=10):
        for i in range(n - 2): s.items.append(['coin', s.x + 1 + i, s.g - 4 + (3 * i) // (n - 3), 1])   # Gleitbahn: sinkt langsam
        s.x += n

    def door(s):
        x = s.x; s.ground(10); s.maybe_cp(x, 40); s.cracked.append([x + 5, s.g - 7, 1, 7]); s.coins(x + 7, s.g - 1, 3); s.x += 10

    def shrine(s, item):
        x = s.x; s.ground(16); s.cp(x + 1)
        s.block(x + 6, s.g - 1, 4); s.items.append([item, x + 7, s.g - 2]); s.coins(x + 11, s.g - 1, 3); s.x += 16

    def finish(s, pyramid=False):
        if pyramid:
            s.flat(4, en=0, cp=False, coins=False)
            s.stairs(True, 5, 1, 2)
            x = s.x; s.ground(8); s.goal = {'x': x + 4, 'y': s.g - 1}; s.x += 8
        else:
            x = s.x; s.ground(12); s.goal = {'x': x + 8, 'y': s.g - 1}; s.x += 12

    def sanitize(s):
        """Entfernt/verschiebt Gegner, die in Fels stehen oder in der Luft schweben wuerden."""
        W = s.x + 4
        grid = [[0] * W for _ in range(H)]
        def fill(r, v=1):
            for y in range(r[1], min(H, r[1] + r[3])):
                for x in range(max(0, r[0]), min(W, r[0] + r[2])): grid[y][x] = v
        for r in s.solids + s.cracked + s.secretWalls + s.ice + s.crumble + s.gates: fill(r)
        for r in s.belts: fill([r[0], r[1], r[2], 1])
        for r in s.springs: fill([r[0], r[1], r[2], 1])
        for r in s.oneways: fill([r[0], r[1], r[2], 1], 2)
        def solid(x, y): return 0 <= x < W and 0 <= y < H and grid[y][x] in (1, 2)
        keep = []
        for e in s.enemies:
            k, x, y = e[0], e[1], e[2]
            if k in ('flyer', 'bat'):
                n = 0
                while (solid(x, y) or solid(x, y - 1)) and n < 6: y -= 1; n += 1
                if n >= 6: continue
                e[2] = y
            else:
                if solid(x, y) or not solid(x, y + 1) or solid(x, y - 1): continue
            keep.append(e)
        s.enemies = keep

    # ------------------------------------------------------------- Ausgabe
    def js(s):
        def fmt(v): return json.dumps(v, ensure_ascii=False, separators=(', ', ': '))
        def lst(name, rows):
            if not rows: return ''
            return '  %s: [\n%s\n  ],\n' % (name, ',\n'.join('    ' + fmt(r) for r in rows))
        out = '// %s – %s%s\n// Erzeugt mit tools/gen_levels.py (Daten, von Hand editierbar). Maße in Tiles.\nVG.registerLevel({\n' % (s.id, s.name, ('. ' + s.cover) if s.cover else '')
        out += "  id: '%s', name: '%s', biome: '%s', music: '%s',\n  width: %d, height: %d,\n" % (s.id, s.name, s.biome, s.music, s.x + 4, H)
        out += "  start: { x: 2, y: %d }, goal: { x: %d, y: %d },\n" % (G0 - 1, s.goal['x'], s.goal['y'])
        out += '  checkpoints: %s,\n' % fmt(s.cps)
        for k in ('solids', 'cracked', 'secretWalls', 'springs', 'ice', 'belts', 'crumble', 'gates', 'plates', 'oneways', 'hidden', 'climb', 'winds', 'vents', 'pipes', 'torches', 'waters', 'chimneys', 'firebars', 'stalactites', 'chases', 'blocks', 'fireflies', 'dark', 'movers', 'spikes', 'items', 'enemies'):
            out += lst(k, getattr(s, k))
        return out.rstrip(',\n') + '\n});\n'


# ===================================================================== Level-Aufbau
def start(L): L.flat(10, en=0, cp=False, coins=True)


def back_to_ground(L):
    """Nach Aufzug o. ae.: Boden in Stufen wieder auf Standardhoehe bringen."""
    while L.g < G0:
        L.stairs(False, 1, 2 if G0 - L.g >= 2 else 1, 3); L.flat(3, en=0, cp=False, coins=False)


class Plan:
    """Zieht Bausteine nach Gewicht (nie derselbe zweimal hintereinander) und baut Geheimnisse gleichmaessig ein."""
    def __init__(s, L, pool): s.L = L; s.pool = pool; s.prev = None

    def pick(s):
        names = [p[0] for p in s.pool if p[0] != s.prev]; ws = [p[1] for p in s.pool if p[0] != s.prev]
        return s.L.r.choices(names, ws)[0]

    def run(s, length, secrets):
        """Baut Fuellbloecke; Geheimnisse/Mechaniken (secrets) gleichmaessig verteilt. Es werden IMMER alle eingebaut (Level wird dafuer ggf. laenger)."""
        L = s.L; secrets = list(secrets)
        marks = [(i + 1) / (len(secrets) + 1) * length * 0.8 for i in range(len(secrets))]
        L.flat(8, cp=False)
        while L.x < length or secrets:
            if secrets and (L.x >= marks[0] or L.x >= length):
                marks.pop(0); secrets.pop(0)(L); L.flat(L.rnd(6, 9)); back_to_ground(L); s.prev = None; continue
            k = s.pick(); s.prev = k; s.apply(k)
            L.flat(L.rnd(8, 12))
            back_to_ground(L)

    def apply(s, k):
        L = s.L; r = L.r
        if k == 'flat': L.flat(r.randint(9, 15))
        elif k == 'gap': L.gap(r.choice([3, 4]))
        elif k == 'stones': L.stones(r.choice([7, 8, 9]))
        elif k == 'pipes': L.pipes(r.choice([2, 3]))
        elif k == 'hill': L.hill(r.choice([5, 6, 8]), r.choice([2, 3]))
        elif k == 'mountain': L.mountain(r.choice([2, 3]), 2, r.choice([8, 10]))
        elif k == 'spikes': L.spikes_(r.choice([2, 3]))
        elif k == 'spike_pit': L.spike_pit(r.choice([2, 3]))
        elif k == 'platform_run': L.platform_run(r.choice([16, 20]))
        elif k == 'high_road': L.high_road(r.choice([22, 26]))
        elif k == 'bridge': L.bridge(r.choice([10, 12, 14]), True)
        elif k == 'cave': L.cave(r.choice([18, 22, 26]))
        elif k == 'lift_h': L.lift_h(r.choice([10, 12]))
        elif k == 'lift_v': L.lift_v(5)
        elif k == 'spring_leap': L.spring_leap(r.choice([6, 7]))
        elif k == 'gauntlet': L.flat(r.randint(14, 18), en=3)
        elif k == 'rolling': L.rolling(r.choice([4, 5, 6]))
        elif k == 'bounce': L.bounce_chain(r.choice([2, 3]))
        else: raise Exception(k)


def mix(a, b):
    out = []
    for i in range(max(len(a), len(b))):
        if i < len(a): out.append(a[i])
        if i < len(b): out.append(b[i])
    return out


# ===================================================================== MECHANIK-KATALOG (Baukasten)
# Hier stehen ALLE Mechaniken, die ein Level bestimmen koennen (Beschreibung: LEVEL_BAUKASTEN.md).
# kind: 'skill' = Geschick (Hauptweg), 'disc' = Entdecken (Nebenwege/Geheimnisse). biomes: wo es thematisch passt. mindiff: ab welcher Schwierigkeit sinnvoll.
# Ein neues Level waehlt daraus 1-3 Geschick- und 1-2 Entdecken-Mechaniken (nie alle). Vorschlag: python3 tools/gen_levels.py --vorschlag <biom> <schwierigkeit>
ALL = ('grassland', 'grassland_wood', 'grassland_dry', 'grassland_marsh', 'sky', 'cave', 'ruins', 'night')
LADDER = ('grassland_dry', 'grassland_marsh', 'cave', 'ruins')
def rune_holders(L):
    """3 Runensteine in 3 verschiedenen Verstecken (Hinweis: siehe SPOILER-Wiki)."""
    opts = [lambda L: L.hut(5, 'rune'), lambda L: L.secret_pit('rune'), lambda L: L.spring_cache('rune'), lambda L: L.gem_tower('rune')]
    return L.r.sample(opts, 3)
def cstyle(L): return 'ladder' if L.biome in LADDER else 'vine'
COLORS = ['red', 'blue', 'green']
USAGE = {}   # Level-ID -> Liste der verwendeten Mechaniken (fuer die Matrix im Katalog)

VARIETY = {
    # --- Geschick ---
    'climb_cliff':    dict(kind='skill', biomes=ALL, mindiff=0.0, label='Klettern: Felswand mit Ranke/Leiter', fn=lambda L: L.climb_cliff(L.r.choice([5, 6, 7]), cstyle(L))),
    'vine_net':       dict(kind='skill', biomes=('grassland', 'grassland_wood', 'grassland_marsh', 'night', 'sky'), mindiff=0.2, label='Klettern: Rankennetz ueber Abgrund', fn=lambda L: L.vine_net(L.r.choice([8, 9, 10]))),
    'ice_run':        dict(kind='skill', biomes=('sky', 'cave', 'night', 'ruins'), mindiff=0.3, label='Rutschen: Eisbahn (mit Luecken)', fn=lambda L: L.ice_run(L.r.choice([20, 24]))),
    'belt_run':       dict(kind='skill', biomes=('grassland_dry', 'grassland_marsh', 'cave', 'ruins', 'night'), mindiff=0.2, label='Foerderband: Boden schiebt', fn=lambda L: L.belt_run(L.r.choice([14, 18]), L.r.choice([-1, 1]))),
    'belt_pit':       dict(kind='skill', biomes=('grassland_dry', 'grassland_marsh', 'cave', 'ruins', 'night'), mindiff=0.35, label='Foerderband: schwebende Baender ueber Abgrund', fn=lambda L: L.belt_pit(L.r.choice([-1, 1]))),
    'crumble_bridge': dict(kind='skill', biomes=ALL, mindiff=0.15, label='Broeckelblock-Bruecke ueber Abgrund', fn=lambda L: L.crumble_bridge(L.r.choice([3, 4, 5]))),
    'crumble_stairs': dict(kind='skill', biomes=ALL, mindiff=0.3, label='Broeckelstufen aufwaerts zu hoher Kante', fn=lambda L: L.crumble_stairs('heart')),
    'wind_cliff':     dict(kind='skill', biomes=ALL, mindiff=0.1, label='Aufwind: Saeule an Felswand', fn=lambda L: L.wind_cliff(L.r.choice([7, 8, 9]))),
    'wind_pit':       dict(kind='skill', biomes=ALL, mindiff=0.2, label='Aufwind: im Abgrund zur hoeheren Kante', fn=lambda L: L.wind_pit(8, L.r.choice([3, 4]))),
    'vent_run':       dict(kind='skill', biomes=('grassland_dry', 'grassland_marsh', 'cave', 'ruins', 'night'), mindiff=0.3, label='Timing: Flammenrohre im Takt', fn=lambda L: L.vent_run(L.r.choice([20, 24]), 3)),
    'wall_chimney':   dict(kind='skill', biomes=('grassland', 'grassland_wood', 'grassland_dry', 'grassland_marsh', 'cave', 'ruins', 'night'), mindiff=0.25, label='Wandsprung: Kamin zwischen Moos-Felswaenden', fn=lambda L: L.wall_chimney(L.r.choice([7, 8, 9]))),
    'water_pool':     dict(kind='skill', biomes=('grassland', 'grassland_wood', 'grassland_marsh', 'cave', 'ruins', 'night'), mindiff=0.0, label='Schwimmen: Wasserbecken', fn=lambda L: L.water_pool(L.r.choice([12, 14, 16]), L.r.choice([3, 4]))),
    'dive_tunnel':    dict(kind='skill', biomes=('grassland_wood', 'grassland_marsh', 'cave', 'ruins', 'night'), mindiff=0.4, label='Tauchen: Trennwand mit Tauchgang', fn=lambda L: L.dive_tunnel(L.r.choice([20, 22]), 5)),
    'firebar_run':    dict(kind='skill', biomes=('grassland_dry', 'grassland_marsh', 'cave', 'ruins', 'night'), mindiff=0.4, label='Timing: drehende Feuerbalken', fn=lambda L: L.firebar_run(L.r.choice([24, 28]), 2)),
    'orbit_ring':     dict(kind='skill', biomes=ALL, mindiff=0.3, label='Kreisende Plattformen ueber Abgrund', fn=lambda L: L.orbit_ring(L.r.choice([13, 14]))),
    'stalactite_run': dict(kind='skill', biomes=('grassland_dry', 'grassland_wood', 'cave', 'ruins', 'night'), mindiff=0.3, label='Fallende Stalaktiten (Schatten warnt)', fn=lambda L: L.stalactite_run(L.r.choice([22, 26]), 5)),
    'boulder_chase':  dict(kind='skill', biomes=('grassland', 'grassland_wood', 'grassland_dry', 'cave', 'ruins'), mindiff=0.2, label='Flucht: Felsbrocken rollt von links', fn=lambda L: L.boulder_chase(L.r.choice([40, 44]))),
    # --- Entdecken (steps: eine Funktion oder zwei = Ausloeser zuerst, Ziel spaeter im Level) ---
    'plate_vault':    dict(kind='disc', biomes=ALL, mindiff=0.0, label='Druckplatte in Tarnerde oeffnet Schatzhaus mit Tor', steps=lambda c, L: [lambda L: L.plate_hut(c), lambda L: L.gate_vault(c, 'gem')]),
    'key_vault':      dict(kind='disc', biomes=ALL, mindiff=0.0, label='Schluessel in Tarnerde oeffnet Schatzhaus mit Tor', steps=lambda c, L: [lambda L: L.key_hut(c), lambda L: L.gate_vault(c, 'heart')]),
    'lock_gate':      dict(kind='disc', biomes=ALL, mindiff=0.3, label='Schlosstor auf dem Weg, Schluessel sichtbar auf Kante (Ranke)', steps=lambda c, L: [lambda L: L.lock_gate(c, cstyle(L))]),
    'pipe_sky':       dict(kind='disc', biomes=('grassland', 'grassland_wood', 'grassland_dry', 'grassland_marsh', 'ruins', 'night'), mindiff=0.0, label='Warp-Roehre zu Wolkeninsel', steps=lambda c, L: [lambda L: L.pipe_sky()]),
    'pipe_vault':     dict(kind='disc', biomes=('grassland', 'grassland_wood', 'grassland_dry', 'grassland_marsh', 'ruins', 'night'), mindiff=0.0, label='Warp-Roehre zu Kammer unter dem Weg', steps=lambda c, L: [lambda L: L.pipe_vault('gem')]),
    'block_secret':   dict(kind='disc', biomes=ALL, mindiff=0.0, label='[Geheimnis, siehe wiki/SPOILER-geheimnisse.md]', steps=lambda c, L: [lambda L: L.hidden_blocks(L.r.choice(['gem', 'heart']), L.r.choice([1, 2]))]),
    'timer_vault':    dict(kind='disc', biomes=ALL, mindiff=0.2, label='[Geheimnis, siehe wiki/SPOILER-geheimnisse.md]', steps=lambda c, L: [lambda L: L.timer_vault(c)]),
    'rune_gate':      dict(kind='disc', biomes=ALL, mindiff=0.35, label='[Geheimnis, siehe wiki/SPOILER-geheimnisse.md]', steps=lambda c, L: (rune_holders(L), [lambda L: L.gate_vault('rune', 'gem')])),
    'dark_cave':      dict(kind='disc', biomes=('grassland_wood', 'grassland_marsh', 'cave', 'night', 'ruins'), mindiff=0.2, label='Tiefe Dunkelheit mit Fackeln (nur Lichtkreis sichtbar)', steps=lambda c, L: [lambda L: (L.cave(24, True, deep=True), L.cave_pit(3), L.cave(14, True, deep=True))]),
}


def assemble(L, features, secrets, skill, disc):
    """Baut aus Katalog-Namen die Feature-/Geheimnis-Listen. Schluessel/Platten kommen vorn, ihre Tore hinten im Level."""
    feats = list(features) + [VARIETY[n]['fn'] for n in skill]
    first, mid, last = [], [], []
    for i, n in enumerate(disc):
        v = VARIETY[n]; assert v['kind'] == 'disc', n
        st = v['steps'](COLORS[i % 3], L)
        if isinstance(st, tuple): first += st[0]; last += st[1]
        elif len(st) == 2: first.append(st[0]); last.append(st[1])
        else: mid += st
    USAGE[L.id] = list(skill) + list(disc)
    return feats, first + list(secrets) + mid + last


def make(id, name, biome, music, seed, length, diff, kinds, pool, secrets, features=(), shrine=None, cover='', pyramid=False, skill=(), disc=()):
    L = Lv(id, name, biome, music, seed, diff, kinds, cover); start(L)
    feats, secs = assemble(L, features, secrets, skill, disc)
    Plan(L, pool).run(int(length * 0.7), mix(feats, secs))   # Mechaniken/Geheimnisse machen den Rest der Laenge aus
    if shrine: L.flat(8); L.shrine(shrine)
    L.flat(6); L.finish(pyramid); return L


def apply_variety(L, names):
    """Fuer handgebaute Level: Katalog-Mechaniken direkt an der aktuellen Stelle einsetzen (Paare: Ausloeser jetzt, Tor spaeter via late-Liste)."""
    late = []
    for i, n in enumerate(names):
        v = VARIETY[n]
        if v['kind'] == 'skill': v['fn'](L); L.flat(8); back_to_ground(L)
        else:
            st = v['steps'](COLORS[i % 3], L)
            if isinstance(st, tuple):
                for f in st[0]: f(L); L.flat(8); back_to_ground(L)
                late += st[1]
            else:
                st[0](L); L.flat(8); back_to_ground(L)
                if len(st) == 2: late.append(st[1])
    USAGE.setdefault(L.id, []).extend(names)
    return late


# ------ Bausteinlisten (Name, Gewicht)
EASY = [('flat', 2), ('gap', 3), ('hill', 3), ('pipes', 2), ('stones', 2), ('platform_run', 2), ('spikes', 1), ('rolling', 2)]
GRASS2 = EASY + [('spring_leap', 1), ('bounce', 1)]
WOOD = [('gap', 2), ('hill', 2), ('bridge', 3), ('platform_run', 2), ('cave', 2), ('mountain', 2), ('stones', 2), ('spikes', 1), ('rolling', 2)]
WOOD2 = WOOD + [('lift_h', 2), ('spring_leap', 1), ('spike_pit', 1), ('bounce', 1)]
DRY = [('pipes', 3), ('mountain', 3), ('gap', 2), ('spikes', 2), ('platform_run', 2), ('lift_h', 2), ('spring_leap', 2), ('gauntlet', 1), ('rolling', 2)]
DRY2 = DRY + [('lift_v', 1), ('spike_pit', 2), ('bounce', 1)]
MARSH = [('bridge', 3), ('stones', 3), ('cave', 2), ('spikes', 2), ('platform_run', 2), ('hill', 2), ('gap', 2), ('lift_h', 1), ('rolling', 1)]
MARSH2 = MARSH + [('mountain', 1), ('spike_pit', 2), ('lift_v', 1), ('spring_leap', 1), ('gauntlet', 1), ('bounce', 1)]


# ------ Geheimnis-Baukasten (alle OHNE Faehigkeiten erreichbar; Faehigkeiten oeffnen nur ganze Level)
def S_hut(item=None): return lambda L: L.hut(5, item)
def S_pit(item=None): return lambda L: L.secret_pit(item)
def S_spring(item=None): return lambda L: L.spring_cache(item)
def S_tower(item='gem'): return lambda L: L.gem_tower(item)
# ------ Parallele Wege
def F_under(L): L.underground(L.rnd(22, 28))
def F_sky(L): L.sky_road(L.rnd(32, 38))
def F_skypit(L): L.sky_over_pit(L.r.choice([12, 14, 16]))
def F_bounce(L): L.bounce_chain(3)


levels = [
    make('level-001', 'Wiesenpfad', 'grassland', 'meadow', 301, 160, 0.1, ('walker',), EASY,
         [S_tower(), S_hut('gem'), S_spring(), S_pit('moon')], [F_sky, F_under], cover='Einstieg, ohne Fähigkeiten spielbar', pyramid=True,
         skill=['climb_cliff', 'water_pool'], disc=['pipe_sky', 'block_secret']),
    # Nord (Waldrand) -> Hoppel
    make('level-002', 'Blumenhang', 'grassland', 'meadow', 302, 180, 0.2, ('walker', 'beetle'), GRASS2,
         [S_tower(), S_hut('heart'), S_spring('moon'), S_pit('gem')], [F_under, F_skypit],
         skill=['crumble_bridge', 'wind_cliff', 'orbit_ring'], disc=['plate_vault', 'timer_vault']),
    make('level-003', 'Birkenpfad', 'grassland_wood', 'wood', 303, 200, 0.3, ('walker', 'flyer', 'frog'), WOOD,
         [S_tower(), S_pit('heart'), S_hut('moon'), S_spring('gem')], [F_sky, F_under],
         skill=['vine_net', 'wall_chimney'], disc=['key_vault', 'block_secret']),
    make('level-004', 'Hoppels Hügel', 'grassland_wood', 'wood', 304, 210, 0.45, ('walker', 'flyer', 'frog', 'beetle'), WOOD2,
         [S_tower(), S_spring('moon'), S_hut('heart'), S_pit('gem')], [F_skypit, F_under, F_bounce], shrine='c_hoppel', cover='Ende der Nordroute: Begleiter Hoppel',
         skill=['wind_pit', 'boulder_chase', 'crumble_bridge'], disc=['pipe_vault']),
    # Ost (Trockenland) -> Flatter
    make('level-005', 'Trockenwiese', 'grassland_dry', 'dry', 305, 190, 0.25, ('walker', 'beetle'), DRY,
         [S_tower(), S_hut('moon'), S_pit('gem'), S_spring('heart')], [F_under, F_sky],
         skill=['belt_run', 'orbit_ring'], disc=['plate_vault', 'block_secret']),
    make('level-006', 'Staubweg', 'grassland_dry', 'dry', 306, 210, 0.4, ('walker', 'beetle', 'spiny', 'flyer'), DRY2,
         [S_tower(), S_spring('moon'), S_hut('gem'), S_pit('heart')], [F_skypit, F_under, F_bounce],
         skill=['firebar_run', 'crumble_stairs'], disc=['lock_gate', 'timer_vault']),
    make('level-007', 'Flatters Klippe', 'grassland_dry', 'dry', 307, 220, 0.55, ('walker', 'beetle', 'spiny', 'frog', 'flyer'), DRY2,
         [S_tower(), S_pit('moon'), S_hut('heart'), S_spring('gem')], [F_sky, F_under, F_bounce], shrine='c_flatter', cover='Ende der Ostroute: Begleiter Flatter',
         skill=['wind_cliff', 'belt_pit', 'wall_chimney'], disc=['pipe_sky', 'block_secret']),
    # Süd (Moor) -> Brocki
    make('level-008', 'Schilfufer', 'grassland_marsh', 'marsh', 308, 190, 0.25, ('walker', 'frog', 'flyer'), MARSH,
         [S_tower(), S_hut('moon'), S_pit('gem'), S_spring()], [F_under, F_skypit],
         skill=['vine_net', 'water_pool'], disc=['key_vault']),
    make('level-009', 'Moorpfad', 'grassland_marsh', 'marsh', 309, 210, 0.4, ('walker', 'frog', 'bat', 'beetle'), MARSH2,
         [S_tower(), S_spring('moon'), S_hut('gem'), S_pit('heart')], [F_under, F_sky, F_bounce],
         skill=['crumble_bridge', 'dive_tunnel', 'climb_cliff'], disc=['dark_cave', 'rune_gate']),
    make('level-010', 'Brockis Grotte', 'grassland_marsh', 'marsh', 310, 220, 0.55, ('walker', 'frog', 'bat', 'spiny'), MARSH2,
         [S_tower(), S_pit('moon'), S_hut('heart'), S_spring('gem')], [F_skypit, F_under, F_bounce], shrine='c_brocki', cover='Ende der Südroute: Begleiter Brocki',
         skill=['stalactite_run', 'vent_run', 'wind_pit'], disc=['lock_gate', 'pipe_vault']),
]


# ------ Level, die erst mit einem Begleiter betretbar sind (Karte: data/world-map.js). Darin darf die jeweilige Faehigkeit voll genutzt werden.
def gated(id, name, biome, music, seed, cover, build, kinds=('walker', 'beetle', 'flyer', 'spiny')):
    L = Lv(id, name, biome, music, seed, 0.4, kinds, cover); start(L); build(L); L.flat(6); L.finish(); return L


def b11(L):  # Doppelsprung (Hoppel): Felswaende auf dem Hauptweg
    for i in range(2): L.flat(8); L.cliff(5); L.flat(6); L.gap(3)
    L.flat(8); L.sky_road(34); L.flat(8); L.cliff(5); L.flat(6); L.underground(24); L.flat(8); L.ledge('gem'); L.flat(8)
    L.cliff(5); L.flat(6); L.hut(5, 'moon'); L.flat(6); L.spikes_(3); L.flat(8); L.firebar_run(24, 2); L.flat(8); L.hidden_blocks('gem'); L.flat(8); L.climb_cliff(6, 'ladder'); L.flat(8); L.crumble_bridge(4); L.flat(8); L.pipe_sky(); L.flat(6); L.cliff(5); L.flat(8); L.shrine('heartup')


def b12(L):  # Gleiten (Flatter): breite Schluchten
    for i in range(2): L.flat(10); L.wide_pit(10); L.flat(8); L.hill(6, 2)
    L.flat(8); L.underground(24); L.flat(8); L.spikes_(2); L.flat(10); L.wide_pit(10); L.flat(8); L.gem_tower(); L.flat(8)
    L.sky_road(34); L.flat(8); L.secret_pit('moon'); L.flat(8); L.wide_pit(10); L.flat(8); L.wind_cliff(8); L.flat(8); L.water_pool(14, 4, True, 'heart'); L.flat(8); L.orbit_ring(14); L.flat(8); L.key_hut('red'); L.flat(8); L.glide_route('gem'); L.flat(8); L.vine_net(9); L.flat(8); L.gate_vault('red', 'heart'); L.flat(8); L.wide_pit(10)
    L.flat(10); L.shrine('heartup')


def b13(L):  # Rammstoß (Brocki): bruechige Waende
    for i in range(2): L.flat(10); L.door(); L.flat(6); L.hill(6, 2)
    L.flat(8); L.underground(24); L.flat(8); L.gem_tower(); L.flat(8); L.door(); L.flat(6); L.sky_road(34); L.flat(8); L.spikes_(3); L.flat(8)
    L.dash_vault('gem'); L.flat(8); L.hut(5, 'moon'); L.flat(6); L.door(); L.flat(8); L.belt_pit(-1); L.flat(8); L.stalactite_run(22, 5); L.flat(8); L.timer_vault('red', 'heart'); L.flat(8); L.plate_hut('green'); L.flat(8); L.climb_cliff(6, 'ladder'); L.flat(8); L.gate_vault('green', 'gem'); L.flat(8); L.shrine('heartup')


USAGE.update({'level-011': ['climb_cliff', 'crumble_bridge', 'pipe_sky', 'firebar_run', 'block_secret'], 'level-012': ['wind_cliff', 'vine_net', 'key_vault', 'water_pool', 'orbit_ring'], 'level-013': ['belt_pit', 'climb_cliff', 'plate_vault', 'stalactite_run', 'timer_vault']})
levels += [
    gated('level-011', 'Hochplateau', 'grassland_dry', 'dry', 311, 'Geheimweg: Felswände (Doppelsprung)', b11),
    gated('level-012', 'Windschlucht', 'grassland_wood', 'wood', 312, 'Geheimweg: breite Schluchten (Gleiten)', b12),
    gated('level-013', 'Felsenkammer', 'grassland_marsh', 'marsh', 313, 'Geheimweg: brüchige Wände (Rammstoß)', b13),
]
# Pilzhain: ruhiger Bonus mit vielen Münzen und Verstecken
P = Lv('level-014', 'Pilzhain', 'grassland_wood', 'wood', 314, 0.15, ('walker', 'flyer', 'frog'), 'Geheimes Bonuslevel'); start(P)
_f, _s = assemble(P, [F_under, F_sky], [S_hut('coin'), S_tower(), S_pit('moon'), S_spring('gem'), S_hut('heart')], ['vine_net', 'water_pool'], ['pipe_vault', 'block_secret'])
Plan(P, EASY + [('stones', 2), ('bridge', 2)]).run(165, mix(_f, _s))
P.flat(8); P.shrine('heartup'); P.flat(6); P.finish(); levels.append(P)


# ------ Nebelland: neue Region hinter den Toren (Karte: data/world-map.js). Pro Level ein neuer Begleiter (Shrine).
levels += [
    make('level-019', 'Frostpfad', 'frost', 'sky', 319, 220, 0.5, ('walker', 'flyer', 'spiny'), GRASS2,
         [S_tower(), S_hut('heart'), S_spring('moon'), S_pit('gem')], [F_under, F_skypit], shrine='c_magna', cover='Nebelland: Begleiter Magna',
         skill=['ice_run', 'wind_cliff'], disc=['key_vault']),
    make('level-020', 'Kängis Gipfel', 'frost', 'sky', 320, 230, 0.6, ('walker', 'flyer', 'spiny', 'beetle'), WOOD2,
         [S_tower(), S_pit('moon'), S_hut('heart'), S_spring('gem')], [F_sky, F_under, F_bounce], shrine='c_kaengi', cover='Nebelland: Begleiter Kängi',
         skill=['crumble_bridge', 'ice_run', 'orbit_ring'], disc=['lock_gate', 'pipe_vault']),
    make('level-021', 'Aschepfad', 'ember', 'ruins', 321, 220, 0.5, ('walker', 'beetle', 'spiny', 'flyer'), DRY2,
         [S_tower(), S_hut('heart'), S_spring('moon'), S_pit('gem')], [F_under, F_skypit], shrine='c_blinki', cover='Nebelland: Begleiter Blinki',
         skill=['vent_run', 'belt_run'], disc=['plate_vault']),
    make('level-022', 'Funkas Schlund', 'ember', 'ruins', 322, 240, 0.65, ('walker', 'beetle', 'spiny', 'flyer', 'frog'), DRY2,
         [S_tower(), S_pit('moon'), S_hut('heart'), S_spring('gem')], [F_sky, F_under, F_bounce], shrine='c_funka', cover='Nebelland: Begleiter Funka',
         skill=['firebar_run', 'belt_pit', 'stalactite_run'], disc=['timer_vault', 'pipe_sky']),
    make('level-023', 'Glimmerhain', 'glowwood', 'moon', 323, 230, 0.55, ('walker', 'frog', 'bat', 'beetle'), MARSH2,
         [S_tower(), S_hut('heart'), S_spring('moon'), S_pit('gem')], [F_under, F_skypit], shrine='c_wirbel', cover='Nebelland: Begleiter Wirbel',
         skill=['vine_net', 'water_pool'], disc=['dark_cave']),
    make('level-024', 'Schildis Teich', 'glowwood', 'moon', 324, 250, 0.7, ('walker', 'frog', 'bat', 'spiny'), MARSH2,
         [S_tower(), S_pit('moon'), S_hut('heart'), S_spring('gem')], [F_sky, F_under, F_bounce], shrine='c_schildi', cover='Nebelland: Begleiter Schildi',
         skill=['dive_tunnel', 'wall_chimney', 'climb_cliff'], disc=['block_secret', 'rune_gate']),
]
# Begleiter je Level: 019 Magna, 020 Kängi, 021 Blinki, 022 Funka, 023 Wirbel, 024 Schildi


# ------ Geheimlevel (neue Biome)
def sky_level():
    """Wolkenreich: Wolken (One-Way), Federn und springende Inseln, viele Münzen."""
    L = Lv('level-015', 'Wolkenreich', 'sky', 'sky', 315, 0.3, ('flyer', 'bat'), 'Geheimlevel: Wolken und Federn'); start(L)
    L.flat(8, en=0)
    for i in range(5):
        cx = L.x; y = L.g; last = cx
        for _ in range(L.rnd(4, 5)):
            w = L.rnd(3, 4); y = max(L.g - 3, min(L.g, y + L.r.choice([-2, -1, 0, 1, 2])))
            L.oneways.append([cx, y, w]); L.coins(cx, y - 2, w)
            if L.r.random() < 0.3: L.enemy('flyer', cx + 1, y - 4, range=2)
            last = cx + w; cx = last + L.rnd(2, 3)
        L.x = last + 1
        L.flat(L.rnd(6, 8), en=1)
        if i == 0: L.bounce_chain(3); L.flat(8, en=1)
        if i == 1: L.spring_cache('heart'); L.wind_cliff(8); L.flat(8, en=0); L.key_hut('red'); L.flat(8, en=0)
        if i == 2: L.hut(5, 'gem'); L.underground(24); L.flat(8); L.orbit_ring(14); L.flat(8, en=0)
        if i == 3: L.spring_cache('moon'); L.crumble_bridge(4); L.flat(8, en=0); L.wind_pit(8, 3); L.flat(8, en=0); back_to_ground(L)
        if i == 4: L.lift_h(12); L.flat(6, en=0); L.ice_run(20); L.flat(8, en=0); L.hidden_blocks('heart'); L.flat(8, en=0)
    L.gate_vault('red', 'gem'); L.flat(8, en=0)
    USAGE['level-015'] = ['wind_cliff', 'wind_pit', 'crumble_bridge', 'ice_run', 'key_vault', 'orbit_ring', 'block_secret']
    L.hut(5, 'heart'); L.flat(8, en=0); L.finish(True); return L


def cave_level():
    L = Lv('level-016', 'Kristallhöhle', 'cave', 'cave', 316, 0.5, ('walker', 'bat', 'spiny', 'beetle'), 'Geheimlevel: Höhle mit vielen Verstecken'); start(L)
    L.flat(8, en=0)
    for i in range(6):
        dk = i in (2, 4)
        L.cave(L.rnd(20, 28), True, dk); L.cave_pit(3); L.cave(14, True, dk)
        L.flat(6, en=0)
        [lambda: L.hut(5, 'rune'), lambda: L.secret_pit('rune'), lambda: L.spring_cache('rune'),
         lambda: L.hut(5, 'heart'), lambda: L.secret_pit('moon'), lambda: L.hut(6, 'gem')][i]()
        L.flat(L.rnd(5, 7))
        if i == 0: L.ice_run(20); L.flat(6); L.stalactite_run(24, 5); L.flat(6)
        if i == 1: L.underground(26, 'ladder'); L.flat(6); L.dive_tunnel(22, 5); L.flat(6)
        if i == 2: L.vent_run(20, 3); L.flat(6); L.belt_run(14, -1); L.flat(6)
        if i == 3: L.sky_road(34); L.flat(6); L.crumble_bridge(4); L.flat(8); L.hidden_blocks('heart', 2); L.flat(8)
        if i == 4: L.lock_gate('blue', 'ladder'); L.flat(6); L.ice_run(24); L.flat(6)
    USAGE['level-016'] = ['ice_run', 'vent_run', 'belt_run', 'crumble_bridge', 'lock_gate', 'dark_cave', 'stalactite_run', 'dive_tunnel', 'block_secret', 'rune_gate']
    L.flat(8); L.gate_vault('rune', 'gem'); L.flat(8); L.finish(); return L


def ruins_level():
    L = Lv('level-017', 'Alte Schmiede', 'ruins', 'ruins', 317, 0.6, ('walker', 'spiny', 'beetle', 'frog'), 'Geheimlevel: Ruinen, Zinnen und Stacheln'); start(L)
    _f, _s = assemble(L, [F_under, F_skypit, F_sky], [S_tower(), S_hut('moon'), S_pit('heart'), S_spring('gem')], ['belt_run', 'firebar_run', 'wall_chimney'], ['lock_gate', 'rune_gate'])
    Plan(L, [('pipes', 3), ('mountain', 3), ('spike_pit', 3), ('spikes', 2), ('lift_h', 2), ('platform_run', 2), ('stones', 2), ('gap', 2), ('gauntlet', 2), ('spring_leap', 1), ('bridge', 1), ('rolling', 2), ('bounce', 1)]) \
        .run(235, mix(_f, _s))
    L.flat(8); L.finish(True); return L


def moon_level():
    L = Lv('level-018', 'Mondgarten', 'night', 'moon', 318, 0.7, ('walker', 'bat', 'beetle', 'spiny', 'frog', 'flyer'), 'Geheimlevel: Finale unter dem Mond'); start(L)
    _f, _s = assemble(L, [F_under, F_sky, F_bounce, F_skypit], [S_tower(), S_hut('heart'), S_pit('gem'), S_spring('moon'), S_hut('gem')], ['ice_run', 'orbit_ring', 'wall_chimney'], ['pipe_vault', 'dark_cave', 'block_secret'])
    Plan(L, [('mountain', 2), ('spike_pit', 2), ('lift_h', 2), ('lift_v', 1), ('stones', 3), ('cave', 2), ('bridge', 2), ('spring_leap', 2), ('pipes', 2), ('gauntlet', 2), ('platform_run', 2), ('spikes', 2), ('rolling', 2), ('bounce', 2)]) \
        .run(265, mix(_f, _s))
    L.flat(8); L.shrine('heartup'); L.flat(6); L.finish(True); return L


levels += [sky_level(), cave_level(), ruins_level(), moon_level()]


# ===================================================================== Pruefung Durchgangshoehe
def check_clearance(L):
    W = L.x + 4
    grid = [[0] * W for _ in range(H)]
    def fill(r):
        for y in range(r[1], min(H, r[1] + r[3])):
            for x in range(max(0, r[0]), min(W, r[0] + r[2])): grid[y][x] = 1
    for r in L.solids + L.cracked + L.secretWalls + L.ice + L.crumble + L.gates: fill(r)
    for r in L.belts + L.springs: fill([r[0], r[1], r[2], 1])
    errs = []
    for x in range(W):
        y = 0
        while y < H:
            if grid[y][x] == 0:
                y0 = y
                while y < H and grid[y][x] == 0: y += 1
                if y0 > 0 and grid[y0 - 1][x] != 0 and y < H and y - y0 == 1: errs.append((x, y0))
            else: y += 1
    return errs


FAMILIES = [('Klettern', lambda L: L.climb), ('Eis', lambda L: L.ice), ('Förderband', lambda L: L.belts), ('Bröckelblöcke', lambda L: L.crumble),
            ('Aufwind', lambda L: L.winds), ('Flammenrohre', lambda L: L.vents), ('Tore/Schlüssel/Platten', lambda L: L.gates + L.plates),
            ('Warp-Röhren', lambda L: L.pipes), ('Tiefe Dunkelheit', lambda L: L.torches),
            ('Wandsprung', lambda L: L.chimneys), ('Wasser', lambda L: L.waters), ('Feuerbalken', lambda L: L.firebars),
            ('Kreisbahn', lambda L: [m for m in L.movers if 'orbit' in m]), ('Stalaktiten', lambda L: L.stalactites), ('Lawine', lambda L: L.chases)]
# Geheimnis-Familien: stehen NUR in wiki/SPOILER-geheimnisse.md (nicht in LEVEL_BAUKASTEN.md)
SECRET_FAMILIES = [('Zeit-Tore', lambda L: [p for p in L.plates if len(p) > 3]), ('Verborgene Blöcke', lambda L: L.blocks),
                   ('Runen', lambda L: [i for i in L.items if i[0] == 'rune']), ('Wasser-Geheimgang', lambda L: [h for h in L.hidden for w in L.waters if w[1] <= h[1] < w[1] + w[3] and h[0] == w[0] + w[2]]),
                   ('Glühwürmchen', lambda L: L.fireflies)]


def matrix_md(FAMILIES=FAMILIES):
    """Tabelle: welches Level nutzt welche Mechanik-Familie (aus den echten Leveldaten gelesen)."""
    head = '| Level | ' + ' | '.join(f[0] for f in FAMILIES) + ' |\n|---|' + '---|' * len(FAMILIES) + '\n'
    rows = ''.join('| %s %s | ' % (L.id[-3:], L.name) + ' | '.join('x' if f[1](L) else '' for f in FAMILIES) + ' |\n' for L in levels)
    tot = '| **Summe** | ' + ' | '.join(str(sum(1 for L in levels if f[1](L))) for f in FAMILIES) + ' |\n'
    return head + rows + tot


def write_matrix():
    base = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
    for rel, fams in (('LEVEL_BAUKASTEN.md', FAMILIES), (os.path.join('wiki', 'SPOILER-geheimnisse.md'), SECRET_FAMILIES)):
        path = os.path.join(base, rel)
        if not os.path.exists(path): continue
        txt = open(path, encoding='utf-8').read(); a, b = '<!-- MATRIX START -->', '<!-- MATRIX ENDE -->'
        if a in txt and b in txt:
            txt = txt[:txt.index(a) + len(a)] + '\n' + matrix_md(fams) + txt[txt.index(b):]
            open(path, 'w', encoding='utf-8').write(txt)


def vorschlag(biome, diff):
    """Gibt fuer ein NEUES Level passende, bisher seltene Mechaniken aus (Regel: 1-3 Geschick + 1-2 Entdecken, nie alles)."""
    cnt = {}
    for lid, names in USAGE.items():
        for n in names: cnt.setdefault(n, []).append(lid[-3:])
    print('Vorschlag fuer Biom=%s Schwierigkeit=%.2f  (selten genutzte zuerst)' % (biome, diff))
    for kind, title in (('skill', 'GESCHICK (1-3 waehlen)'), ('disc', 'ENTDECKEN (1-2 waehlen)')):
        print('\n' + title)
        cands = [(len(cnt.get(n, [])), n) for n, v in VARIETY.items() if v['kind'] == kind and biome in v['biomes'] and diff >= v['mindiff']]
        for c, n in sorted(cands): print('  %-15s genutzt %dx %-28s %s' % (n, c, ','.join(cnt.get(n, [])), VARIETY[n]['label']))
    print('\nGenutzt in make(..., skill=[...], disc=[...]) bzw. L.<baustein>() bei handgebauten Leveln.')


if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == '--vorschlag':
        vorschlag(sys.argv[2] if len(sys.argv) > 2 else 'grassland', float(sys.argv[3]) if len(sys.argv) > 3 else 0.4); sys.exit(0)
    if len(sys.argv) > 1 and sys.argv[1] == '--matrix':
        print(matrix_md()); sys.exit(0)
    os.makedirs(OUT, exist_ok=True)
    bad = False
    for L in levels:
        L.sanitize()
        e = check_clearance(L)
        if e: bad = True; print('ZU ENG', L.id, e[:6])
    if bad: sys.exit('Abbruch: Stellen mit nur 1 Tile Durchgangshoehe.')
    for L in levels:
        open(os.path.join(OUT, L.id + '.js'), 'w', encoding='utf-8').write(L.js())
    open(os.path.join(OUT, 'level-list.js'), 'w', encoding='utf-8').write(
        '// Liste aller Level-Dateien in levels/. Neues Level: Datei anlegen + hier eintragen (+ Knoten in data/world-map.js).\nVG.levelList = [%s];\n'
        % ', '.join("'%s'" % L.id for L in levels))
    for L in levels: print(L.id, L.name, 'Breite', L.x + 4, 'Items', len(L.items), 'Gegner', len(L.enemies), 'Fahnen', len(L.cps))
    write_matrix()
