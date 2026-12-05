// Tile-Abfragen + AABB-Überlappung. Gitter-Codes:
//  0 leer | 1 fest | 2 One-Way (nur thematisch) | 3 brüchig (Rammstoß) | 4 Feder | 6 Rammstoß-Wand | 7 begehbare Tarnerde
//  8 Ranke, 9 Leiter (klettern, nicht fest) | 10 Eis | 11/12 Förderband links/rechts | 13 Bröckelblock | 14 Tor (fest, bis geöffnet)
//  15 Moos-Felswand (fest, Wandsprung) | 16 verborgener Block (unsichtbar, nicht fest, bis man von unten dagegenspringt) | 17 aufgedeckter Block (fest)
VG.Collision = (function () {
  var SOLID = []; [1, 3, 4, 6, 10, 11, 12, 13, 14, 15, 17].forEach(function (c) { SOLID[c] = 1; });
  function solidAt(lv, tx, ty) {
    if (tx < 0 || tx >= lv.width) return true;       // Levelränder links/rechts sind Wände
    if (ty < 0 || ty >= lv.height) return false;
    return SOLID[lv.grid[ty * lv.width + tx]] === 1;
  }
  function climbAt(lv, tx, ty) {
    if (tx < 0 || tx >= lv.width || ty < 0 || ty >= lv.height) return false;
    var v = lv.grid[ty * lv.width + tx]; return v === 8 || v === 9;
  }
  function onewayAt(lv, tx, ty) {
    if (tx < 0 || tx >= lv.width || ty < 0 || ty >= lv.height) return false;
    return lv.grid[ty * lv.width + tx] === 2;
  }
  function overlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }
  return { solidAt: solidAt, onewayAt: onewayAt, climbAt: climbAt, overlap: overlap };
})();
