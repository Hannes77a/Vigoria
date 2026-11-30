// Musik-Stücke (werden aus diesen Parametern erzeugt). Neues Stück: Eintrag ergänzen, in Biom/Level per "music" nutzen.
// root = MIDI-Grundton, scale = Halbtonschritte, prog = Akkord-Grundstufen pro Takt, seed = Melodie-Zufall, rest = Pausenanteil
MB.data.music = {
  map:    { bpm: 92,  root: 60, scale: [0, 2, 4, 7, 9],           prog: [0, 3, 1, 2], seed: 3,  leadWave: 'triangle', bassWave: 'sine',     rest: 0.45, drums: false },
  meadow: { bpm: 136, root: 62, scale: [0, 2, 4, 5, 7, 9, 11],    prog: [0, 4, 5, 3], seed: 7,  leadWave: 'square',   bassWave: 'triangle', rest: 0.25, drums: true },
  wood:   { bpm: 116, root: 57, scale: [0, 2, 3, 5, 7, 9, 10],    prog: [0, 5, 3, 4], seed: 21, leadWave: 'square',   bassWave: 'triangle', rest: 0.3,  drums: true },
  dry:    { bpm: 146, root: 64, scale: [0, 2, 4, 5, 7, 9, 10],    prog: [0, 6, 3, 0], seed: 33, leadWave: 'square',   bassWave: 'triangle', rest: 0.2,  drums: true },
  marsh:  { bpm: 100, root: 55, scale: [0, 2, 3, 5, 7, 8, 10],    prog: [0, 5, 2, 6], seed: 45, leadWave: 'triangle', bassWave: 'sine',     rest: 0.35, drums: true }
};
