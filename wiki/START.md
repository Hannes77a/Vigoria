# VIGORIA – START (zuerst und NUR diese Datei lesen, ~1 Min)
HTML5-Handyspiel (2D-Metroidvania, Landscape), reines JS ohne Module, Namensraum `VG`, gespielt über GitHub Pages. Besitzer: Hannes (Deutsch, Handy-Spieler, will sich bei Geheimnissen überraschen lassen).

## Goldene Regeln (Token sparen)
1. **Nicht das ganze ZIP lesen.** Erst `ls`, dann diese Datei, dann nur die Themenseite aus der Tabelle. Für Code: `wiki/SYMBOLS.md` (Funktionen + Zeilen) und gezielt `sed -n 120,160p core/player.js` / `grep -n`.
2. **`levels/*.js` nie öffnen** (vom Generator erzeugt). Level ändern = `tools/gen_levels.py` ändern.
3. **`wiki/SPOILER-geheimnisse.md` nur öffnen, wenn es um Geheimnisse geht – und dem Nutzer nie etwas daraus verraten.**
4. Fertig-Checkliste immer: `python3 tools/gen_levels.py` (nur falls Level betroffen) → `node tools/validate_levels.js levelXXX` (nur betroffene; alle 18 dauern ~15 Min) → `python3 tools/build.py` → `python3 tools/wiki.py` → Eintrag in `wiki/CHANGELOG.md`.
5. Ausgabe: **nur geänderte Dateien** als `Vigoria-patch.zip` (gleiche Ordnerstruktur) liefern, nicht das ganze Projekt.

## Aufgabe → Seite
| Aufgabe | Lies |
|---|---|
| Neues Level / Level umbauen | `level-bauen.md` (+ `../LEVEL_BAUKASTEN.md` Katalog) |
| Neue Mechanik, neuer Gegner, neues Item | `mechanik-neu.md` |
| Leveldaten-Felder, Tile-Codes | `levelformat.md` |
| Steuerung, Optionen, Kamera, Spielgefühl, Physik-Werte | `spielgefuehl.md` |
| Karte, Fortschritt, Begleiter, Kräfte, Speichern | `karte-fortschritt.md` |
| Musik, Effekte | `musik.md` |
| GitHub, Handy, Service Worker, Build | `deploy.md` |
| Level-Editor, Playtest | `editor.md` |
| Geheimnisse (Spoiler!) | `SPOILER-geheimnisse.md` |
| Wo steht welche Funktion? | `SYMBOLS.md` |
| Was wurde zuletzt geändert? | `CHANGELOG.md` |
| Kopiervorlagen für neue Chats (für Hannes) | `PROMPTS.md` |

## Architektur in 8 Zeilen
- `index.html` lädt alle Skripte in fester Reihenfolge (neue Datei dort eintragen!). Spielschleife `core/game.js`, Figur `core/player.js` (+Wasser, Wandsprung), Weltmechaniken `core/mechanics.js` + `core/mechanics-extra.js`, Zeichnen `core/renderer.js` + `core/renderer-extra.js`.
- Level = Daten (`levels/level-0XX.js`, `VG.registerLevel`), gebaut aus Bausteinen in `tools/gen_levels.py`; Mechanik-Katalog `VARIETY` dort + `LEVEL_BAUKASTEN.md`.
- Daten/Konfig getrennt: `data/` (Biome, Items, Gegner, Begleiter, Karte, Musik), `config/` (Physik, Grafik, Tasten).
- Prüfung: `tools/validate_levels.js` simuliert die echte Physik (Erreichbarkeit mit/ohne Fähigkeit).
- Gating nur über ganze Level auf der Karte, nie innerhalb eines Levels.
