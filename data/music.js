// Musik-Stücke (selbst komponiert, im 8-Bit-Mario-Klang). Stimmung orientiert an den Titelthemen von
// Baldur's Gate 3 (dunkel, episch, Moll, Chor-Pad, Echo) und Kingdom Come: Deliverance 2 (mittelalterliche Folk-Modi, Laute, Marschtrommel).
// Aufbau pro Stück: bpm, bars (Takte, je 16 Schritte), chords[] pro Takt [Grundton, Typ] (Typ: m, M, 5, 7, m7, dim),
// bass: bounce|drive|walk|gallop|drone|sparse, arp: lute|harp|bell|stab, pad: Chor an/aus, drums: 16-Zeichen-Muster (k=Bassdrum, s=Snare, h=Hi-Hat, o=offen, t=Tom, c=Becken),
// fill: Muster für den letzten Takt, lead/lead2: Melodie-Notation "D5:2 F5:2 R:4 | ..." (Zahl = Länge in 16teln), duty: Pulsbreite, echo: Echo-Anteil.
VG.data.music = {
  // Weltkarte: ruhig, düster-feierlich (BG3-Titelstimmung), nur Chor, Glocken und Bass
  map: { bpm: 72, bars: 8, duty: 0.125, leadVol: 0.17, echo: 0.45, pad: true, padVol: 0.05, bass: 'sparse', arp: 'bell', arpVol: 0.1, drums: '',
    chords: [['A3', 'm'], ['F3', 'M'], ['C3', 'M'], ['G3', 'M'], ['A3', 'm'], ['F3', 'M'], ['E3', 'M'], ['A3', 'm']],
    lead: 'A4:8 C5:4 E5:4 | F5:6 E5:2 C5:8 | E5:8 G5:4 E5:4 | D5:6 B4:2 G4:8 | A4:8 C5:4 E5:4 | F5:4 A5:4 G5:4 E5:4 | G#5:8 E5:4 B4:4 | A4:16' },

  // Grasland: Mario-Wiesenlaune mit Folk-Einschlag (KCD2-Dorisch): hüpfender Bass, Laute, Marschtrommel
  meadow: { bpm: 144, bars: 8, duty: 0.25, leadVol: 0.2, echo: 0.12, pad: false, bass: 'bounce', arp: 'lute', arpVol: 0.09,
    drums: 'k.h.s.h.k.h.s.h.', fill: 'k.h.s.h.k.s.sssk',
    chords: [['D3', 'm'], ['D3', 'm'], ['C3', 'M'], ['C3', 'M'], ['G3', 'm'], ['D3', 'm'], ['A3', 'M'], ['D3', 'm']],
    lead: 'D5:2 F5:2 A5:4 G5:2 F5:2 E5:2 D5:2 | F5:2 E5:2 D5:4 C5:4 D5:4 | E5:2 G5:2 C6:4 B5:2 G5:2 A5:2 G5:2 | G5:4 E5:4 C5:4 R:4 | Bb5:2 A5:2 G5:4 F5:2 G5:2 A5:2 Bb5:2 | A5:4 F5:4 D5:4 F5:2 A5:2 | C#6:2 D6:2 E6:4 D6:2 C#6:2 A5:4 | D6:8 A5:4 R:4' },

  // Waldrand: abenteuerlich, Moll mit weitem Bogen (BG3-Erkundung), Chor-Pad und Galopp-Bass
  wood: { bpm: 124, bars: 8, duty: 0.25, leadVol: 0.2, echo: 0.3, pad: true, padVol: 0.04, bass: 'gallop', arp: 'lute', arpVol: 0.08,
    drums: 'k...s...k...s...', fill: 'k...s...k.k.ssss',
    chords: [['E3', 'm'], ['C3', 'M'], ['G3', 'M'], ['D3', 'M'], ['E3', 'm'], ['C3', 'M'], ['B3', 'M'], ['E3', 'm']],
    lead: 'E5:4 G5:2 B5:2 A5:4 G5:2 E5:2 | G5:4 E5:4 C5:4 E5:4 | D5:2 G5:2 B5:4 A5:2 G5:2 D5:4 | F#5:4 A5:4 D6:4 A5:4 | E5:2 E5:2 G5:2 B5:2 E6:4 D6:2 B5:2 | C6:4 B5:2 A5:2 G5:4 E5:4 | D#5:4 F#5:4 B5:4 A5:2 F#5:2 | E5:8 R:4 B4:4' ,
    lead2: 'R:16 | R:16 | R:16 | R:16 | B4:4 B4:4 B4:4 B4:4 | E5:4 D5:4 B4:4 G4:4 | F#4:4 A4:4 D5:4 C#5:4 | B4:8 R:8' },

  // Trockenland: treibender Wüstenmarsch (phrygisch-dominant, orientalisch), schnell
  dry: { bpm: 156, bars: 8, duty: 0.125, leadVol: 0.2, echo: 0.1, pad: false, bass: 'drive', arp: 'stab',
    drums: 'k.h.s.hkk.h.s.h.', fill: 'k.h.s.s.ssssssss',
    chords: [['A3', '5'], ['Bb3', 'M'], ['A3', '5'], ['Bb3', 'M'], ['G3', 'm'], ['D3', 'm'], ['Bb3', 'M'], ['A3', 'M']],
    lead: 'A5:2 Bb5:2 C#6:4 Bb5:2 A5:2 E5:4 | D5:2 E5:2 F5:4 E5:2 D5:2 Bb4:4 | A5:2 Bb5:2 C#6:4 D6:2 C#6:2 Bb5:4 | A5:4 G5:4 F5:4 E5:4 | G5:2 Bb5:2 D6:4 C6:2 Bb5:2 G5:4 | A5:2 C6:2 E6:4 D6:2 C6:2 A5:4 | Bb5:4 A5:4 G5:4 F5:4 | E5:2 F5:2 E5:2 C#5:2 A4:8' },

  // Moor: düster, schleichend (BG3-Underdark), Chor und Glocken
  marsh: { bpm: 88, bars: 8, duty: 0.125, leadVol: 0.18, echo: 0.42, pad: true, padVol: 0.05, bass: 'walk', arp: 'bell', arpVol: 0.1,
    drums: 'k.......s.......', fill: 'k.......s.s.t.t.',
    chords: [['D3', 'm'], ['Bb3', 'M'], ['G3', 'm'], ['A3', 'M'], ['D3', 'm'], ['Bb3', 'M'], ['A3', 'M'], ['D3', 'm']],
    lead: 'F5:6 E5:2 D5:8 | D5:4 F5:4 Bb5:8 | G5:6 F5:2 D5:8 | C#5:4 E5:4 A5:8 | A5:4 F5:4 D5:4 F5:4 | Bb5:6 A5:2 F5:8 | E5:4 G5:4 A5:4 C#6:4 | D5:16' },

  // Wolkenreich: hell, schwebend, flinke Harfe
  sky: { bpm: 160, bars: 8, duty: 0.5, leadVol: 0.17, echo: 0.3, pad: true, padVol: 0.03, padOct: 12, bass: 'bounce', arp: 'harp', arpVol: 0.07,
    drums: 'k...s...k...s...', fill: 'k...s...k.s.s.ss',
    chords: [['C3', 'M'], ['G3', 'M'], ['A3', 'm'], ['F3', 'M'], ['C3', 'M'], ['G3', 'M'], ['F3', 'M'], ['G3', '7']],
    lead: 'E5:2 G5:2 C6:4 B5:2 G5:2 E5:4 | D5:2 G5:2 B5:4 A5:2 G5:2 D5:4 | C5:2 E5:2 A5:4 G5:2 E5:2 C5:4 | A4:2 C5:2 F5:4 A5:4 G5:2 F5:2 | E5:2 G5:2 C6:2 E6:2 D6:4 C6:2 G5:2 | D5:2 G5:2 B5:2 D6:2 C6:4 B5:2 G5:2 | A5:4 F5:4 A5:4 C6:4 | B5:2 D6:2 G6:4 D6:4 G5:4' },

  // Kristallhöhle: tiefer Bordun, einzelne Glockentöne mit viel Echo
  cave: { bpm: 90, bars: 8, duty: 0.125, leadVol: 0.16, echo: 0.55, pad: true, padVol: 0.05, bass: 'drone', arp: 'bell', arpVol: 0.09,
    drums: '....t.......t...', fill: 'k...t...t.t.tttt',
    chords: [['A3', 'm'], ['A3', 'm'], ['F3', 'M'], ['E3', 'M'], ['A3', 'm'], ['A3', 'm'], ['D3', 'm'], ['E3', 'M']],
    lead: 'R:4 E5:2 R:2 A5:4 R:4 | C6:4 B5:2 A5:2 E5:8 | R:4 F5:2 R:2 A5:4 C6:4 | B5:4 G#5:4 E5:8 | R:4 E5:2 R:2 A5:4 R:4 | E6:4 D6:2 C6:2 B5:8 | D6:4 A5:4 F5:4 D5:4 | E5:2 G#5:2 B5:4 E5:8' },

  // Alte Schmiede: mittelalterlicher Marsch (KCD2-Dorisch), Marschtrommel, Laute
  ruins: { bpm: 112, bars: 8, duty: 0.5, leadVol: 0.19, echo: 0.18, pad: false, bass: 'walk', arp: 'lute', arpVol: 0.1,
    drums: 'k.s.k.s.k.s.k.sk', fill: 'k.s.k.s.ssssssss',
    chords: [['D3', 'm'], ['C3', 'M'], ['D3', 'm'], ['A3', 'm'], ['D3', 'm'], ['C3', 'M'], ['G3', 'm'], ['A3', 'M']],
    lead: 'D5:4 F5:2 A5:2 G5:4 F5:4 | E5:4 G5:2 C6:2 B5:4 G5:4 | A5:2 A5:2 G5:2 F5:2 E5:4 D5:4 | E5:4 A5:4 C6:4 E6:4 | F5:2 E5:2 D5:4 F5:2 A5:2 D6:4 | C6:2 B5:2 G5:4 E5:4 C5:4 | Bb5:4 A5:4 G5:4 D5:4 | E5:2 F5:2 E5:2 C#5:2 D5:8' },

  // Mondgarten: Finale, groß und feierlich (BG3-Epik): Chor, Becken, Doppelmelodie
  moon: { bpm: 104, bars: 8, duty: 0.25, leadVol: 0.2, echo: 0.4, pad: true, padVol: 0.055, bass: 'gallop', arp: 'harp', arpVol: 0.06,
    drums: 'k...t...k...t.t.', fill: 'k.k.t.t.tttttttc',
    chords: [['A3', 'm'], ['F3', 'M'], ['C3', 'M'], ['G3', 'M'], ['A3', 'm'], ['F3', 'M'], ['D3', 'm'], ['E3', 'M']],
    lead: 'E5:4 A5:4 C6:4 B5:2 A5:2 | A5:4 F5:4 C5:4 F5:4 | G5:4 E5:4 C5:4 E5:4 | D5:4 G5:4 B5:4 D6:4 | C6:4 A5:4 E5:4 A5:4 | A5:4 C6:4 F6:4 E6:2 C6:2 | D6:4 A5:4 F5:4 A5:4 | G#5:4 B5:4 E6:8',
    lead2: 'A4:8 C5:8 | C5:8 A4:8 | E5:8 G4:8 | B4:8 D5:8 | E5:8 C5:8 | C5:8 A4:8 | F4:8 D5:8 | E4:8 G#4:8' }
};
