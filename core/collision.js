// Tile-Abfragen + AABB-Überlappung. Gitter: 0 leer, 1 fest, 2 One-Way (nur für thematisch passende Dinge), 3 brüchig, 4 Feder, 6 Rammstoß-Wand (sieht wie Erde aus), 7 begehbare Tarnerde.
MB.Collision = (function () {
  function solidAt(lv, tx, ty) {
    if (tx < 0 || tx >= lv.width) return true;       // Levelränder links/rechts sind Wände
    if (ty < 0 || ty >= lv.height) return false;
    var v = lv.grid[ty * lv.width + tx]; return v === 1 || v === 3 || v === 4 || v === 6;   // 1 fest, 3 brüchig, 4 Feder, 6 Wand (Rammstoß)
  }
  function onewayAt(lv, tx, ty) {
    if (tx < 0 || tx >= lv.width || ty < 0 || ty >= lv.height) return false;
    return lv.grid[ty * lv.width + tx] === 2;
  }
  function overlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }
  return { solidAt: solidAt, onewayAt: onewayAt, overlap: overlap };
})();
