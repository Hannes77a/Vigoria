// Darstellung: Sichthöhe, Kamera, Spielerfarben.
MB.config.graphics = {
  viewHeight: 360,          // logische Pixelhöhe (wird ganzzahlig hochskaliert)
  maxDpr: 3,
  camera: { lerp: 6, lookAhead: 40, verticalAnchor: 0.58, horizontalAnchor: 0.33 },
  parallax: { clouds: 0.12, hillsFar: 0.25, hillsNear: 0.5 },
  player: { body: '#e8473c', head: '#ffd9b3', hair: '#5b3a1e', pants: '#2f5fb8', eye: '#222222' }
};
