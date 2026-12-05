// Playtest: Level aus dem Level-Editor (editor.html) direkt spielen. Quellen: playtest/playtest-levels.js (Ordner) + localStorage (Editor im selben Browser).
// Spielstand bleibt unberührt (VG.Save.beginPlaytest/endPlaytest). Aufruf: Titelmenü -> Playtest, oder index.html?playtest=<id>&x=&y=
VG.Playtest = (function () {
  var KEY = 'vigoria_playtest_levels_v1', TKEY = 'vigoria_playtest_team_v1', SKEY = 'vigoria_playtest_sections_v1', team = ['hoppel', 'flatter', 'brocki'];
  try { var t = JSON.parse(localStorage.getItem(TKEY)); if (Array.isArray(t)) team = t; } catch (e) {}
  function list() {
    var o = {}, k, f = VG.playtestLevels || {};
    for (k in f) o[k] = f[k];
    try { var l = JSON.parse(localStorage.getItem(KEY) || '{}'); for (k in l) o[k] = l[k]; } catch (e) {}
    return Object.keys(o).map(function (id) { VG.registerLevel(o[id]); return o[id]; }).sort(function (a, b) { return String(a.name).localeCompare(b.name); });
  }
  function secs() {
    var o = {}, k, f = VG.playtestSections || {};
    for (k in f) o[k] = f[k];
    try { var l = JSON.parse(localStorage.getItem(SKEY) || '{}'); for (k in l) o[k] = l[k]; } catch (e) {}
    return Object.keys(o).map(function (id) { return o[id]; });
  }
  function dice() {
    var seed = Math.floor(Math.random() * 1e6), d = VG.Sections.assemble(secs(), seed, 15);
    if (!d) { VG.UI.showScreen({ title: 'Zufallslevel', text: 'Es fehlen Abschnitte: nötig sind 1 Start-Abschnitt, 1 End-Abschnitt und mindestens 1 normaler Abschnitt (im Editor speichern).', buttons: [{ label: 'Zurück', onClick: menu }] }); return; }
    VG.registerLevel(d); play(d.id);
  }
  function play(id, from) { VG.Game.playtest(id, team.slice(), from || null); }
  function toggle(c) { var i = team.indexOf(c); if (i >= 0) team.splice(i, 1); else { team.push(c); if (team.length > 3) team.shift(); } try { localStorage.setItem(TKEY, JSON.stringify(team)); } catch (e) {} menu(); }
  function menu() {
    var ls = list(), b = [];
    b.push({ label: '🎲 Zufallslevel (Start + 15 Abschnitte + Ende)', primary: true, onClick: dice });
    ls.forEach(function (l) { b.push({ label: l.name, primary: true, onClick: function () { play(l.id); } }); });
    Object.keys(VG.data.creatures).forEach(function (c) { var cr = VG.data.creatures[c]; b.push({ label: (team.indexOf(c) >= 0 ? '☑ ' : '☐ ') + cr.name, small: true, onClick: function () { toggle(c); } }); });
    b.push({ label: 'Zurück', small: true, onClick: VG.Game.showTitle });
    VG.UI.showScreen({ title: 'PLAYTEST', text: ls.length ? 'Level wählen · unten: bis zu 3 Begleiter für den Test' : 'Noch keine Level: im Editor „Speichern → Playtest“ oder playtest/playtest-levels.js ablegen.', buttons: b, scroll: true });
  }
  function autostart() {
    var q = new URLSearchParams(location.search), id = q.get('playtest'); if (!id) return false;
    list(); if (!VG.levels[id]) return false;
    play(id, q.get('x') !== null ? { tx: +q.get('x'), ty: +q.get('y') } : null); return true;
  }
  return { menu: menu, autostart: autostart };
})();
