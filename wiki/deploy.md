# GitHub, Handy, Build
- Repo `https://github.com/Hannes77a/Vigoria`, Live `https://hannes77a.github.io/Vigoria/` (Branch main, Wurzel). Nach jeder Änderung: `git add .` / `git commit -m "…"` / `git push` (Git Windows: `C:\Program Files\Git\bin\git.exe`, in PowerShell zuerst PATH ergänzen).
- `python3 tools/build.py`: erzeugt `manifest.webmanifest`, Icons, `sw.js` (Offline-Liste; Netzwerk zuerst, damit Updates ankommen). Nach neuen/umbenannten Dateien ausführen. `--einzeldatei` schreibt `Vigoria.html` (nur auf Wunsch).
- Notwendig fürs Spiel: `index.html, css/, core/, config/, data/, levels/, manifest, sw.js, icon-*.png`. Nur Entwicklung: `tools/, *.md, wiki/`.
- Neue Skripte: in `index.html` eintragen. Handy: Chrome, Vollbild, Landscape; Spielstand bleibt bei Updates erhalten.
