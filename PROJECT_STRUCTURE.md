# MONSTERBOUND – Projektstruktur (Stand: Phase 2–4 des Anfangsbioms)

Start: `index.html` im Browser öffnen (keine Installation, keine ES-Module → läuft auch per Doppelklick).
Alle Skripte hängen am globalen Objekt `MB`. Ladereihenfolge steht in `index.html`.

## Dateien
| Ordner/Datei | Funktion |
|---|---|
| `index.html`, `css/style.css` | Seite, Touch-Oberfläche (rechts Steuerkreuz, links Begleiter-Slots), Menüs |
| `core/namespace.js` | `MB`-Objekt, `MB.registerLevel(def)` |
| `core/game.js` | Hauptschleife (fester 60-Hz-Schritt), Menü, Tod/Respawn, Level-Abschluss |
| `core/player.js` | Laufen, Springen (Coyote Time, Jump Buffer, variable Höhe), Schaden |
| `core/physics.js`, `core/collision.js` | Tile-Kollision (fest + One-Way), AABB |
| `core/enemy.js` | Gegner-Verhalten (`walk`, `fly`) |
| `core/camera.js` | weiche Kamera mit Vorausschau |
| `core/renderer.js` | Zeichnen mit einfachen Formen, ganzzahlige Skalierung |
| `core/controls.js` | Multi-Touch-Buttons, Tastatur, Maus |
| `core/ui.js` | HUD, Menüs, Begleiter-Slots, Vollbild |
| `core/save.js` | LocalStorage-Savegame (`monsterbound_save_v1`) |
| `core/ability-system.js` | Fähigkeiten-Schnittstelle (ab Phase 2 aktiv) |
| `core/level-manager.js` | lädt `levels/*.js`, baut Laufzeit-Level |
| `core/overworld.js` | Overworld-Karte: Knoten antippen, Spielfigur läuft, Hindernisse, Geheimknoten |
| `config/*.js` | Spielphysik, Grafik/Kamera, Tasten, Progression, Begleiter-Regeln |
| `data/*.js` | Biome, Items, Gegner, Kreaturen, Fähigkeiten, Weltgraph |
| `levels/level-list.js` | Liste der Level-Dateien |
| `levels/level-001..004.js` | Level des Biom Grasland (004 = Geheimlevel) |

## Neues Level
1. `levels/level-0XX.js` anlegen (von einem bestehenden Level kopieren), `id` ändern.
2. ID in `levels/level-list.js` eintragen.
3. Knoten + Kante(n) in `data/world-map.js` ergänzen (siehe unten).

## Overworld (`data/world-map.js`)
- `nodes[levelId] = { name, biome, x, y }` (Kartenpixel). Optional `secret: true, reveal: { level, allGems: true }` = Knoten erscheint erst, wenn dieses Level mit allen Edelsteinen abgeschlossen wurde.
- `edges: [{ a, b, requires: ['ability_id'], obstacle: 'rock'|'water'|'vines' }]`. `requires` sperrt den Weg, bis die Fähigkeit in `MB.Save.data.abilities` steht. Das Spiel erklärt das nicht, es zeigt nur das Hindernis.
- Ein Knoten wird sichtbar, sobald ein Nachbar abgeschlossen ist. Weiterlaufen geht nur über abgeschlossene Knoten. Abgeschlossene Level sind jederzeit wiederholbar.
- Ein Knoten ohne Level-Datei zeigt "Bald verfügbar" (Platzhalter für spätere Biome/Level).
- Neues Biom: Palette in `data/biomes.js`, Knoten mit `biome: '...'` und Kanten ergänzen; später Kartenbereich/Hintergrund pro Biom in `core/overworld.js` ergänzen.

Leveldefinition (alle Maße in Tiles, 1 Tile = 32 px):
- `width`, `height`, `biome`, `start {x,y}`, `goal {x,y}`, `checkpoints [[x,y]]`
- `solids [[x,y,w,h]]`, `oneways [[x,y,w]]`, `movers [{x,y,w,dx,dy,period}]`, `spikes [[x,y,anzahl]]`, `springs [[x,y,w]]` (Feder-Tile), `secretWalls [[x,y,w,h]]` (Rammstoß-Wand, sieht wie Erde aus), `hidden [[x,y,w,h]]` (begehbare Tarnerde, wird beim Hineinlaufen aufgedeckt), `dark [[x,y,w,h]]` (dunkler Hintergrund für Höhlen/unterirdische Gänge, nur Optik)
- `items [[typ,x,y,anzahl,schrittX,schrittY]]`, `enemies [[typ,x,y,{range,dir}]]`
- Zeile `y` bei Gegnern/Spikes/Checkpoints/Start = Tile-Zeile, in der sie stehen.

