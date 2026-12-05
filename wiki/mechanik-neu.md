# Neue Mechanik / Gegner / Item hinzufügen (Checkliste)
Reihenfolge, damit nichts vergessen wird (alle Pfade relativ zum Projekt):
1. **Katalog**: `LEVEL_BAUKASTEN.md` (Beschreibung, Leveldaten-Feld, Biome) – bei Geheimnissen stattdessen `wiki/SPOILER-geheimnisse.md`.
2. **Konstanten**: `config/game-settings.js` (`physics` für Figur, `mech` für Welt).
3. **Daten laden**: `core/level-manager.js` `build()` – neues Feld aus `def.xyz` in Laufzeitstrukturen umwandeln (Tile-Codes: `core/collision.js`, `SOLID`-Liste!).
4. **Verhalten**: wirkt es auf die Figur → `core/player.js` (läuft automatisch im Validator mit). Reine Welt/Gefahr → `core/mechanics-extra.js` (`update`, `hazardHit`, `onRespawn`) und Aufruf in `core/game.js` `step()`.
5. **Zeichnen**: `core/renderer-extra.js` (`tile`, `world` = hinter der Figur, `overlay` = davor); Item-Aussehen in `pickDrawer` (renderer.js).
6. **Töne**: `core/audio.js` Tabelle `SFX`.
7. **Generator**: Baustein-Methode in `class Lv` (`tools/gen_levels.py`), neue Liste im `__init__`, Feldname in `js()` (Schlüsselliste), Eintrag in `VARIETY`, Matrix-Familie in `FAMILIES`.
8. **Validator** (`tools/validate_levels.js`): Wirkt es auf Erreichbarkeit? Physik der Figur ist automatisch drin. Sonst in `prepare()` auf Bekanntes abbilden (Kamin → Rankenschacht, Kreisbahn → One-Way-Spur); Schaden ignoriert der Validator.
9. Test: kleiner Node-Bot (siehe `tools/validate_levels.js` Kopf, vm-Kontext) oder `node tools/validate_levels.js levelXXX`; danach `build.py`, `wiki.py`, CHANGELOG.
Neues Skript in `core/` → in `index.html` eintragen (Reihenfolge!) und `tools/build.py` ausführen (Offline-Liste).
Neuer Gegner: `data/enemies.js` (`behavior` aus `core/enemy.js`). Neues Item: `data/items.js` (`collect: {...}`) + Verhalten in `collectItems` (game.js). Neues Biom: `data/biomes.js` + Karte.
