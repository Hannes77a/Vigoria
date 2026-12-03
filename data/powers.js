// Kräfte: Besiegte Gegner hinterlassen einen Kern (Farbe der Kraft). Einsammeln = Kraft für kurze Zeit (wie Feuer nach dem Yoshi-Schluck in Super Mario).
// Welcher Gegner welche Kraft gibt: data/enemies.js -> gives. Logik: core/powers.js, Wirkung auf die Figur: core/player.js.
//   fire   = Feuerball-Taste (Taste "Kraft", Tastatur F/J), ammo Schüsse, besiegt auch Stachel-Gegner
//   spring = höherer Sprung (passiv)      tempo = schneller laufen (passiv)
VG.data.powers = {
  fire:   { id: 'fire',   name: 'Feuer',       icon: '\uD83D\uDD25', color: '#ff7a2e', time: 30, ammo: 6 },
  spring: { id: 'spring', name: 'Sprungkraft', icon: '\u2B06',        color: '#3ddc9a', time: 20, jumpMult: 1.15 },
  tempo:  { id: 'tempo',  name: 'Tempo',       icon: '\u26A1',        color: '#ffd23f', time: 20, speedMult: 1.3 }
};
// Kern/Feuerball-Parameter
VG.config.powers = { dropLife: 9, magnetRange: 70, magnetDelay: 0.3, maxShots: 3, shotSpeed: 330, shotGravity: 1400, shotBounce: -250, shotLife: 2.2 };
