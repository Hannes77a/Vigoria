# Monsterbound auf dem Handy starten

Warum es bisher nicht ging: Google Drive öffnet nur die eine HTML-Datei und findet die Dateien daneben (css/, core/, levels/ …) nicht.
Es erschien deshalb eine Seite ohne Design und ohne Skripte (weißer Schirm, nackte Knöpfe). Die `.lnk`-Datei ist eine Windows-Verknüpfung und
lässt sich auf Android nicht ausführen (daher "mit ZIP öffnen").

## Weg A (empfohlen): Hosting + Startbildschirm
Kostenlos und ohne Credits mit GitHub Pages, siehe `HOSTING_UPDATES.md`. Kurzfassung:
1. Den Inhalt des Ordners `monsterbound` in ein GitHub-Repository hochladen und Pages aktivieren. Du bekommst einen Link.
2. Link in Chrome auf dem Handy öffnen. Menü ⋮ → "App installieren" / "Zum Startbildschirm hinzufügen".
3. Von dort starten: Vollbild, Querformat, läuft danach auch offline.

## Weg B: Einzeldatei
1. `Monsterbound.html` aus Drive aufs Handy **herunterladen** (nicht in der Drive-Vorschau öffnen).
2. In der Dateien-App antippen und mit Chrome öffnen.
Einschränkung: Bei Dateien aus dem Speicher kann Chrome den Spielstand je nach Handy nicht zuverlässig behalten. Dann lieber Weg A.

## Spielstand zwischen PC und Handy
Titelmenü → "Daten sichern" (speichert eine JSON-Datei) und auf dem anderen Gerät "Daten laden".
