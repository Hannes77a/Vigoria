// Globaler Namespace + zentrale Level-Schnittstelle (registerLevel).
(function () {
  var VG = (window.VG = window.VG || {});
  VG.config = VG.config || {};
  VG.data = VG.data || {};
  VG.levels = {};      // id -> Leveldefinition (von levels/*.js befüllt)
  VG.levelList = [];   // Liste der zu ladenden Level (levels/level-list.js)
  VG.registerLevel = function (def) {
    if (!def || !def.id) { console.error('registerLevel: Level ohne id'); return; }
    VG.levels[def.id] = def;
  };
})();
