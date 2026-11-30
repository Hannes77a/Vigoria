// Musik-Stücke. root = MIDI-Grundton, scale = Halbtonschritte, prog = Akkord-Grundstufen,
// seed = Melodie-Zufall, rest = Pausenanteil, harmony = Lautstärke der Gegenstimme
MB.data.music = {
  // Weltkarte: ruhig, mysteriös (inspiriert von BG3 Erkundungsthemen)
  map:    { bpm: 82,  root: 57, scale: [0,2,3,5,7,8,10], prog: [0,5,3,6],    seed: 3,  leadWave: 'triangle', bassWave: 'sine',     rest: 0.42, drums: false, harmony: 0.09 },
  // Grasland: hell, episch-fröhlich (klassisches Helden-Abenteuer)
  meadow: { bpm: 148, root: 60, scale: [0,2,4,5,7,9,11], prog: [0,4,5,3],    seed: 7,  leadWave: 'square',   bassWave: 'triangle', rest: 0.18, drums: true,  harmony: 0.1  },
  // Wald: dunkel, folkig (KCD2-inspiriert: mittelalterlicher Wandel)
  wood:   { bpm: 108, root: 55, scale: [0,2,3,5,7,8,10], prog: [0,6,3,5],    seed: 21, leadWave: 'square',   bassWave: 'triangle', rest: 0.24, drums: true,  harmony: 0.11 },
  // Trockenland: intensiv, treibend (Wüsten-Abenteuer)
  dry:    { bpm: 156, root: 64, scale: [0,2,4,5,7,9,10], prog: [0,6,4,2],    seed: 33, leadWave: 'square',   bassWave: 'triangle', rest: 0.16, drums: true,  harmony: 0.08 },
  // Moor: düster, eindringlich (BG3 Underdark-Stimmung)
  marsh:  { bpm: 94,  root: 53, scale: [0,2,3,5,7,8,10], prog: [0,5,2,6],    seed: 45, leadWave: 'triangle', bassWave: 'sine',     rest: 0.3,  drums: true,  harmony: 0.13 }
};
