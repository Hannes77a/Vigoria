// Globaler Namespace + zentrale Level-Schnittstelle (registerLevel).
(function () {
  var MB = (window.MB = window.MB || {});
  MB.config = MB.config || {};
  MB.data = MB.data || {};
  MB.levels = {};      // id -> Leveldefinition (von levels/*.js befüllt)
  MB.levelList = [];   // Liste der zu ladenden Level (levels/level-list.js)
  MB.registerLevel = function (def) {
    if (!def || !def.id) { console.error('registerLevel: Level ohne id'); return; }
    MB.levels[def.id] = def;
  };
})();
