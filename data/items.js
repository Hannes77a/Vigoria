// Sammelobjekte. collect: coins | gems | heal | maxhp | creature | moons | key. persistent = wird im Savegame gemerkt (nicht erneut einsammelbar).
VG.data.items = {
  coin:     { color: '#ffd23f', radius: 10, collect: { coins: 1 } },
  heart:    { color: '#ff4d5e', radius: 12, collect: { heal: 1 } },
  gem:      { color: '#4de2ff', radius: 12, collect: { gems: 1 }, persistent: true },
  heartup:  { color: '#ffd23f', radius: 14, collect: { maxhp: 1 }, persistent: true },   // dauerhaft +1 Leben
  moon:     { color: '#dfe9ff', radius: 14, collect: { moons: 1 }, persistent: true },   // Mondstein: öffnet Geheimwege auf der Karte
  // Schlüssel: öffnen alle Tore gleicher Farbe im Level (Tore: Leveldaten-Feld gates)
  key_red:   { color: '#e8473c', radius: 12, collect: { key: 'red' } },
  key_blue:  { color: '#3f8cf5', radius: 12, collect: { key: 'blue' } },
  key_green: { color: '#3ddc5a', radius: 12, collect: { key: 'green' } },
  // Begleiter-Belohnungen (eine pro Kreatur in data/creatures.js)
  c_hoppel:  { color: '#f2c48d', radius: 18, collect: { creature: 'hoppel' },  persistent: true },
  c_flatter: { color: '#9b8cff', radius: 18, collect: { creature: 'flatter' }, persistent: true },
  c_brocki:  { color: '#b0793c', radius: 18, collect: { creature: 'brocki' },  persistent: true }
};
