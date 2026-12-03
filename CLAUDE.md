# Vigoria — Claude Code Instructions

## GitHub Pages
- Repo: https://github.com/Hannes77a/Vigoria
- Live site: https://hannes77a.github.io/Vigoria/
- Branch: main (root)

## Git Workflow
After every change, commit and push:
```
git add .
git commit -m "Beschreibung der Änderung"
git push
```

Git binary path: `C:\Program Files\Git\bin\git.exe`  
In PowerShell, add to PATH first:
```
$env:PATH = $env:PATH + ";C:\Program Files\Git\bin;C:\Program Files\Git\cmd"
```

## Project
Vigoria: Browser-Spiel (HTML/CSS/JS, keine Module), Einstieg `index.html`, Namensraum `VG`. Gespielt wird über GitHub Pages. Aufbau: `PROJECT_STRUCTURE.md`.

## Level bauen (wichtig)
Vor JEDEM neuen Level (oder größeren Level-Umbau):
1. `LEVEL_BAUKASTEN.md` lesen (Katalog aller Mechaniken, Fairness-Regeln, Matrix der bisherigen Nutzung).
2. `python3 tools/gen_levels.py --vorschlag <biom> <schwierigkeit>` ausführen und daraus 1–3 Geschick- und 1–2 Entdecken-Mechaniken wählen (nie alles in einem Level, Hauptmechanik soll sich vom Vorgänger-Level unterscheiden).
3. Level im Generator mit `make(..., skill=[...], disc=[...])` anlegen, dann: `python3 tools/gen_levels.py` → `node tools/validate_levels.js` (muss "ALLE OK" zeigen) → `python3 tools/build.py` → commit + push.
4. Neue Mechaniken zuerst im Katalog (`LEVEL_BAUKASTEN.md` + `VARIETY` in `tools/gen_levels.py`) ergänzen, dann Engine und Validator.
Level-Dateien in `levels/` werden vom Generator erzeugt; nicht von Hand ändern, ohne den Generator danach zu ignorieren.

## Wichtige Entwurfsentscheidungen (Kurzfassung)
- Spielfigur waagerecht fest bei 40 % der Bildschirmbreite; Karte rundum scrollbar; Gegner geben Kräfte (siehe `PROJECT_STRUCTURE.md`, Abschnitte "Kräfte" und "Kamera, Karte, Steuerkreuz").
- Prüfen nach Code-Änderungen: Syntax aller `core/ data/ config/`-Dateien, `node tools/validate_levels.js` (dauert mehrere Minuten, einzelne Level: `node tools/validate_levels.js level-011`), `python3 tools/build.py`.
