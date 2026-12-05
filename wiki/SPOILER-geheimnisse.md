# SPOILER – Geheimnisse in Vigoria (nur für Arbeit an Geheimnissen öffnen!)
Hannes will sich überraschen lassen. **Im Chat nie verraten, wo/wie etwas versteckt ist** – nur "überarbeitet/ergänzt". Diese Datei ist für die KI.

## Grundsätze für Geheimnisse
- Immer ohne Fähigkeit erreichbar (Validator prüft das). Keine Texthinweise; nur Optik/Klang (Münzspuren mit Lücke, Glitzern, Glühwürmchen).
- Pro Level mehrere **verschiedene** Sorten, nie dieselbe Sorte zweimal direkt nacheinander. Mondsteine (öffnen Geheimlevel) bleiben in den Leveln 011, 012, 014, 016 erhalten.
- Neue Geheimnisse hier eintragen (Sorte, Baustein, Hinweis, Belohnung), dann im Generator als `disc`-Mechanik registrieren.

## Bestehende Sorten (Generator-Bausteine)
| Sorte | Baustein | Hinweis für Spieler | Belohnung |
|---|---|---|---|
| Tarnerde-Hütte | `hut`, `S_hut` | Block mit Münzen, wird beim Hineinlaufen aufgedeckt; manchmal Glühwürmchen darüber (35 %) | Gem/Herz/Mond/Rune |
| Abgrund-Tunnel | `secret_pit`, `S_pit` | flacher Abgrund, getarnter Tunnel in der Wand; manchmal Glühwürmchen (50 %) | Gem/Herz/Mond/Rune |
| Feder-Cache | `spring_cache` | Mulde mit Feder, hohe Plattform | Gem/Herz/Mond/Rune |
| Block-Turm | `gem_tower` | Blocktreppe | Gem/Rune |
| Druckplatte + Schatzhaus | `plate_vault` | Platte in Tarnerde, Schatz durch Gitter sichtbar | Gem |
| Schlüssel + Schatzhaus | `key_vault` | Schlüssel in Tarnerde | Herz |
| Schlosstor | `lock_gate` | Schlüssel sichtbar oben (Ranke) | Weg |
| Warp-Röhren | `pipe_sky`, `pipe_vault` | Glitzern über der Röhre | Himmel/Kammer |
| Rammstoß-Wand | `dash_vault`, `secretWalls` | feine Risse (nur in Fähigkeits-Level 013) | Gem |

## Neue Sorten (Dez 2026)
- **Verborgene Blöcke** (`block_secret` → `hidden_blocks`, Daten `blocks [x,y,item]`): Münzreihe in 3 Tiles Höhe mit Lücke; in der Lücke sitzt ein unsichtbarer Block (Tile 16). Von unten dagegenspringen → wird zum goldenen festen Block, Inhalt (Gem/Herz, bei 2 Blöcken Herz/Münze) fällt heraus. Dezentes Glitzern am Block alle ~4 s, manchmal Glühwürmchen.
- **Zeit-Tor** (`timer_vault`, `plates [x,y,farbe,sekunden]`): sichtbare Platte öffnet ein Tor nur 7 s. Im Schatzraum liegt eine zweite Platte, die es wieder öffnet (kein Einsperren). Beim Schließen blinkt der Torrahmen.
- **Runen-Rätsel** (`rune_gate` → `rune_holders`, Item `rune`, Tor-Farbe `rune`/lila): 3 Runensteine in 3 verschiedenen Verstecken (Hütte/Tunnel/Feder/Turm, zufällig), am Levelende ein lila Tor mit Schatz. Nach der ersten Rune erscheinen oben 3 Rauten (HUD) als einziger Hinweis. In Level 016 sind die 3 Runen in den ersten drei Höhlen-Verstecken.
- **Wasser-Geheimgang** (`water_pool(..., tunnel=True)`): Münzspur am Beckenboden endet an der Ausgangswand; dahinter ein Tarnerde-Gang mit Belohnung (Level 012 Herz). Manchmal Glühwürmchen unter Wasser.
- **Glühwürmchen** (`fireflies [x,y,n]`): rein optischer Hinweis, nur bei einem Teil der Verstecke (nie bei allen).

## Matrix: welches Level enthält welche der neuen Sorten (automatisch von `python3 tools/gen_levels.py` erzeugt)
<!-- MATRIX START -->
| Level | Zeit-Tore | Verborgene Blöcke | Runen | Wasser-Geheimgang | Glühwürmchen |
|---|---|---|---|---|---|
| 001 Wiesenpfad |  | x |  |  | x |
| 002 Blumenhang | x |  |  |  | x |
| 003 Birkenpfad |  | x |  |  |  |
| 004 Hoppels Hügel |  |  |  |  | x |
| 005 Trockenwiese |  | x |  |  | x |
| 006 Staubweg | x |  |  |  | x |
| 007 Flatters Klippe |  | x |  |  | x |
| 008 Schilfufer |  |  |  |  | x |
| 009 Moorpfad |  |  | x |  | x |
| 010 Brockis Grotte |  |  |  |  | x |
| 011 Hochplateau |  | x |  |  |  |
| 012 Windschlucht |  |  |  | x | x |
| 013 Felsenkammer | x |  |  |  |  |
| 014 Pilzhain |  | x |  |  | x |
| 019 Frostpfad |  |  |  |  | x |
| 020 Kängis Gipfel |  |  |  |  |  |
| 021 Aschepfad |  |  |  |  | x |
| 022 Funkas Schlund | x |  |  |  |  |
| 023 Glimmerhain |  |  |  |  | x |
| 024 Schildis Teich |  | x | x |  | x |
| 015 Wolkenreich |  | x |  |  | x |
| 016 Kristallhöhle |  | x | x |  | x |
| 017 Alte Schmiede |  |  | x |  | x |
| 018 Mondgarten |  | x |  |  | x |
| **Summe** | 4 | 10 | 4 | 1 | 19 |
<!-- MATRIX ENDE -->
