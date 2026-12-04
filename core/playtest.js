// Playtest: Level aus dem Level-Editor (editor.html) direkt spielen. Quellen: playtest/playtest-levels.js (Ordner) + localStorage (Editor im selben Browser).
// Spielstand bleibt unberührt (VG.Save.beginPlaytest/endPlaytest). Aufruf: Titelmenü -> Playtest, oder index.html?playtest=<id>&x=&y=
VG.Playtest = (function () {
  var KEY = 'vigoria_playtest_levels_v1', TKEY = 'vigoria_playtest_team_v1', ALL = ['hoppel', 'flatter', 'brocki'], team = ALL.slice();
  try { var t = JSON.parse(localStorage.getItem(TKEY)); if (Array.isArray(t)) team = t; } catch (e) {}
  function list() {
    var o = {}, k, f = VG.playtestLevels || {};
    for (k in f) o[k] = f[k];
    try { var l = JSON.parse(localStorage.getItem(KEY) || '{}'); for (k in l) o[k] = l[k]; } catch (e) {}
    return Object.keys(o).map(function (id) { VG.registerLevel(o[id]); return o[id]; }).sort(function (a, b) { return String(a.name).localeCompare(b.name); });
  }
  function play(id, from) { VG.Game.playtest(id, team.slice(), from || null); }
  function toggle(c) { var i = team.indexOf(c); if (i >= 0) team.splice(i, 1); else team.push(c); try { localStorage.setItem(TKEY, JSON.stringify(team)); } catch (e) {} menu(); }
  function menu() {
    var ls = list(), b = [];
    ls.forEach(function (l) { b.push({ label: l.name, primary: true, onClick: function () { play(l.id); } }); });
    ALL.forEach(function (c) { var cr = VG.data.creatures[c]; b.push({ label: (team.indexOf(c) >= 0 ? '☑ ' : '☐ ') + cr.name, small: true, onClick: function () { toggle(c); } }); });
    b.push({ label: 'Zurück', small: true, onClick: VG.Game.showTitle });
    VG.UI.showScreen({ title: 'PLAYTEST', text: ls.length ? 'Level wählen · unten: Begleiter-Fähigkeiten für den Test an/aus' : 'Noch keine Level: im Editor „Speichern → Playtest“ oder playtest/playtest-levels.js ablegen.', buttons: b, scroll: true });
  }
  function autostart() {
    var q = new URLSearchParams(location.search), id = q.get('playtest'); if (!id) return false;
    list(); if (!VG.levels[id]) return false;
    play(id, q.get('x') !== null ? { tx: +q.get('x'), ty: +q.get('y') } : null); return true;
  }
  return { menu: menu, autostart: autostart };
})();
