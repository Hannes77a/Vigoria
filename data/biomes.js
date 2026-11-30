// Biome = Farbpaletten + Musik. Teilbereiche des Anfangsbioms: grassland_wood (Nord), _dry (Ost), _marsh (Süd).
// Neues Biom: Eintrag ergänzen (gleiche Palette-Schlüssel).
MB.data.biomes = {
  grassland: { name: 'Grasland', music: 'meadow', palette: {
    skyTop: '#3f9cf5', skyBottom: '#bfe8ff', cloud: '#ffffff', hillsFar: '#9bd9b0', hillsNear: '#63bd7f',
    dirt: '#8a5a34', dirtDark: '#6e4527', grass: '#4cc34a', grassLight: '#86e472', plank: '#c98f4a', plankDark: '#9b6a30', spike: '#d5dbe6' } },
  grassland_wood: { name: 'Grasland (Waldrand)', music: 'wood', palette: {
    skyTop: '#2f7fb8', skyBottom: '#a9d8d0', cloud: '#e9f6ee', hillsFar: '#6fae8a', hillsNear: '#3f8a63',
    dirt: '#6f4a2d', dirtDark: '#573820', grass: '#2f9a4e', grassLight: '#62c274', plank: '#b87f45', plankDark: '#8b5c2c', spike: '#cfd6e0' } },
  grassland_dry: { name: 'Grasland (Trockenland)', music: 'dry', palette: {
    skyTop: '#f2a65a', skyBottom: '#ffe7b0', cloud: '#fff6e0', hillsFar: '#e3c77a', hillsNear: '#c9a45a',
    dirt: '#b5833f', dirtDark: '#8f6428', grass: '#b7c24a', grassLight: '#dbe27a', plank: '#d9a05b', plankDark: '#a8742f', spike: '#e0dccb' } },
  grassland_marsh: { name: 'Grasland (Moor)', music: 'marsh', palette: {
    skyTop: '#5f7f9f', skyBottom: '#c3d6cf', cloud: '#dfe8e4', hillsFar: '#7fa59a', hillsNear: '#4f8478',
    dirt: '#5a4a3a', dirtDark: '#43362a', grass: '#3d8f6f', grassLight: '#6fc09c', plank: '#9f7a4c', plankDark: '#74552f', spike: '#c8d2d6' } }
};
