# Monsterbound dauerhaft aufs Handy – ohne Netlify-Credits, mit regelmäßigen Updates

## Empfehlung: GitHub Pages (kostenlos, keine Credits, keine Deploy-Zähler)
Einmal einrichten (am PC, ca. 10 Minuten):
1. Kostenloses Konto auf github.com anlegen. Oben rechts "+" → "New repository". Name z. B. `monsterbound`, "Public", anlegen.
2. Im Repository "uploading an existing file" / "Add file → Upload files". Den **Inhalt** des entpackten Ordners `monsterbound` hineinziehen
   (index.html, core, config, data, levels, css, assets, sw.js, manifest.webmanifest, icon-*.png). Den Ordner `tools` und die .md-Dateien brauchst du dort nicht. "Commit changes".
3. Repository → Settings → Pages → "Deploy from a branch" → Branch `main`, Ordner `/ (root)` → Save.
4. Nach ca. 1 Minute steht dort dein Link: `https://DEINNAME.github.io/monsterbound/`.
5. Auf dem Pixel in Chrome öffnen → Menü ⋮ → "App installieren" bzw. "Zum Startbildschirm hinzufügen". Danach startet das Spiel wie eine App: Vollbild, Querformat, läuft auch offline.

Updates (neue Level usw.), jedes Mal ohne Kosten:
- Neue/geänderte Dateien auf github.com im Repository hochladen ("Add file → Upload files", gleiche Dateinamen überschreiben).
  Bei neuen Leveln: die neue `levels/level-0XX.js`, die geänderte `levels/level-list.js` und `data/world-map.js` hochladen.
- Nach ca. 1 Minute ist die neue Version online. Die App auf dem Handy holt sie beim nächsten Start mit Internet automatisch (einmal komplett schließen und neu öffnen).
- Dein Spielstand bleibt erhalten, er liegt auf dem Handy.

## Alternative ganz ohne Hosting: Level-Pakete über Google Drive
Für reine Inhalts-Updates (neue Level, Gegner, Karten-Knoten) gibt es Level-Pakete:
1. Ich erstelle dir statt des ganzen Spiels nur eine kleine Datei, z. B. `pack-wald.js`.
2. In Drive speichern, aufs Handy laden (Download).
3. Im Spiel: Optionen → "Level-Paket laden" → Datei wählen. Fertig, das Paket wird dauerhaft im Spielstand-Speicher abgelegt und bei jedem Start geladen.
Voraussetzung: Das Spiel selbst läuft an einem Ort mit **verlässlichem Speicher** (GitHub-Pages-App oben). Bei der losen `Monsterbound.html` aus dem Download-Ordner kann Chrome den Speicher je nach Handy nicht behalten, dann gehen auch Spielstand und Pakete verloren.
Pakete führen Programmcode aus: nur Dateien laden, die du selbst oder ich erstellt habe.

## Was ich dir bei künftigen Updates am günstigsten liefere
- Neue Level/Inhalte: ein kleines Level-Paket oder nur die geänderten Dateien (spart auch KI-Aufwand).
- Größere Spieländerungen: die geänderten Dateien einzeln; nur bei Bedarf das ganze ZIP.