## Neue Kreatur (ab Phase 2)
Eintrag in `data/creatures.js`:
`MB.data.creatures.id = { id, name, short, color, ability:'ability_id', passive, evolvesTo }`
Freischalten: ID in `MB.Save.data.creatures` und ein Team-Slot in `MB.Save.data.team`.

## Neue Fähigkeit (ab Phase 2)
Eintrag in `data/abilities.js`:
`MB.data.abilities.id = { id, type, cooldown, activate(ctx, creature) }`
`ctx = { player, level, stats }`. `activate` gibt `false` zurück, wenn nichts passiert (dann kein Cooldown).

## Neue Gegner / Items / Biome
- Gegner: `data/enemies.js` (`behavior` aus `core/enemy.js`). Item: `data/items.js` (`collect: {coins|gems|heal}`). Biom: `data/biomes.js` (Palette).

## Schnittstellen
- Level → Kern: nur `MB.registerLevel(def)`; Kern baut mit `MB.LevelManager.build(id)`.
- Eingabe → Spiel: `MB.Controls.poll()` → `{held, pressed}` für `left,right,jump,slot1..3,pause`.
- Spiel → Fähigkeiten: `MB.Abilities.activate(slotIndex, ctx)` (Team aus dem Save).
- Save: `MB.Save.data` (`unlockedLevels, unlockedBiomes, creatures, team, materials, abilities, world`), `MB.Save.save()`.
- UI: `MB.UI.setHud`, `showScreen`, `updateSlots`.

## Neu: Musik, Begleiter, Fähigkeiten, Level
- **Musik/Effekte:** `core/audio.js` (WebAudio, keine Dateien), Stücke in `data/music.js` (Akkord-Raster + Melodie-Notation, Format siehe Kopf der Datei; 8-Bit-Klang mit Echo und Chor-Pad), Lautstärke in `config/audio-settings.js`. Ein Level wählt sein Stück über `music` (sonst Biom-Standard aus `data/biomes.js`). Start erst nach erster Berührung (Browser-Regel). Stumm-Knopf oben rechts, Einstellung wird gespeichert.
- **Begleiter:** `data/creatures.js` (Name, Farbe, `ability`). Belohnung im Level = Item `c_<id>` (`data/items.js`). Beim Einsammeln: Eintrag in `Save.creatures`, Fähigkeit in `Save.abilities`, automatisch in den ersten freien Team-Slot. Hoppel (Nord), Flatter (Ost), Brocki (Süd).
- **Fähigkeiten:** `data/abilities.js`: `double_jump` (Slot antippen in der Luft), `glide` (Slot halten beim Fallen), `dash` (Slot antippen, bricht brüchige Blöcke, besiegt Gegner). Logik im Spielerkern (`core/player.js`), Aufruf über `core/ability-system.js`.
- **Tiles:** 1 fest, 2 One-Way, 3 brüchig (nur per Rammstoß), 4 Feder (Landung aus dem Sprung federt hoch, Sprungtaste halten = höher), 6 Rammstoß-Wand (wie Erde), 7 Tarnerde (begehbar, bis sie aufgedeckt wird). Spielfigur = 26×36 px: Durchgänge brauchen mind. 2 Tiles Höhe. Von unten kann man standardmäßig NICHT durch Plattformen springen. One-Way (`oneways: [[x,y,breite]]`) nur dort nutzen, wo es thematisch passt (Äste, Wolken, Holzstege).
- **Items:** `gem`, `heartup` (dauerhaft +1 Leben), `c_*` (Begleiter) sind persistent, `coin`, `heart` nicht.
- **Level-Generator:** `python3 tools/gen_levels.py` erzeugt `levels/level-001..018.js` aus Bausteinen (Lücken, Hügel, Berge, Rohre, Brücken, Höhlen, Federn, Aufzüge, Stacheln, Geheimrouten) und prüft die Durchgangshöhe. **`node tools/validate_levels.js [level-id]`** prüft mit der echten Spielphysik, ob Ziel und Sammelobjekte erreichbar sind (ohne/mit Doppelsprung, Gleiten, Rammstoß). Nach jeder Level-Änderung beide Werkzeuge laufen lassen, dann `python3 tools/build.py`. Die Dateien sind normale Leveldaten und dürfen von Hand geändert werden (dann den Generator nicht erneut laufen lassen).
- **Weltkarte Anfangsbiom:** Start in der Mitte, Nord/Ost/Süd je 3 Level + Begleiter + Tor zu einem neuen Biom (`forest-01`, `desert-01`, `swamp-01`, noch ohne Level = "Bald verfügbar"). Geheimwege: `level-011` (Doppelsprung, von Ost), `level-012` (Gleiten, von Süd), `level-013` (Rammstoß, von Nord), `level-014` (Pilzhain, erscheint nach allen Edelsteinen aus Level 1).

