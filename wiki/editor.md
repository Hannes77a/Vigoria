# Level-Editor + Playtest
- `editor.html` (Projektwurzel, eine Datei): Bausteine für ALLE Leveldaten-Felder (siehe levelformat.md), Inspektor, Undo, Zoom. Liest Physik/Items/Gegner/Biome/Musik aus config/ und data/, wenn im Projektordner geöffnet (sonst eingebaute Kopie).
- Hilfen (orange, nie exportiert): Höhen-Klotz, Weiten-Klotz, Reichweiten-Bogen für Normal/Doppel/Feder/Gleiten/Rammstoß; Werte werden aus config/game-settings.js simuliert.
- Speichern → localStorage `vigoria_playtest_levels_v1` (gleicher Browser wie das Spiel) und optional `playtest/playtest-levels.js` (Ordner verbinden oder Datei laden). Für das Handy: Datei ins Repo (playtest/) legen.
- Spiel: `core/playtest.js` (Menü „Playtest“, Fähigkeiten an/aus), Spielstand wird währenddessen nicht gespeichert (`Save.beginPlaytest/endPlaytest`). Direktstart: `index.html?playtest=<id>&x=&y=`.
