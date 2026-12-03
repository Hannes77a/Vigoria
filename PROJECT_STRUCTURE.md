# VIGORIA – Projektstruktur (Anfangsbiom, 18 Level, Mechanik-Baukasten)

Start: `index.html` im Browser öffnen (keine Installation, keine ES-Module → läuft auch per Doppelklick).
Alle Skripte hängen am globalen Objekt `VG`. Ladereihenfolge steht in `index.html`.

## Dateien
| Ordner/Datei | Funktion |
|---|---|
| `index.html`, `css/style.css` | Seite, Touch-Oberfläche (rechts Steuerkreuz, links Begleiter-Slots), Menüs |
| `core/namespace.js` | `VG`-Objekt, `VG.registerLevel(def)` |
| `core/game.js` | Hauptschleife (fester 60-Hz-Schritt), Menü, Tod/Respawn, Level-Abschluss |
| `core/player.js` | Laufen, Springen (Coyote Time, Jump Buffer, variable Höhe), Klettern, Eis, Förderband, Aufwind, Schaden |
| `core/mechanics.js` | Weltmechaniken: Bröckelblöcke, Tore/Druckplatten/Schlüssel, Flammenrohre, Warp-Röhren |
| `core/physics.js`, `core/collision.js` | Tile-Kollision (fest + One-Way), AABB |
| `core/enemy.js` | Gegner-Verhalten (`walk`, `fly`) |
| `core/camera.js` | weiche Kamera mit Vorausschau |
| `core/renderer.js` | Zeichnen mit einfachen Formen, ganzzahlige Skalierung |
| `core/controls.js` | Multi-Touch-Buttons, Tastatur, Maus |
| `core/ui.js` | HUD, Menüs, Begleiter-Slots, Vollbild |
| `core/save.js` | LocalStorage-Savegame (`vigoria_save_v1`) |
| `core/ability-system.js` | Fähigkeiten-Schnittstelle (ab Phase 2 aktiv) |
| `core/powers.js`, `data/powers.js` | Kräfte: Kerne besiegter Gegner, Feuerbälle, Sprungkraft, Tempo (siehe Abschnitt "Kräfte") |
| `core/level-manager.js` | lädt `levels/*.js`, baut Laufzeit-Level |
| `core/overworld.js` | Overworld-Karte: Knoten antippen, Spielfigur läuft, Hindernisse, Geheimknoten |
| `config/*.js` | Spielphysik, Grafik/Kamera, Tasten, Progression, Begleiter-Regeln |
| `data/*.js` | Biome, Items, Gegner, Kreaturen, Fähigkeiten, Weltgraph |
| `levels/level-list.js` | Liste der Level-Dateien |
| `levels/level-001..018.js` | Level des Anfangsbioms (aus `tools/gen_levels.py` erzeugt) |
| `LEVEL_BAUKASTEN.md` | **Katalog aller Level-Mechaniken** + Regeln, auf den jedes neue Level zurückgreift |

## Neues Level
1. `levels/level-0XX.js` anlegen (von einem bestehenden Level kopieren), `id` ändern.
2. ID in `levels/level-list.js` eintragen.
3. Knoten + Kante(n) in `data/world-map.js` ergänzen (siehe unten).

## Overworld (`data/world-map.js`)
- `nodes[levelId] = { name, biome, x, y }` (Kartenpixel). Optional `secret: true, reveal: { level, allGems: true }` = Knoten erscheint erst, wenn dieses Level mit allen Edelsteinen abgeschlossen wurde.
- `edges: [{ a, b, requires: ['ability_id'], obstacle: 'rock'|'water'|'vines' }]`. `requires` sperrt den Weg, bis die Fähigkeit in `VG.Save.data.abilities` steht. Das Spiel erklärt das nicht, es zeigt nur das Hindernis.
- Ein Knoten wird sichtbar, sobald ein Nachbar abgeschlossen ist. Weiterlaufen geht nur über abgeschlossene Knoten. Abgeschlossene Level sind jederzeit wiederholbar.
- Ein Knoten ohne Level-Datei zeigt "Bald verfügbar" (Platzhalter für spätere Biome/Level).
- Neues Biom: Palette in `data/biomes.js`, Knoten mit `biome: '...'` und Kanten ergänzen; später Kartenbereich/Hintergrund pro Biom in `core/overworld.js` ergänzen.