## Speichern
`core/save.js` nutzt `window.appStorage` (Desktop-Rahmen) und fällt sonst auf `localStorage` zurück (Browser/Handy). Alle Daten unter dem Schlüssel `monsterbound_save_v1`. Im Titelmenü: "Daten sichern" / "Daten laden" (JSON-Datei, z. B. PC <-> Handy).

## Handy / Verteilung (`tools/build.py`)
- `python3 tools/build.py` erzeugt **`Monsterbound.html`** (alles in EINER Datei) sowie `manifest.webmanifest`, `sw.js`, Icons.
- Aus Google Drive lassen sich mehrdateiige Projekte nicht als Webseite öffnen (relative Dateien werden nicht aufgelöst). Deshalb: Einzeldatei oder Hosting (Netlify Drop) + "Zum Startbildschirm hinzufügen".

## Steuerung, Optionen, Level-Pakete, Beenden
- **Steuerung (Touch):** Steuerkreuz links unten (`#dpad`, wischen/Daumen gleiten möglich, Hoch = Springen, abschaltbar), rechts Begleiter-Fähigkeiten übereinander plus Sprungtaste. Logik `core/controls.js`, Aussehen `css/style.css`.
- **Optionen** (`core/options.js`, Panel `#options` in `index.html`): Musik an/aus, Lautstärken, Steuerkreuz Größe/horizontal/vertikal, Tastengröße, Deckkraft, "Hoch springt". Erreichbar im Titelmenü, im Pausemenü und auf der Karte. Wirkt sofort, die Steuerung bleibt als Vorschau sichtbar. Werte in `Save.data.settings`.
- **Level-Pakete** (`core/packs.js`, Werkzeug `tools/make_pack.py`): Optionen -> "Level-Paket laden". Pakete sind .js-Dateien mit `MB.registerLevel(...)` und `MB.addToMap({nodes, edges, labels})`; sie werden im Spielstand-Speicher (Schlüssel `monsterbound_packs`) abgelegt und bei jedem Start geladen.
- **Beenden:** Titel- und Pausemenü. Speichert, verlässt den Vollbildmodus, versucht das Fenster zu schließen und zeigt sonst "Du kannst die App jetzt schließen".
- Verteilung/Updates: siehe `HOSTING_UPDATES.md`.


## Design-Regeln (vom Projektinhaber vorgegeben)
- **Gating nur über ganze Level:** Fähigkeiten/Begleiter sperren auf der Weltkarte ganze Level (Kanten mit `requires` in `data/world-map.js`). Innerhalb eines Levels darf nichts nur mit einer Fähigkeit erreichbar sein, die man dort noch nicht haben kann (kein „später mit Fähigkeit wiederkommen“). `node tools/validate_levels.js` erzwingt das: Level 1–10 und 14–18 müssen komplett ohne Fähigkeit schaffbar sein, Level 11–13 mit der jeweils geforderten.
- **Fahnen sind immer echte Speicherpunkte:** Jede gezeichnete Fahne aktiviert sich, sobald der Spieler ihre Spalte passiert – egal ob auf gleicher Höhe, darüber oder darunter. Keine Wartezeiten/Sperren.
- **Parallele Wege:** Levels haben Himmelsrouten (Wolken/Federn) und unterirdische Gänge (Schacht nach unten, Treppe nach oben) neben der Hauptstrecke (Bausteine `sky_road`, `sky_over_pit`, `underground`, `bounce_chain` in `tools/gen_levels.py`). Levelhöhe 24 Tiles, Boden-Oberkante Standard bei Zeile 14.
