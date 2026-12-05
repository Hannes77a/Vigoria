// Overworld-Karte des Anfangsbioms. Jeder Knoten = ein Level (Schlüssel = Level-ID). Nicht-linear: Knoten bilden einen Graphen.
// nodes[id]: name, biome, x, y (Kartenpixel); portal:true = Übergang in ein neues Biom (Level folgen später);
//            secret/reveal = versteckt, bis Bedingung erfüllt ist.
// edges: a<->b. requires = Fähigkeiten-IDs (wird dem Spieler NICHT erklärt), obstacle = nur Optik ('rock'|'water'|'vines'|'chasm').
// Ein Knoten wird sichtbar, sobald ein Nachbar abgeschlossen ist. Man läuft nur über abgeschlossene Knoten weiter.
//
// Aufbau: Start in der Mitte, drei Himmelsrichtungen mit je 3 Leveln. Am Ende jeder Richtung wartet ein Begleiter
// (N: Hoppel, O: Flatter, S: Brocki) und ein Tor zu einem neuen Biom. Die Fähigkeiten öffnen Geheimwege in den anderen Richtungen.
VG.data.worldMap = {
  start: 'level-001',
  width: 1500, height: 720,
  regions: [{ x: 1000, y: 0, w: 500, h: 720, color: '#9fc3d8', name: 'Nebelland' }],
  labels: [{ x: 500, y: 30, text: 'Nord' }, { x: 960, y: 360, text: 'Ost' }, { x: 500, y: 700, text: 'Süd' }, { x: 1250, y: 30, text: 'Nebelland' }],
  nodes: {
    'level-001': { name: 'Wiesenpfad',      biome: 'grassland',       x: 500, y: 380 },
    // Nord
    'level-002': { name: 'Blumenhang',      biome: 'grassland',       x: 500, y: 290 },
    'level-003': { name: 'Birkenpfad',      biome: 'grassland_wood',  x: 430, y: 200 },
    'level-004': { name: 'Hoppels Hügel',   biome: 'grassland_wood',  x: 500, y: 110 },
    'forest-01': { name: 'Waldtor',         biome: 'forest',          x: 600, y: 60, portal: true },
    // Ost
    'level-005': { name: 'Trockenwiese',    biome: 'grassland_dry',   x: 610, y: 380 },
    'level-006': { name: 'Staubweg',        biome: 'grassland_dry',   x: 720, y: 330 },
    'level-007': { name: 'Flatters Klippe', biome: 'grassland_dry',   x: 830, y: 390 },
    'desert-01': { name: 'Wüstentor',       biome: 'desert',          x: 920, y: 470, portal: true },
    // Süd
    'level-008': { name: 'Schilfufer',      biome: 'grassland_marsh', x: 500, y: 480 },
    'level-009': { name: 'Moorpfad',        biome: 'grassland_marsh', x: 430, y: 570 },
    'level-010': { name: 'Brockis Grotte',  biome: 'grassland_marsh', x: 520, y: 650 },
    'swamp-01':  { name: 'Sumpftor',        biome: 'swamp',           x: 640, y: 670, portal: true },
    // Nebelland: öffnet sich, sobald eines der drei Tore erreicht ist (Endlevel 004 / 007 / 010 geschafft). Je Level ein neuer Begleiter.
    'level-019': { name: 'Frostpfad',       biome: 'frost',    x: 1110, y: 70 },
    'level-020': { name: 'Kängis Gipfel',   biome: 'frost',    x: 1280, y: 130 },
    'level-021': { name: 'Aschepfad',       biome: 'ember',    x: 1110, y: 400 },
    'level-022': { name: 'Funkas Schlund',  biome: 'ember',    x: 1290, y: 330 },
    'level-023': { name: 'Glimmerhain',     biome: 'glowwood', x: 1110, y: 650 },
    'level-024': { name: 'Schildis Teich',  biome: 'glowwood', x: 1290, y: 590 },
    // Geheimwege (Fähigkeiten aus den anderen Richtungen nötig)
    'level-011': { name: 'Hochplateau',     biome: 'grassland_dry',   x: 780, y: 200 },
    'level-012': { name: 'Windschlucht',    biome: 'grassland_wood',  x: 310, y: 620 },
    'level-013': { name: 'Felsenkammer',    biome: 'grassland_marsh', x: 300, y: 140 },
    // Geheimes Bonuslevel (erscheint nach Edelstein-Fund in Level 1)
    'level-014': { name: 'Pilzhain',        biome: 'grassland_wood',  x: 360, y: 440, secret: true, reveal: { level: 'level-001', allGems: true } },
    // Weitere Geheimorte (erscheinen, wenn im jeweiligen Level etwas Verstecktes gefunden wurde)
    'level-015': { name: 'Wolkenreich',     biome: 'sky',   x: 900, y: 150, secret: true, reveal: { level: 'level-011', moon: true } },
    'level-016': { name: 'Kristallhöhle',   biome: 'cave',  x: 190, y: 400, secret: true, reveal: { level: 'level-014', moon: true } },
    'level-017': { name: 'Alte Schmiede',   biome: 'ruins', x: 180, y: 590, secret: true, reveal: { level: 'level-012', moon: true } },
    'level-018': { name: 'Mondgarten',      biome: 'night', x: 85,  y: 490, secret: true, reveal: { level: 'level-016', moon: true } }
  },
  edges: [
    { a: 'level-001', b: 'level-002' }, { a: 'level-002', b: 'level-003' }, { a: 'level-003', b: 'level-004' }, { a: 'level-004', b: 'forest-01' },
    { a: 'level-001', b: 'level-005' }, { a: 'level-005', b: 'level-006' }, { a: 'level-006', b: 'level-007' }, { a: 'level-007', b: 'desert-01' },
    { a: 'level-001', b: 'level-008' }, { a: 'level-008', b: 'level-009' }, { a: 'level-009', b: 'level-010' }, { a: 'level-010', b: 'swamp-01' },
    { a: 'level-006', b: 'level-011', requires: ['double_jump'], obstacle: 'vines' },
    { a: 'level-009', b: 'level-012', requires: ['glide'],       obstacle: 'chasm' },
    { a: 'level-003', b: 'level-013', requires: ['dash'],        obstacle: 'rock' },
    { a: 'forest-01', b: 'level-019' }, { a: 'level-019', b: 'level-020' }, { a: 'desert-01', b: 'level-021' }, { a: 'level-021', b: 'level-022' },
    { a: 'swamp-01', b: 'level-023' }, { a: 'level-023', b: 'level-024' }, { a: 'level-020', b: 'level-022' }, { a: 'level-022', b: 'level-024' },
    { a: 'level-001', b: 'level-014' },
    { a: 'level-011', b: 'level-015' }, { a: 'level-014', b: 'level-016' }, { a: 'level-012', b: 'level-017' }, { a: 'level-016', b: 'level-018' }
  ]
};
