// Gegnertypen. behavior: 'walk' | 'hop' | 'fly' (siehe core/enemy.js)
MB.data.enemies = {
  walker: { behavior: 'walk', w: 26, h: 24, speed: 45, turnAtLedge: true, stompable: true, color: '#9b4dca' },
  hopper: { behavior: 'hop',  w: 24, h: 24, speed: 60, jump: -430, interval: 1.3, stompable: true, color: '#2fb59a' },
  flyer:  { behavior: 'fly',  w: 26, h: 20, speed: 60, range: 3, bob: 10, stompable: true, color: '#e8873c' }
};