Leveldefinition (alle Maße in Tiles, 1 Tile = 32 px):
- `width`, `height`, `biome`, `start {x,y}`, `goal {x,y}`, `checkpoints [[x,y]]`
- `solids [[x,y,w,h]]`, `oneways [[x,y,w]]`, `movers [{x,y,w,dx,dy,period}]`, `spikes [[x,y,anzahl]]`, `springs [[x,y,w]]` (Feder-Tile), `secretWalls [[x,y,w,h]]` (Rammstoß-Wand, sieht wie Erde aus), `hidden [[x,y,w,h]]` (begehbare Tarnerde, wird beim Hineinlaufen aufgedeckt), `dark [[x,y,w,h]]` (dunkler Hintergrund für Höhlen/unterirdische Gänge; 5. Eintrag `'deep'` = tiefe Dunkelheit, sichtbar nur im Lichtkreis)
- Mechaniken (Details im `LEVEL_BAUKASTEN.md`): `climb [[x,y,w,h,'vine'|'ladder']]`, `ice [[x,y,w,h]]`, `belts [[x,y,w,-1|1]]`, `crumble [[x,y,w,h]]`, `gates [[x,y,w,h,farbe]]`, `plates [[x,y,farbe]]`, `winds [[x,y,w,h]]`, `vents [[x,y,h,periode,phase]]`, `pipes [[x,y,x2,y2]]` (Röhren-Paar, je 2 Tiles breit), `torches [[x,y]]`; Schlüssel = Items `key_red|key_blue|key_green`
- `items [[typ,x,y,anzahl,schrittX,schrittY]]`, `enemies [[typ,x,y,{range,dir}]]`
- Zeile `y` bei Gegnern/Spikes/Checkpoints/Start = Tile-Zeile, in der sie stehen.

## Neue Kreatur (ab Phase 2)
Eintrag in `data/creatures.js`:
`VG.data.creatures.id = { id, name, short, color, ability:'ability_id', passive, evolvesTo }`
Freischalten: ID in `VG.Save.data.creatures` und ein Team-Slot in `VG.Save.data.team`.

## Neue Fähigkeit (ab Phase 2)
Eintrag in `data/abilities.js`:
`VG.data.abilities.id = { id, type, cooldown, activate(ctx, creature) }`
`ctx = { player, level, stats }`. `activate` gibt `false` zurück, wenn nichts passiert (dann kein Cooldown).

## Neue Gegner / Items / Biome
- Gegner: `data/enemies.js` (`behavior` aus `core/enemy.js`). Item: `data/items.js` (`collect: {coins|gems|heal}`). Biom: `data/biomes.js` (Palette).

## Schnittstellen
- Level → Kern: nur `VG.registerLevel(def)`; Kern baut mit `VG.LevelManager.build(id)`.
- Eingabe → Spiel: `VG.Controls.poll()` → `{held, pressed}` für `left,right,jump,slot1..3,pause`.
- Spiel → Fähigkeiten: `VG.Abilities.activate(slotIndex, ctx)` (Team aus dem Save).
- Save: `VG.Save.data` (`unlockedLevels, unlockedBiomes, creatures, team, materials, abilities, world`), `VG.Save.save()`.
- UI: `VG.UI.setHud`, `showScreen`, `updateSlots`.

