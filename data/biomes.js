// Biome = Farbpaletten + Musik. Teilbereiche des Anfangsbioms: grassland_wood (Nord), _dry (Ost), _marsh (Süd).
// Neues Biom: Eintrag ergänzen (gleiche Palette-Schlüssel).
VG.data.biomes = {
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
    dirt: '#5a4a3a', dirtDark: '#43362a', grass: '#3d8f6f', grassLight: '#6fc09c', plank: '#9f7a4c', plankDark: '#74552f', spike: '#c8d2d6' } },
  // Nebelland (neue Region hinter den Toren)
  frost: { name: 'Eisland', music: 'sky', palette: {
    skyTop: '#7fb8e8', skyBottom: '#eaf6ff', cloud: '#ffffff', hillsFar: '#cfe3f5', hillsNear: '#a9c9e6',
    dirt: '#8aa0b8', dirtDark: '#6a8098', grass: '#e8f6ff', grassLight: '#ffffff', plank: '#b0a090', plankDark: '#8a7a6a', spike: '#bfe3ff' } },
  ember: { name: 'Glutland', music: 'ruins', palette: {
    skyTop: '#4a1f2a', skyBottom: '#f08a4a', cloud: '#a85a4a', hillsFar: '#7a3a3a', hillsNear: '#5a2a2e',
    dirt: '#5a3a34', dirtDark: '#3e2824', grass: '#d8663a', grassLight: '#ffa05a', plank: '#8c5a3a', plankDark: '#643a24', spike: '#e8d8c8' } },
  glowwood: { name: 'Leuchtwald', music: 'moon', palette: {
    skyTop: '#0f2a3a', skyBottom: '#2e6a6a', cloud: '#3e7a7a', hillsFar: '#1f4a52', hillsNear: '#163a44',
    dirt: '#3a4a3a', dirtDark: '#283628', grass: '#6aeaa0', grassLight: '#b8ffd0', plank: '#8a7a4a', plankDark: '#665a30', spike: '#d8f0e8' } },
  // Bonus-Biome
  sky: { name: 'Wolkenreich', music: 'sky', palette: {
    skyTop: '#5fb4ff', skyBottom: '#f0fbff', cloud: '#ffffff', hillsFar: '#d6ecff', hillsNear: '#b4d8ff',
    dirt: '#e4ecfa', dirtDark: '#c0d0ec', grass: '#ffd66b', grassLight: '#fff0a8', plank: '#f5f1e6', plankDark: '#d7cfb8', spike: '#b8c7e0' } },
  cave: { name: 'Kristallhöhle', music: 'cave', palette: {
    skyTop: '#161230', skyBottom: '#38305c', cloud: '#4a3f73', hillsFar: '#2a2348', hillsNear: '#352c5c',
    dirt: '#4a4058', dirtDark: '#352d42', grass: '#6a5aa0', grassLight: '#9a8be0', plank: '#8a7a5a', plankDark: '#665839', spike: '#cfd8ee' } },
  ruins: { name: 'Alte Schmiede', music: 'ruins', palette: {
    skyTop: '#6b5a7a', skyBottom: '#f0bd8c', cloud: '#d6aca0', hillsFar: '#7a6a7a', hillsNear: '#5a4c5a',
    dirt: '#6b6258', dirtDark: '#4d463e', grass: '#7f8f4a', grassLight: '#a8b86c', plank: '#8c6a43', plankDark: '#654a2c', spike: '#d4d8de' } },
  night: { name: 'Mondgarten', music: 'moon', palette: {
    skyTop: '#0a0e2e', skyBottom: '#2c3c80', cloud: '#3a4a8a', hillsFar: '#1f2b5c', hillsNear: '#18214a',
    dirt: '#3b3a6a', dirtDark: '#2a2950', grass: '#58c2c0', grassLight: '#9ef0e0', plank: '#7a6aa8', plankDark: '#574a80', spike: '#e4e9ff' } }
};
