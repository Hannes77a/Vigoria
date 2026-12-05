// Abschnitts-System: setzt Start-Abschnitt + n zufällige Abschnitte + End-Abschnitt zu einem Leveldef zusammen (ohne Abhängigkeiten, auch vom Editor genutzt).
// Abschnitt = Leveldef mit role: 'start' | 'mid' | 'end'. Anschluss: Boden an linker/rechter Kante auf gleicher Höhe.
VG.Sections = (function () {
  var XI = { items: [1], enemies: [1], pipes: [0, 2], chases: [0, 1, 2] }, YI = { items: [2], enemies: [2], pipes: [1, 3], chases: [] };
  function rng(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function shift(k, e, dx, dy) {
    if (!Array.isArray(e)) { var o = JSON.parse(JSON.stringify(e)); o.x += dx; o.y += dy; return o; }
    var a = e.slice(); (XI[k] || [0]).forEach(function (i) { a[i] += dx; }); (YI[k] || [1]).forEach(function (i) { a[i] += dy; }); return a;
  }
  function assemble(all, seed, n) {
    var st, en, mids = [], i, k;
    all.forEach(function (s) { if (s.role === 'start') st = s; else if (s.role === 'end') en = s; else if (s.role === 'mid') mids.push(s); });
    if (!st || !en || !mids.length) return null;
    var r = rng(seed), seq = [st], last = -1, j;
    for (i = 0; i < (n || 15); i++) { do { j = Math.floor(r() * mids.length); } while (mids.length > 1 && j === last); last = j; seq.push(mids[j]); }
    seq.push(en);
    var H = Math.max.apply(null, seq.map(function (s) { return s.height; })), x = 0;
    var d = { id: 'pt-zufall', name: 'Zufallslevel ' + seed, biome: st.biome, music: st.music, width: 0, height: H, start: st.start, goal: null };
    seq.forEach(function (s) {
      var dy = H - s.height;
      if (s === st) d.start = { x: s.start.x, y: s.start.y + dy };
      if (s === en && s.goal) d.goal = { x: s.goal.x + x, y: s.goal.y + dy };
      for (k in s) if (Array.isArray(s[k]) && k !== 'start') { d[k] = d[k] || []; s[k].forEach(function (e) { d[k].push(shift(k, e, x, dy)); }); }
      x += s.width;
    });
    d.width = x; if (!d.goal) delete d.goal; return d;
  }
  return { assemble: assemble };
})();
