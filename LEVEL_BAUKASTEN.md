# Vigoria – Level-Baukasten (Mechanik-Katalog)

**Zweck:** Alle Mechaniken, die ein Level bestimmen und vielfältig machen können, an einem Ort. Jedes neue Level greift darauf zurück.
**Grundregel:** Nie alles in jedem Level. Pro Level **1–3 Geschick-Mechaniken** (Hauptweg) + **1–2 Entdecken-Mechaniken** (Nebenwege/Geheimnisse). Aufeinanderfolgende Level sollen sich in ihren Hauptmechaniken unterscheiden.

## Ablauf bei jedem NEUEN Level
1. Diese Datei lesen und die Matrix unten ansehen (welche Mechanik wurde wie oft/wo benutzt?).
2. Vorschlag holen: `python3 tools/gen_levels.py --vorschlag <biom> <schwierigkeit 0..1>` (listet passende, bisher selten genutzte Mechaniken zuerst).
3. 1–3 Geschick + 1–2 Entdecken auswählen, passend zu Biom und Thema des Levels. Die Hauptmechanik gibt dem Level seinen Charakter (z. B. „Windschlucht" → Aufwind).
4. Im Generator eintragen: `make(..., skill=['wind_cliff', 'vine_net'], disc=['key_vault'])` (Namen aus `VARIETY` in `tools/gen_levels.py`). Bei handgebauten Leveln die Bausteine direkt aufrufen (`L.wind_cliff(8)` usw.).
5. `python3 tools/gen_levels.py` → `node tools/validate_levels.js` (muss „ALLE OK" melden) → `python3 tools/build.py` → committen/pushen.
6. Neue Mechanik erfunden? Zuerst hier im Katalog eintragen (Beschreibung, Leveldaten-Feld, Biome), dann in `VARIETY` registrieren, dann Engine/Validator ergänzen.

## Fairness-Regeln (gelten für alle Mechaniken)
- Hauptweg und alle Sammelobjekte ohne Fähigkeit schaffbar (außer den Fähigkeiten-Leveln 11–13). Der Validator erzwingt das, auch für Tore (Schlüssel/Platte muss erreichbar sein).
- Keine Lösungshinweise als Text. Hinweise nur durch Optik: Münzspuren, durch Gitter sichtbarer Schatz, Glitzern über Warp-Röhren, Funken vor Feuer.
- Durchgänge mindestens 2 Tiles hoch. Hauptweg-Hindernisse (Wände) müssen höher als ein Sprung (> 3 Tiles) sein, wenn sie nur mit der Mechanik überwunden werden sollen.
- Gefahren nie in „tiefer Dunkelheit" (keine Stacheln/Flammen dort). Gegner dort sparsam.
- Flammen: Aus-Phase mindestens 1,5 s. Bröckelblöcke: Plattformen ≥ 3 breit, Lücken ≤ 2–3 Tiles.
- Eine Mechanik darf einmal pro Level mehrfach vorkommen, aber nicht als einziger Inhalt. Neue Mechanik erst in leichter Form einführen (kurz, mit Sicherheitsnetz), später steigern.
- Thematisch passend: Eis nur in Kälte-/Kristall-/Nachtbiomen, Förderbänder in Trockenland/Moor/Höhle/Ruinen/Nacht, Flammen in Trockenland/Moor/Höhle/Ruinen/Nacht. Ranken in grünen Biomen, Leitern in Trockenland/Moor/Höhle/Ruinen.

## Geschick (Hauptweg)
| Name im Katalog | Verhalten | Leveldaten-Feld | Biome |
|---|---|---|---|
| `climb_cliff` | Felswand (5–7 Tiles) mit Ranke/Leiter daneben. Hoch/Runter am Steuerkreuz greift zu, Absprung mit Sprungtaste, oben hüpft die Figur selbst auf die Kante. | `climb [x,y,w,h,'vine'\|'ladder']` | alle |
| `vine_net` | Rankennetz über einem Abgrund: hineinspringen/-fallen, Hoch halten, seitlich hangeln. | `climb` | grün, Moor, Nacht, Himmel |
| `ice_run` | Eisbahn mit Lücken: kaum Halt, langes Rutschen. | `ice [x,y,w,h=1]` | Himmel, Höhle, Nacht, Ruinen |
| `belt_run` | Förderband-Boden schiebt die Figur (mit oder gegen die Laufrichtung). | `belts [x,y,w,-1\|1]` | Trockenland, Moor, Höhle, Ruinen, Nacht |
| `belt_pit` | Zwei schwebende Förderbänder über einem Abgrund. | `belts` | wie oben |
| `crumble_bridge` | Brücke aus Bröckelblöcken: stürzen 0,7 s nach Betreten ein, kommen nach 3,2 s wieder. | `crumble [x,y,w,h=1]` | alle |
| `crumble_stairs` | Aufsteigende Bröckelstufen zu einer hohen Kante. | `crumble` | alle |
| `wind_cliff` | Aufwind-Säule vor einer hohen Felswand: hineinstellen, tragen lassen, oben auf die Kante steuern. | `winds [x,y,w,h]` | alle |
| `wind_pit` | Im Abgrund steigt Aufwind: hineinfallen und zur höheren Kante steuern. | `winds` | alle |
| `vent_run` | Flammenrohre im Takt (Funken = Warnung, dann Feuer). Timing statt Kraft. | `vents [x,y,h,periode,phase]` | Trockenland, Moor, Höhle, Ruinen, Nacht |

## Entdecken (Nebenwege, Geheimnisse)
| Name im Katalog | Verhalten | Leveldaten-Feld | Biome |
|---|---|---|---|
| `plate_vault` | Druckplatte in einer Tarnerde-Hütte (früh im Level) öffnet später ein Schatzhaus mit Tor. Der Schatz ist durch die Gitter sichtbar. | `plates [x,y,farbe]`, `gates [x,y,w,h,farbe]`, `hidden` | alle |
| `key_vault` | Wie oben, aber ein Schlüssel (Item `key_red/blue/green`) liegt in der Tarnerde-Hütte. | `items key_*`, `gates` | alle |
| `lock_gate` | Schlosstor auf dem Hauptweg. Der Schlüssel liegt sichtbar auf einer Kante darüber (Ranke hinauf). | `gates`, `climb`, `items key_*` | alle, ab Schwierigkeit 0,3 |
| `pipe_sky` | Warp-Röhre am Boden, Gegenstück auf unerreichbarer Wolkeninsel. Auf die Röhre stellen, Steuerkreuz nach unten. | `pipes [x,y,x2,y2]` | grün, Trockenland, Moor, Ruinen, Nacht |
| `pipe_vault` | Warp-Röhre führt in eine verschlossene Kammer unter dem Weg. | `pipes` | wie oben |
| `dark_cave` | Tiefe Dunkelheit: sichtbar nur im Lichtkreis von Figur, Fackeln und Mondsteinen. | `dark [x,y,w,h,'deep']`, `torches [x,y]` | Wald, Moor, Höhle, Nacht, Ruinen |

Bereits früher vorhanden (weiter nutzbar): Federn/Sprungketten, Aufzüge (horizontal/vertikal), Himmelsrouten, unterirdische Gänge (`underground(C, ladder='vine'|'ladder')` mit Leiter-Ausstieg), Tarnerde-Hütten, getarnte Abgrund-Tunnel, Rammstoß-Wände, Mondsteine (öffnen Geheimlevel), Begleiter-Schreine, Gating über ganze Level (Doppelsprung/Gleiten/Rammstoß).

## Ideenspeicher (noch NICHT gebaut – vor dem Bauen in Katalog + Engine + Validator ergänzen)
- Wandsprung-Kamin (zwischen zwei Wänden hochspringen), Kletter-Wand mit Seilbahn
- Schwimmen/Strömung (Wasserbecken, Auftrieb), Wasserstand per Schalter heben
- Schiebekisten (Kiste auf Feder/Lücke schieben), Gewichtsplatten mit Kiste
- Kreisende Plattformen, kippende Plattformen/Wippen, Seilschwingen
- Fallende Stalaktiten/Felsen mit Schatten-Warnung, wandernde Feuerkugeln
- Hebel mit Zeitlimit (Tor schließt sich wieder), mehrere Farben/Reihenfolge
- Spiegel-/Lichträtsel, Laterne tragen (Licht folgt der Figur weiter), Glühwürmchen als Wegweiser
- Windrichtung wechselnd (Windrad), Windstoß-Zonen seitwärts
- Verfolgungs-Abschnitt (Steinlawine von links), Versteck-Räume mit Münzrätsel
- Sammelrätsel (3 Symbole finden → Tor), NPC-/Schilderhinweise (bewusst sparsam)

## Matrix: welches Level nutzt welche Mechanik (wird von `gen_levels.py` automatisch aus den Leveldaten erzeugt)
<!-- MATRIX START -->
| Level | Klettern | Eis | Förderband | Bröckelblöcke | Aufwind | Flammenrohre | Tore/Schlüssel/Platten | Warp-Röhren | Tiefe Dunkelheit |
|---|---|---|---|---|---|---|---|---|---|
| 001 Wiesenpfad | x |  |  |  |  |  |  | x |  |
| 002 Blumenhang |  |  |  | x | x |  | x |  |  |
| 003 Birkenpfad | x |  |  |  |  |  | x |  |  |
| 004 Hoppels Hügel |  |  |  | x | x |  |  | x |  |
| 005 Trockenwiese | x |  | x |  |  |  | x |  |  |
| 006 Staubweg | x |  |  | x |  | x | x |  |  |
| 007 Flatters Klippe |  |  | x |  | x | x |  | x |  |
| 008 Schilfufer | x |  | x |  |  |  | x |  |  |
| 009 Moorpfad | x |  |  | x |  |  | x |  | x |
| 010 Brockis Grotte | x |  |  |  | x | x | x | x |  |
| 011 Hochplateau | x |  |  | x |  |  |  | x |  |
| 012 Windschlucht | x |  |  |  | x |  | x |  |  |
| 013 Felsenkammer | x |  | x |  |  |  | x |  |  |
| 014 Pilzhain | x |  |  | x |  |  |  | x |  |
| 015 Wolkenreich |  | x |  | x | x |  | x |  |  |
| 016 Kristallhöhle | x | x | x | x |  | x | x |  | x |
| 017 Alte Schmiede | x |  | x |  |  | x | x |  |  |
| 018 Mondgarten | x | x |  |  | x |  |  | x | x |
| **Summe** | 14 | 3 | 6 | 8 | 7 | 5 | 12 | 7 | 3 |
<!-- MATRIX ENDE -->
