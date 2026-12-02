// Sammelobjekte. collect: coins | gems | heal | maxhp | creature. persistent = wird im Savegame gemerkt (nicht erneut einsammelbar).
MB.data.items = {
  coin:     { color: '#ffd23f', radius: 10, collect: { coins: 1 } },
  heart:    { color: '#ff4d5e', radius: 12, collect: { heal: 1 } },
  gem:      { color: '#4de2ff', radius: 12, collect: { gems: 1 }, persistent: true },
  heartup:  { color: '#ffd23f', radius: 14, collect: { maxhp: 1 }, persistent: true },   // dauerhaft +1 Leben
  moon:     { color: '#dfe9ff', radius: 14, collect: { moons: 1 }, persistent: true },   // Mondstein: öffnet Geheimwege auf der Karte
  // Begleiter-Belohnungen (eine pro Kreatur in data/creatures.js)
  c_hoppel:  { color: '#f2c48d', radius: 18, collect: { creature: 'hoppel' },  persistent: true },
  c_flatter: { color: '#9b8cff', radius: 18, collect: { creature: 'flatter' }, persistent: true },
  c_brocki:  { color: '#b0793c', radius: 18, collect: { creature: 'brocki' },  persistent: true }
};
