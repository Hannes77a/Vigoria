// Level-Pakete: zusätzliche Inhalte (Level, Karten-Knoten, Gegner, Begleiter ...) als .js-Datei, ohne Hosting.
// Ein Paket ist normaler Spiel-Code (MB.registerLevel, MB.addToMap, MB.data...). Es wird im Spielstand-Speicher abgelegt und bei jedem Start geladen.
// Nur eigene/vertraute Dateien importieren: Pakete laufen mit denselben Rechten wie das Spiel.
MB.Packs = (function () {
  var KEY = 'monsterbound_packs', list = [];

  // Hilfsfunktion für Pakete: Knoten/Kanten/Beschriftungen in die Weltkarte einfügen
  MB.addToMap = function (part) {
    var W = MB.data.worldMap; part = part || {};
    Object.keys(part.nodes || {}).forEach(function (id) { W.nodes[id] = part.nodes[id]; });
    (part.edges || []).forEach(function (e) {
      var dup = W.edges.some(function (x) { return (x.a === e.a && x.b === e.b) || (x.a === e.b && x.b === e.a); });
      if (!dup) W.edges.push(e);
    });
    (part.labels || []).forEach(function (l) { (W.labels = W.labels || []).push(l); });
    if (part.width) W.width = Math.max(W.width, part.width);
    if (part.height) W.height = Math.max(W.height, part.height);
  };
  function run(p) {
    try { (new Function('MB', p.code))(MB); return true; }
    catch (e) { console.error('Paket fehlerhaft:', p.name, e); return false; }
  }
  async function load() {
    try { var raw = await MB.Save.loadKey(KEY); list = Array.isArray(raw) ? raw : []; } catch (e) { list = []; }
    list.forEach(run);
  }
  function persist() { return MB.Save.saveKey(KEY, list); }
  // Importiert Text einer Paket-Datei. Rückgabe: true/false
  function add(name, code) {
    if (!/MB\./.test(code)) return false;
    var ok = run({ name: name, code: code }); if (!ok) return false;
    list = list.filter(function (p) { return p.name !== name; }); list.push({ name: name, code: code }); persist(); return true;
  }
  function remove(name) { list = list.filter(function (p) { return p.name !== name; }); persist(); }
  return { load: load, add: add, remove: remove, names: function () { return list.map(function (p) { return p.name; }); } };
})();
