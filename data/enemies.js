// Gegnertypen. behavior: 'walk' | 'hop' | 'fly' (siehe core/enemy.js)
MB.data.enemies = {
  walker: { behavior: 'walk', w: 26, h: 24, speed: 45, turnAtLedge: true, stompable: true, color: '#9b4dca' },
  hopper: { behavior: 'hop',  w: 24, h: 24, speed: 60, jump: -430, interval: 1.3, stompable: true, color: '#2fb59a' },
  flyer:  { behavior: 'fly',  w: 26, h: 20, speed: 60, range: 3, bob: 10, stompable: true, color: '#e8873c' },
  beetle: { behavior: 'walk', w: 26, h: 22, speed: 78, turnAtLedge: false, stompable: true, color: '#b03a2e' },   // läuft auch in Abgründe
  spiny:  { behavior: 'walk', w: 26, h: 24, speed: 38, turnAtLedge: true, stompable: false, spiky: true, color: '#566573' },   // Stacheln: nicht draufspringen
  frog:   { behavior: 'hop',  w: 26, h: 22, speed: 92, jump: -560, interval: 1.7, stompable: true, color: '#27ae60' },
  bat:    { behavior: 'fly',  w: 24, h: 18, speed: 95, range: 4, bob: 34, stompable: true, color: '#4a3a6a', wing: '#2c2347' }
};
