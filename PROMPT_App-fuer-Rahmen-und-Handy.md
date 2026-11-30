# Copy&Paste-Prompt: HTML-App für Desktop-Rahmen UND Handy

(Vorlage für künftige Apps. Unten die Datei anhängen oder einfügen. Ersetzt den bisherigen Rahmen-Prompt.)

---

Ich nutze meine HTML-App in drei Umgebungen:
A) in einem Desktop-Rahmen (Electron, Windows), der `window.appStorage` bereitstellt,
B) in einem normalen Browser am PC,
C) auf dem Handy (Chrome auf Android), entweder als gehostete Seite ("Zum Startbildschirm hinzufügen") oder als heruntergeladene Einzeldatei.
Bitte stelle die angehängte App so um, dass sie in allen drei Umgebungen funktioniert.

SCHNITTSTELLE DES RAHMENS (alles asynchron, nur in Umgebung A vorhanden):
- `await window.appStorage.load(key)` gibt den gespeicherten Wert (geparstes JSON) oder `null` zurück.
- `await window.appStorage.save(key, value)` speichert einen JSON-fähigen Wert als Datei `<key>.json` und gibt `true`/`false` zurück.
- `await window.appStorage.pfad()` gibt den Speicherordner zurück (nur zur Anzeige).

SPEICHERN:
1. Eine einzige Speicher-Schicht am Anfang des Skripts:
   const store = window.appStorage || { load: async k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }, save: async (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } } };
   Der localStorage-Fallback gilt NUR, wenn `window.appStorage` fehlt (Umgebungen B und C). Im Rahmen darf localStorage nie benutzt werden.
2. NIEMALS in beide Speicher schreiben (kein Spiegeln, keine zweite Kopie).
3. Ersetze ALLE Zugriffe auf localStorage, sessionStorage und Cookies für Nutzerdaten durch `store.load` und `store.save`. Liste am Ende auf, was du ersetzt hast. Danach darf `localStorage` nur noch in der Zeile aus Regel 1 vorkommen.
4. Asynchron: Beim Start zuerst alle Daten mit `await` laden, dann erst die Oberfläche aufbauen. Alle laden/speichernden Funktionen werden `async`, Aufrufer verwenden `await`.
5. Nach jeder Änderung sofort speichern (bei schnellen Änderungen, z. B. Tippen, mit ca. 300 ms Verzögerung). Zusätzlich beim Verlassen der Seite (`pagehide`) speichern. Kein Datenverlust beim Schließen.
6. Wenige Schlüssel, die zusammengehörige Daten bündeln (z. B. "eintraege", "einstellungen"). Schlüsselnamen nur aus Buchstaben, Zahlen, Bindestrich, Unterstrich.
7. Keine Nutzerdaten fest einbauen. Die Datei enthält nur Code und Standardwerte.
8. Binärdaten (Bilder, MP3s, Datei-Handles, Blobs, IndexedDB) NICHT stillschweigend umbauen. Sag mir, was die App dort macht, und frag nach, bevor du etwas änderst.

HANDY-TAUGLICHKEIT (neu):
9. EINE einzige, in sich geschlossene .html-Datei: CSS, JavaScript und kleine Bilder/Icons (als data:-URI oder Inline-SVG) stehen IN der Datei. Keine relativen Verweise auf andere Dateien (kein `<script src="app.js">`, kein `<link href="style.css">`), weil Google Drive und manche Dateimanager nur diese eine Datei öffnen. Wenn die App aus mehreren Dateien besteht (Spiel mit vielen Level-Dateien o. Ä.): zusätzlich ein kleines Build-Skript (Python) liefern, das alles zu einer Datei zusammenbaut, und mir den Befehl dazu nennen.
10. Komplett offline: keine externen Skripte, Schriftarten, Stylesheets, Bilder oder API-Aufrufe (CDN, Google Fonts). Solche Stellen auflisten und durch lokale Lösungen oder System-Schriftarten ersetzen.
11. Handy-Layout: `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`, flexibles Layout ohne horizontales Scrollen, Bedienelemente mind. 44 px groß, nichts darf nur per Hover/Rechtsklick funktionieren, Pointer-/Touch-Ereignisse statt nur Maus, `100dvh` statt `100vh`, Sicherheitsabstände (`env(safe-area-inset-*)`). Bei Spielen/Vollbild-Apps: Zoomen und Scrollen per Touch verhindern (`touch-action: none`), Querformat-Hinweis falls nötig.
12. Datei-Download und Datei-Auswahl müssen auf dem Handy funktionieren (`<a download>` bzw. `<input type="file">`), keine Funktionen, die nur Electron/Node können, ohne Fallback.
13. Export/Import ist PFLICHT (nicht optional): zwei Knöpfe "Daten exportieren" / "Daten importieren". Sie sichern/laden alle Schlüssel als eine JSON-Datei. So kann ich Daten zwischen PC, Rahmen und Handy übertragen, denn jede Umgebung hat einen eigenen Speicher.
14. Ändere sonst nichts: Design, Funktionen, Texte und Bedienung bleiben gleich. Keine neuen Features (außer den Knöpfen aus Regel 13).

AUSGABE:
- Die komplette, lauffähige Datei (nicht nur Ausschnitte).
- Danach eine kurze Prüfliste: (a) alle Stellen, an denen gespeichert/geladen wird, (b) Bestätigung, dass localStorage nur noch im Fallback vorkommt, (c) gefundene externe Abhängigkeiten und was du daraus gemacht hast, (d) verwendete Schlüsselnamen, (e) Bestätigung, dass die Datei ohne weitere Dateien läuft, (f) Dinge, die du auf dem Handy nicht prüfen konntest.
- Ein Satz, wie ich die Datei aufs Handy bringe (Download aus Drive und mit Chrome öffnen, oder hosten und "Zum Startbildschirm hinzufügen").
