# SYMBOLS – Dateiverzeichnis (automatisch erzeugt von tools/wiki.py, nicht von Hand ändern)
Nutzung: Datei suchen, dann nur den Funktionsbereich lesen (`sed -n START,ENDp datei`). Level-Dateien `levels/*.js` NIE lesen (vom Generator erzeugt).

## core/
- `core/ability-system.js` (24 Zeilen, 1.2 KB) – Fähigkeiten-Schnittstelle. Liest Team aus dem Save, Fähigkeiten aus data/abilities.js.
  - creatureAt:4, activate:5, isHeld:15, update:19, reset:20
- `core/audio.js` (204 Zeilen, 15.2 KB) – Musik + Effekte per WebAudio (offline, ohne Dateien). Startet erst nach der ersten Berührung/Taste (Browser-Re
  - ensure:6, unlock:17, startWanted:21, freq:22, tone:24, slide:30, noise:36, midiOf:49, parseMel:53, pulseWave:62, ensureEcho:68, voice:74, pluck:82, chorus:88, snare:94, build:95, add:98, playStep:120, slide2:139, sched:145, start:150, stop:155, play:156, notes:163, sfx:189, jingle:194, setVolumes:196, setMuted:197
- `core/camera.js` (19 Zeilen, 0.8 KB) – Weiche Kamera mit Vorausschau, an Levelgrenzen geklemmt.
  - clampAxis:4, target:5
- `core/collision.js` (25 Zeilen, 1.4 KB) – Tile-Abfragen + AABB-Überlappung. Gitter-Codes:
  - solidAt:7, climbAt:12, onewayAt:16, overlap:20
- `core/controls.js` (77 Zeilen, 4.8 KB) – Eingabe: Steuerkreuz (Wischen/Multi-Touch), Tasten-Buttons (data-act), Tastatur, Maus (zum Testen). Liefert he
  - dpadUpJumps:10, actsAt:12, recompute:28, onTouch:37, init:47, keyActs:49, reset:69, poll:71
- `core/enemy.js` (51 Zeilen, 2.2 KB) – Gegner. Verhalten über data/enemies.js -> behavior ('walk' | 'fly'). Neues Verhalten: in "behaviors" ergänzen.
  - create:35, update:48
- `core/game.js` (240 Zeilen, 16.1 KB) – Hauptschleife und Spielablauf (Menü, Karte, Level starten, Tod/Respawn, Begleiter, Level-Abschluss).
  - init:6, reqWL:13, toggleMute:21, exitGame:23, currentLevelId:32, levelMusic:36, endPt:37, playtest:38, showTitle:39, openMap:54, startLevel:58, resetRun:64, restart:72, respawn:73, die:78, fall:79, pause:81, teamMenu:86, pauseMenu:98, fmt:109, complete:110, unlockCreature:136, persistNow:143, collectItems:146, updateEnemies:169, step:183, loop:227
- `core/level-manager.js` (164 Zeilen, 11.0 KB) – Lädt levels/*.js (laut level-list.js) und baut aus einer Leveldefinition ein Laufzeit-Level.
  - loadScript:7, loadAll:13, fill:19, placeMover:28, build:34, floorBelow:114, revealHidden:149, updateMovers:159
- `core/mechanics-extra.js` (101 Zeilen, 4.9 KB) – Zusatz-Mechaniken (Katalog: LEVEL_BAUKASTEN.md): Feuerbalken, Stalaktiten, Fels-Lawine, verborgene Blöcke, Run
  - sfx:6, fireBalls:9, updateBlocks:16, updateStals:30, stalRect:45, groundY:48, updateChases:53, boulderRect:66, update:68, hazardHit:73, onRespawn:88, onRune:94
- `core/mechanics.js` (104 Zeilen, 4.6 KB) – Spielmechaniken der Levelwelt: Bröckelblöcke, Tore + Druckplatten + Schlüssel, Flammenrohre, Warp-Röhren.
  - sfx:5, openGates:8, updatePlates:14, updateGateTimers:22, overlapsGroup:37, updateCrumble:44, ventState:69, ventRect:73, ventHit:74, pipeWarp:81, update:98
- `core/namespace.js` (13 Zeilen, 0.5 KB) – Globaler Namespace + zentrale Level-Schnittstelle (registerLevel).
- `core/options.js` (43 Zeilen, 2.6 KB) – Optionen: Musik, Lautstärke, Steuerung (Größe, Position, Transparenz). Wirkt sofort, gespeichert im Spielstand
  - st:7, apply:10, fill:16, init:20, open:33, close:37
- `core/overworld.js` (215 Zeilen, 13.6 KB) – Overworld-Karte: Knoten = Level, Kanten = Wege (ggf. durch Fähigkeiten blockiert). Daten: data/world-map.js
  - has:7, done:8, edgesOf:13, other:14, open:15, discovered:16, bfs:23, pathTo:35, refreshBar:40, init:44, tap:91, enter:100, openMap:102, close:110, clampC:112, update:118, makeDecor:134, rnd:136, near:137, drawObstacle:156, draw:164
- `core/physics.js` (37 Zeilen, 1.4 KB) – Achsenweise Bewegung + Tile-Kollision für jeden Körper {x,y,w,h,vx,vy}.
  - moveBody:4
- `core/player.js` (202 Zeilen, 11.6 KB) – Spielerfigur: Laufen, Springen (Coyote, Buffer, variable Höhe), Klettern (Ranken/Leitern), Eis, Förderband, Au
  - create:6, place:15, pwr:19, approach:20, sfx:21, breakAhead:24, climbAtBody:36, startClimb:37, popOut:45, climbStep:53, tileUnderFeet:67, inWind:74, waterZone:82, swimStep:89, update:96, hurt:185, tryDoubleJump:192, startDash:196
- `core/playtest.js` (40 Zeilen, 3.0 KB) – Playtest: Level aus dem Level-Editor (editor.html) direkt spielen. Quellen: playtest/playtest-levels.js (Ordne
  - list:6, secs:12, dice:18, play:23, toggle:24, menu:25, autostart:33
- `core/powers.js` (56 Zeilen, 3.0 KB) – Kräfte-System: Kerne (Drops) besiegter Gegner, Aufnehmen, Zeitlimit, Feuerbälle. Daten: data/powers.js
  - reset:5, onKill:7, grant:11, sfx:12, shoot:14, update:19, hudText:49, fireReady:53
- `core/renderer-extra.js` (138 Zeilen, 9.0 KB) – Zeichnen der Zusatz-Mechaniken (Platzhalter-Pixelart): Moos-Felswand, verborgene Blöcke, Feuerbalken, Stalakti
  - rect:5, disc:6, glow:7, tile:14, firebars:38, stals:48, boulders:63, fireflies:76, gateTimers:87, world:97, water:102, runeHud:117, overlay:126, rune:129
- `core/renderer.js` (404 Zeilen, 27.9 KB) – Zeichnen: nur einfache Formen (Platzhalter-Pixelart). Ganzzahlige Skalierung für scharfe Pixel.
  - init:7, resize:8, getView:15, begin:16, toView:17, R:18, rect:19, hills:21, background:28, darkAreas:41, covers:50, tileArt:51, tiles:97, plates:133, vents:140, winds:156, pipeArt:167, pipes:176, torchDraw:177, torches:183, crumbleGhosts:190, deepDark:200, hole:210, spikes:217, hiddenCover:228, creatureArt:255, pickDrawer:263, items:277, checkpoints:287, goal:294, movers:300, enemies:303, drops:325, player:339, draw:363, drawCreatureForSlot:374, fr:381
- `core/save.js` (65 Zeilen, 3.8 KB) – Savegame. Speicher-Schicht: window.appStorage (Desktop-Rahmen), sonst localStorage (Browser/Handy).
  - defaults:11, merge:25
- `core/sections.js` (30 Zeilen, 2.1 KB) – Abschnitts-System: setzt Start-Abschnitt + n zufällige Abschnitte + End-Abschnitt zu einem Leveldef zusammen (
  - rng:5, shift:6, assemble:10
- `core/ui.js` (114 Zeilen, 6.4 KB) – DOM-Oberfläche: HUD, Begleiter-Slots, Menüs, Banner, Stumm-Knopf, Vollbild, Export/Import-Hilfen.
  - init:6, setHud:17, setInGame:27, setMap:28, setMapBar:29, showScreen:32, hideScreen:41, startSlotAnim:42, tick:44, updateSlots:56, banner:79, updateMute:83, isPortrait:84, goFullscreen:85, downloadText:102, pickFile:106
## config/
- `config/audio-settings.js` (3 Zeilen, 0.2 KB) – Lautstärke (0..1). Musik und Effekte werden komplett im Browser erzeugt (keine Audiodateien nötig).
- `config/controls-settings.js` (16 Zeilen, 0.6 KB) – Tastatur-Belegung (Desktop-Test). Touch-Buttons stehen in index.html (data-act).
- `config/creature-settings.js` (6 Zeilen, 0.1 KB) – Allgemeine Begleiter-Regeln (Phase 2+). Kreaturen selbst: data/creatures.js
- `config/game-settings.js` (46 Zeilen, 2.6 KB) – Spielphysik, Spielergröße, Leben. Hier "Spielgefühl" anpassen.
- `config/graphics-settings.js` (9 Zeilen, 0.5 KB) – Darstellung: Sichthöhe, Kamera, Spielerfarben.
- `config/progression-settings.js` (8 Zeilen, 0.3 KB) – Fortschritt: Start-Bedingungen und Team-Regeln.
## data/
- `data/abilities.js` (29 Zeilen, 2.8 KB) – Fähigkeiten. activate(ctx, creature) beim Antippen des Slots; hold:true = wirkt, solange der Slot gehalten wir
- `data/biomes.js` (40 Zeilen, 3.6 KB) – Biome = Farbpaletten + Musik. Teilbereiche des Anfangsbioms: grassland_wood (Nord), _dry (Ost), _marsh (Süd).
- `data/creatures.js` (14 Zeilen, 1.0 KB) – Begleiter. ability -> data/abilities.js. Neue Kreatur: Eintrag hier + Item "c_<id>" in data/items.js + Level-B
- `data/enemies.js` (11 Zeilen, 1.1 KB) – Gegnertypen. behavior: 'walk' | 'hop' | 'fly' (siehe core/enemy.js). gives: Kraft, die der Kern des besiegten 
- `data/items.js` (25 Zeilen, 2.0 KB) – Sammelobjekte. collect: coins | gems | heal | maxhp | creature | moons | key | rune. persistent = wird im Save
- `data/music.js` (62 Zeilen, 6.2 KB) – Musik-Stücke (selbst komponiert, im 8-Bit-Mario-Klang). Stimmung orientiert an den Titelthemen von
- `data/powers.js` (12 Zeilen, 1.0 KB) – Kräfte: Besiegte Gegner hinterlassen einen Kern (Farbe der Kraft). Einsammeln = Kraft für kurze Zeit (wie Feue
- `data/world-map.js` (63 Zeilen, 5.3 KB) – Overworld-Karte des Anfangsbioms. Jeder Knoten = ein Level (Schlüssel = Level-ID). Nicht-linear: Knoten bilden
## tools/
- `tools/build.py` (70 Zeilen, 4.4 KB) – Erzeugt die Handy-/Offline-Dateien fuer GitHub Pages:
  - rd:11, wr:12, png:16, chunk:28
- `tools/gen_levels.py` (1116 Zeilen, 64.9 KB) – Erzeugt levels/level-001..018.js aus Bausteinen (Version 2: mehr Abwechslung, grosse Spielfigur).
  - ground:32, block:36, coins:40, arc:43, enemy:47, en_on:51, walker_kind:59, cp:63, maybe_cp:66, rnd:69, flat:72, gap:82, stones:85, pipes:94, stairs:103, hill:111, mountain:119, spikes_:129, spike_pit:133, platform_run:141, high_road:151, bridge:159, cave:169, cave_pit:187, lift_h:190, lift_v:197, spring_leap:205, spring_cache:213, dip:224, clouds:228, sky_road:239, sky_over_pit:247, underground:263, bounce_chain:296, rolling:308, climb_cliff:322, vine_net:334, ice_run:345, belt_run:359, belt_pit:366, crumble_bridge:373, crumble_stairs:381, wind_cliff:391, wind_pit:401, vent_run:411 … (+64)
- `tools/map_level.js` (18 Zeilen, 1.7 KB) – Textansicht eines Levels: node tools/map_level.js level-004 80 110   (Spalten von..bis)
- `tools/validate_levels.js` (215 Zeilen, 13.0 KB) – Prueft alle Level mit der ECHTEN Spielphysik (core/physics.js, core/player.js):
  - touch:64, add:80, reset:92, resetHang:93, step:94, landed:95, climbHere:96, addHang:97, settle:98
- `tools/wiki.py` (40 Zeilen, 2.2 KB) – Erzeugt wiki/SYMBOLS.md: Dateiverzeichnis mit Zweck, Groesse und Funktionen (mit Zeilennummern).
  - purpose:10
## css/
- `css/style.css` (138 Zeilen, 7.7 KB) – Werden von den Optionen gesetzt (core/options.js)

## Sonstige
- `index.html` (Skript-Ladereihenfolge!), `sw.js`/`manifest.webmanifest`/Icons (von tools/build.py erzeugt), `levels/` (vom Generator erzeugt, nie lesen)
