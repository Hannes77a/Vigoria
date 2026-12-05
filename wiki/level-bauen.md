# Level bauen / umbauen
1. `LEVEL_BAUKASTEN.md` lesen (Katalog, Fairness-Regeln; die Matrix zeigt, was wo benutzt wurde).
2. `python3 tools/gen_levels.py --vorschlag <biom> <schwierigkeit 0..1>` → 1–3 Geschick- + 1–2 Entdecken-Mechaniken wählen (nie alles; Hauptmechanik ≠ Vorgänger-Level). Biome: `grassland, grassland_wood, grassland_dry, grassland_marsh, sky, cave, ruins, night`.
3. In `tools/gen_levels.py` anlegen: `make(id, name, biom, musik, seed, länge, schwierigkeit, gegner, pool, secrets, features, skill=[...], disc=[...])` (Beispiele: Level 001–010 dort). Handgebaute Level (011–018) rufen Bausteine direkt auf (`L.water_pool(14,4)`, `apply_variety`).
4. ID in der Levelliste ergibt sich automatisch; Knoten + Kante in `data/world-map.js` ergänzen (siehe `karte-fortschritt.md`).
5. Prüfen: `python3 tools/gen_levels.py` → `node tools/validate_levels.js level-0XX` (muss „ALLE OK“ melden, Level 011–013 brauchen ihre Fähigkeit) → `python3 tools/build.py`.
Regeln: Durchgänge ≥ 2 Tiles; Hauptweg + alle Sammelobjekte ohne Fähigkeit schaffbar (außer 011–013); keine Textlösungshinweise; Fahnen sind immer echte Speicherpunkte; Höhe 24, Boden-Oberkante Zeile 14; Gating nur über ganze Level.
Geheimnisse: Details nur in `SPOILER-geheimnisse.md`.
Hinweis: Änderungen am Generator (neue Zufallsaufrufe) verändern die Level-Layouts ab dieser Stelle (Seeds). Spielstände bleiben gültig.