## Neu: Musik, Begleiter, Fähigkeiten, Level
- **Musik/Effekte:** `core/audio.js` (WebAudio, keine Dateien), Stücke in `data/music.js` (Akkord-Raster + Melodie-Notation, Format siehe Kopf der Datei; 8-Bit-Klang mit Echo und Chor-Pad), Lautstärke in `config/audio-settings.js`. Ein Level wählt sein Stück über `music` (sonst Biom-Standard aus `data/biomes.js`). Start erst nach erster Berührung (Browser-Regel). Stumm-Knopf oben rechts, Einstellung wird gespeichert.
- **Begleiter:** `data/creatures.js` (Name, Farbe, `ability`). Belohnung im Level = Item `c_<id>` (`data/items.js`). Beim Einsammeln: Eintrag in `Save.creatures`, Fähigkeit in `Save.abilities`, automatisch in den ersten freien Team-Slot. Hoppel (Nord), Flatter (Ost), Brocki (Süd).
- **Fähigkeiten:** `data/abilities.js`: `double_jump` (Slot antippen in der Luft), `glide` (Slot halten beim Fallen), `dash` (Slot antippen, bricht brüchige Blöcke, besiegt Gegner). Logik im Spielerkern (`core/player.js`), Aufruf über `core/ability-system.js`.
- **Tiles:** 1 fest, 2 One-Way, 3 brüchig (nur per Rammstoß), 4 Feder (Landung aus dem Sprung federt hoch, Sprungtaste halten = höher), 6 Rammstoß-Wand (wie Erde), 7 Tarnerde (begehbar, bis sie aufgedeckt wird), 8 Ranke / 9 Leiter (klettern), 10 Eis, 11/12 Förderband links/rechts, 13 Bröckelblock, 14 Tor. Spielfigur = 26×36 px: Durchgänge brauchen mind. 2 Tiles Höhe. Von unten kann man standardmäßig NICHT durch Plattformen springen. One-Way (`oneways: [[x,y,breite]]`) nur dort nutzen, wo es thematisch passt (Äste, Wolken, Holzstege).
- **Items:** `gem`, `heartup` (dauerhaft +1 Leben), `c_*` (Begleiter) sind persistent, `coin`, `heart` nicht.
- **Level-Generator:** `python3 tools/gen_levels.py` erzeugt `levels/level-001..018.js` aus Bausteinen (Lücken, Hügel, Berge, Rohre, Brücken, Höhlen, Federn, Aufzüge, Stacheln, Geheimrouten und die Mechanik-Bausteine aus dem Katalog `VARIETY`) und prüft die Durchgangshöhe. **`node tools/validate_levels.js [level-id]`** prüft mit der echten Spielphysik, ob Ziel und Sammelobjekte erreichbar sind (ohne/mit Doppelsprung, Gleiten, Rammstoß; versteht Klettern, Aufwind, Eis, Förderbänder, Warp-Röhren und Tore mit Schlüssel/Platte). Nach jeder Level-Änderung beide Werkzeuge laufen lassen, dann `python3 tools/build.py` (aktualisiert Offline-Liste `sw.js`). **Neues Level: erst `LEVEL_BAUKASTEN.md` lesen und `python3 tools/gen_levels.py --vorschlag <biom> <schwierigkeit>` ausführen.** Die Dateien sind normale Leveldaten und dürfen von Hand geändert werden (dann den Generator nicht erneut laufen lassen).
- **Weltkarte Anfangsbiom:** Start in der Mitte, Nord/Ost/Süd je 3 Level + Begleiter + Tor zu einem neuen Biom (`forest-01`, `desert-01`, `swamp-01`, noch ohne Level = "Bald verfügbar"). Geheimwege: `level-011` (Doppelsprung, von Ost), `level-012` (Gleiten, von Süd), `level-013` (Rammstoß, von Nord), `level-014` (Pilzhain, erscheint nach allen Edelsteinen aus Level 1).

## Speichern
`core/save.js` nutzt `window.appStorage` (Desktop-Rahmen) und fällt sonst auf `localStorage` zurück (Browser/Handy). Alle Daten unter dem Schlüssel `vigoria_save_v1`; ein alter Spielstand unter dem früheren Namen (`monsterbound_save_v1`) wird beim ersten Start automatisch übernommen. Im Titelmenü: "Daten sichern" / "Daten laden" (JSON-Datei, z. B. PC <-> Handy). Der Spielstand hängt an der Adresse (Origin), nicht an Dateien: Updates über GitHub Pages ändern ihn nicht.

## Handy / Verteilung
- Gespielt wird über GitHub Pages (`https://hannes77a.github.io/Vigoria/`), Updates kommen per `git push`. Der Service Worker (`sw.js`) lädt Netzwerk-zuerst, damit neue Versionen sofort ankommen, und hält eine Offline-Kopie.
- `python3 tools/build.py` erzeugt `manifest.webmanifest`, Icons und `sw.js` (Offline-Dateiliste). Nach neuen/umbenannten Dateien ausführen.
- Nur auf Wunsch: `python3 tools/build.py --einzeldatei` schreibt `Vigoria.html` (alles in einer Datei, steht in `.gitignore`).

### Welche Dateien braucht das Spiel wirklich?
Notwendig: `index.html`, `css/`, `core/`, `config/`, `data/`, `levels/`, `manifest.webmanifest`, `sw.js`, `icon-*.png`. Nur für die Entwicklung: `tools/` (Generator, Validator, Build), `*.md`. Entfernt, weil seit GitHub Pages überflüssig: die eingecheckte Einzeldatei, das nachträgliche Laden von Level-Paketen per Button (`core/packs.js`, `tools/make_pack.py`, `level-packs/`) und die alten Verteil-Anleitungen.

