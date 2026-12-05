# CHANGELOG (neueste oben; kurz halten – spart der KI das Durchsuchen des Codes)
## 2026-12 (Vielfalt-Update)
- Neue Geschick-Mechaniken: Wandsprung-Kamin, Wasser/Schwimmen, Tauchgang, Feuerbalken, Kreisbahn-Plattformen, Stalaktiten, Lawine/Flucht (siehe LEVEL_BAUKASTEN.md).
- Geheimnisse überarbeitet und ergänzt (Details nur in wiki/SPOILER-geheimnisse.md): neue Sorten, dezente Hinweise, mehr Abwechslung pro Level.
- Level 001–018 neu verteilt: jedes Level 2–3 Geschick- + 1–2 Entdecken-Mechaniken, neue Mechaniken in allen Biomen. Layouts ändern sich (Seeds), alle 18 bestehen den Validator.
- Neue Dateien: `core/mechanics-extra.js`, `core/renderer-extra.js`, `tools/wiki.py`, `wiki/*`. Neue Tiles 15–17, Item `rune`, Töne `splash`/`bump`.
- Validator: Kamin→Rankenschacht, Kreisbahn→Spur, Runen-Tor; Schwimmen läuft in der echten Physik.

- Level-Editor (editor.html) + Playtest-Menü (core/playtest.js, playtest/); Save.beginPlaytest/endPlaytest.

- Nebelland: 6 neue Begleiter + Fähigkeiten, Level 019–024, Biome frost/ember/glowwood, Karte erweitert (Tore zählen als durchschritten), Team-Menü.
