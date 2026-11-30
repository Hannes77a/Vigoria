// Lädt levels/*.js (laut level-list.js) und baut aus einer Leveldefinition ein Laufzeit-Level.
// Tiles: 1 fest | 2 One-Way (nur thematisch, z. B. Wolken/Äste) | 3 brüchig (Rammstoß)
MB.LevelManager = (function () {
  var T = MB.config.game.tile;

  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = function () { rej(src); };
      document.head.appendChild(s);
    });
  }
  function loadAll() {
    if (MB.inlineLevels) return Promise.resolve();   // Einzeldatei-Build: Level sind schon eingebettet
    return Promise.all((MB.levelList || []).map(function (id) {
      return loadScript('levels/' + id + '.js').catch(function (s) { console.error('Level nicht ladbar:', s); });
    }));
  }
  function fill(grid, w, h, x, y, rw, rh, v, onlyEmpty) {
    for (var ty = y; ty < y + rh; ty++) {
      if (ty < 0 || ty >= h) continue;
      for (var tx = x; tx < x + rw; tx++) {
        if (tx < 0 || tx >= w) continue;
        var i = ty * w + tx; if (onlyEmpty && grid[i]) continue; grid[i] = v;
      }
    }
  }
  function placeMover(m) {
    var s = 0.5 - 0.5 * Math.cos(2 * Math.PI * m.t / m.period);
    m.x = m.x0 + m.rx * s; m.y = m.y0 + m.ry * s;
  }

  function build(id) {
    var def = MB.levels[id]; if (!def) return null;
    var w = def.width, h = def.height, grid = new Uint8Array(w * h), SV = MB.Save.data;
    (def.solids || []).forEach(function (r) { fill(grid, w, h, r[0], r[1], r[2], r[3], 1, false); });
    (def.cracked || []).forEach(function (r) { fill(grid, w, h, r[0], r[1], r[2], r[3], 3, false); });
    (def.oneways || []).forEach(function (r) { fill(grid, w, h, r[0], r[1], r[2], 1, 2, true); });

    var rec = SV.world.levels[id] || {}, seen = rec.gems || [];
    var items = [], totals = { coins: 0, gems: 0 };
    (def.items || []).forEach(function (s) {            // [typ, x, y, anzahl=1, schrittX=1, schrittY=0]
      var idef = MB.data.items[s[0]]; if (!idef) { console.warn('Unbekanntes Item:', s[0]); return; }
      var n = s[3] || 1, dx = s[4] === undefined ? 1 : s[4], dy = s[5] || 0, c = idef.collect || {};
      for (var i = 0; i < n; i++) {
        var tx = s[1] + i * dx, ty = s[2] + i * dy, key = s[0] + '@' + tx + ',' + ty;
        var ghost = !!(idef.persistent && (c.creature ? SV.creatures.indexOf(c.creature) >= 0 : seen.indexOf(key) >= 0));
        items.push({ type: s[0], def: idef, key: key, x: (tx + 0.5) * T, y: (ty + 0.5) * T, r: idef.radius || 10, taken: false, ghost: ghost, phase: i * 0.7 });
        totals.coins += c.coins || 0; totals.gems += c.gems || 0;
      }
    });

    var movers = (def.movers || []).map(function (m) {  // {x,y,w,dx,dy,period,phase} in Tiles
      var o = { x0: m.x * T, y0: m.y * T, w: m.w * T, h: 10, rx: (m.dx || 0) * T, ry: (m.dy || 0) * T,
        period: m.period || 4, t: m.phase || 0, x: 0, y: 0, dx: 0, dy: 0 };
      placeMover(o); return o;
    });

    var g = def.goal;
    return {
      id: id, name: def.name || id, biome: def.biome || 'grassland', music: def.music || null,
      width: w, height: h, pxW: w * T, pxH: h * T, grid: grid,
      items: items, totals: totals, movers: movers,
      enemies: (def.enemies || []).map(MB.Enemies.create).filter(Boolean),
      spikes: (def.spikes || []).map(function (s) { return { tx: s[0], ty: s[1], n: s[2], x: s[0] * T + 4, y: (s[1] + 1) * T - 14, w: s[2] * T - 8, h: 14 }; }),
      checkpoints: (def.checkpoints || []).map(function (c) { return { tx: c[0], ty: c[1], x: c[0] * T, y: (c[1] + 1) * T, active: false }; }),
      goal: g ? { tx: g.x, ty: g.y, hit: { x: g.x * T + 8, y: (g.y - 4) * T, w: T - 16, h: 5 * T } } : null,
      spawn: { tx: def.start.x, ty: def.start.y },
      checkpoint: null
    };
  }
  function updateMovers(lv, dt) {
    lv.movers.forEach(function (m) { var ox = m.x, oy = m.y; m.t += dt; placeMover(m); m.dx = m.x - ox; m.dy = m.y - oy; });
  }
  return { loadAll: loadAll, build: build, updateMovers: updateMovers };
})();