## Steuerung, Optionen, Beenden
- **Steuerung (Touch):** Steuerkreuz links unten (`#dpad`, wischen/Daumen gleiten möglich, abschaltbar), rechts Begleiter-Fähigkeiten übereinander plus Sprungtaste. **Hoch/Runter am Steuerkreuz** greift an Ranken/Leitern und betritt Warp-Röhren (Hoch springt zusätzlich, wenn die Option "Hoch springt" an ist; die Sprungtaste springt von Leitern ab). Tastatur: Pfeile/WASD, Leertaste. Logik `core/controls.js`, Aussehen `css/style.css`.
- **Optionen** (`core/options.js`, Panel `#options` in `index.html`): Musik an/aus, Lautstärken, Steuerkreuz Größe/horizontal/vertikal, Tastengröße, Deckkraft, "Hoch springt". Erreichbar im Titelmenü, im Pausemenü und auf der Karte. Werte in `Save.data.settings`.
- **Beenden:** Titel- und Pausemenü. Speichert, verlässt den Vollbildmodus, versucht das Fenster zu schließen und zeigt sonst "Du kannst die App jetzt schließen".

## Mechaniken (Kurzfassung, Details in `LEVEL_BAUKASTEN.md`)
Klettern (Spielerkern), Eis, Förderband, Aufwind (Spielerkern); Bröckelblöcke, Tore + Druckplatten + Schlüssel, Flammenrohre, Warp-Röhren (`core/mechanics.js`); tiefe Dunkelheit mit Fackeln (`core/renderer.js`). Konstanten in `config/game-settings.js` (`physics`, `mech`).


## Design-Regeln (vom Projektinhaber vorgegeben)
- **Gating nur über ganze Level:** Fähigkeiten/Begleiter sperren auf der Weltkarte ganze Level (Kanten mit `requires` in `data/world-map.js`). Innerhalb eines Levels darf nichts nur mit einer Fähigkeit erreichbar sein, die man dort noch nicht haben kann (kein „später mit Fähigkeit wiederkommen“). `node tools/validate_levels.js` erzwingt das: Level 1–10 und 14–18 müssen komplett ohne Fähigkeit schaffbar sein, Level 11–13 mit der jeweils geforderten. Tore müssen über erreichbare Schlüssel/Druckplatten öffenbar sein.
- **Fahnen sind immer echte Speicherpunkte:** Jede gezeichnete Fahne aktiviert sich, sobald der Spieler ihre Spalte passiert – egal ob auf gleicher Höhe, darüber oder darunter. Keine Wartezeiten/Sperren.
- **Parallele Wege:** Levels haben Himmelsrouten (Wolken/Federn) und unterirdische Gänge (Schacht nach unten, Treppe nach oben) neben der Hauptstrecke (Bausteine `sky_road`, `sky_over_pit`, `underground`, `bounce_chain` in `tools/gen_levels.py`). Levelhöhe 24 Tiles, Boden-Oberkante Standard bei Zeile 14.


## Kräfte (Anreiz zum Besiegen von Gegnern)
- Jeder besiegte Gegner (Stampfen, Rammstoß, Feuerball) hinterlässt einen **Kern** in der Farbe seiner Kraft (`gives` in `data/enemies.js`). Einsammeln (wird kurz angezogen) = Kraft für begrenzte Zeit; Kern verschwindet nach ca. 9 s. Werte: `data/powers.js` (`VG.data.powers`, `VG.config.powers`).
- `fire` (Läufer, Käfer, Stachler): Taste **Kraft** (Touch-Button links neben Sprung, nur sichtbar mit Munition; Tastatur F/J), 6 Feuerbälle, besiegen auch Stachel-Gegner. `spring` (Hüpfer, Frosch): Sprung ×1,15. `tempo` (Flieger, Fledermaus): Laufen ×1,3.
- Logik `core/powers.js` (Kerne, Zeit, Schüsse; vom Spielschritt in `core/game.js` aufgerufen), Wirkung auf die Figur `core/player.js` (`pwr()`), Zeichnen `core/renderer.js` (`drops`, Aura), HUD `#hud-power`. Kraft hängt an der Spielfigur (`player.power`): Neustart/Tod löscht sie, Respawn am Fahnenpunkt nicht. Die Level-Validierung kennt Kräfte nicht und braucht sie nie (nur Zusatz, nie Voraussetzung).

## Kamera, Karte, Steuerkreuz (Stand Dez 2026)
- Kamera: Figur steht waagerecht immer bei 40 % der Bildschirmbreite (`horizontalAnchor` 0.40, `rigidX`, keine Vorausschau); nur an Levelanfang/-ende begrenzt der Levelrand.
- Karte: Von Hand lässt sich die Karte rundum um eine halbe Bildschirmbreite/-höhe über den Rand hinaus schieben (`clampC(..., pad)` in `core/overworld.js`), damit das Menü-Banner keinen Knoten verdeckt. Die Ansicht bleibt dort, bis die Figur wieder losläuft.
- Steuerkreuz (`actsAt` in `core/controls.js`): Sektoren statt "x != 0 = links/rechts"; genau unten = nur `down`, genau oben = nur `up`/Sprung, Diagonalen kombinieren.
