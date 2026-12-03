// Lädt levels/*.js (laut level-list.js) und baut aus einer Leveldefinition ein Laufzeit-Level.
// Alle Maße der Leveldaten in Tiles (1 Tile = 32 px). Tile-Codes siehe core/collision.js.
// Leveldaten-Felder (alle außer id/width/height/start/goal optional) stehen in PROJECT_STRUCTURE.md und LEVEL_BAUKASTEN.md.
VG.LevelManager = (function () {
  var T = VG.config.game.tile;

  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = function () { rej(src); };
      document.head.appendChild(s);
    });
  }
  function loadAll() {
    if (VG.inlineLevels) return Promise.resolve();   // Einzeldatei-Build (tools/build.py --einzeldatei): Level sind schon eingebettet
    return Promise.all((VG.levelList || []).map(function (id) {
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
    var def = VG.levels[id]; if (!def) return null;
    var w = def.width, h = def.height, grid = new Uint8Array(w * h), SV = VG.Save.data;
    (def.solids || []).forEach(function (r) { fill(grid, w, h, r[0], r[1], r[2], r[3], 1, false); });
    (def.cracked || []).forEach(function (r) { fill(grid, w, h, r[0], r[1], r[2], r[3], 3, false); });
    (def.secretWalls || []).forEach(function (r) { fill(grid, w, h, r[0], r[1], r[2], r[3], 6, false); });   // Rammstoß-Wand, sieht wie Erde aus
    (def.springs || []).forEach(function (r) { fill(grid, w, h, r[0], r[1], r[2], 1, 4, false); });          // Feder
    (def.ice || []).forEach(function (r) { fill(grid, w, h, r[0], r[1], r[2], r[3] || 1, 10, false); });      // Eis [x,y,w,h=1]
    (def.belts || []).forEach(function (r) { fill(grid, w, h, r[0], r[1], r[2], 1, r[3] < 0 ? 11 : 12, false); });   // Förderband [x,y,w,richtung -1|1]
    (def.crumble || []).forEach(function (r) { fill(grid, w, h, r[0], r[1], r[2], r[3] || 1, 13, false); }); // Bröckelblock [x,y,w,h=1]
    (def.gates || []).forEach(function (r) { fill(grid, w, h, r[0], r[1], r[2], r[3], 14, false); });         // Tor [x,y,w,h,id]
    (def.oneways || []).forEach(function (r) { fill(grid, w, h, r[0], r[1], r[2], 1, 2, true); });
    (def.hidden || []).forEach(function (r) { fill(grid, w, h, r[0], r[1], r[2], r[3], 7, false); });         // begehbare Tarnerde
    (def.climb || []).forEach(function (r) { fill(grid, w, h, r[0], r[1], r[2], r[3], r[4] === 'ladder' ? 9 : 8, true); });   // Ranke/Leiter [x,y,w,h,'vine'|'ladder']

    // Tarnerde-Bereiche (zusammenhängende Flächen werden gemeinsam aufgedeckt)
    var hid = { region: new Int16Array(w * h), found: {}, n: 0 }, stack = [], ii, jj, q;
    for (ii = 0; ii < grid.length; ii++) {
      if (grid[ii] !== 7 || hid.region[ii]) continue;
      hid.n++; hid.region[ii] = hid.n; stack.push(ii);
      while (stack.length) {
        q = stack.pop(); var qx = q % w, qy = (q - qx) / w;
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
          var nx = qx + d[0], ny = qy + d[1]; if (nx < 0 || ny < 0 || nx >= w || ny >= h) return;
          jj = ny * w + nx; if (grid[jj] === 7 && !hid.region[jj]) { hid.region[jj] = hid.n; stack.push(jj); }
        });
      }
    }

    // Tore: Farbe -> Tile-Indizes; gateAt: Index -> Farbe (fürs Zeichnen)
    var gates = {}, gateAt = {};
    (def.gates || []).forEach(function (r) {
      var gid = r[4] || 'red'; gates[gid] = gates[gid] || [];
      for (var ty = r[1]; ty < r[1] + r[3]; ty++) for (var tx = r[0]; tx < r[0] + r[2]; tx++) {
        if (tx < 0 || ty < 0 || tx >= w || ty >= h) continue; var gi = ty * w + tx; gates[gid].push(gi); gateAt[gi] = gid;
      }
    });
    // Bröckelblöcke: jede Fläche fällt als Ganzes
    var crumbleOf = {}, crumbleGroups = [];
    (def.crumble || []).forEach(function (r) {
      var g = { idx: [], state: 0, t: 0 }, rows = r[3] || 1;
      for (var ty = r[1]; ty < r[1] + rows; ty++) for (var tx = r[0]; tx < r[0] + r[2]; tx++) {
        if (tx < 0 || ty < 0 || tx >= w || ty >= h) continue; var ci = ty * w + tx; g.idx.push(ci); crumbleOf[ci] = g;
      }
      crumbleGroups.push(g);
    });

    var rec = SV.world.levels[id] || {}, seen = rec.gems || [];
    var items = [], totals = { coins: 0, gems: 0 };
    (def.items || []).forEach(function (s) {            // [typ, x, y, anzahl=1, schrittX=1, schrittY=0]
      var idef = VG.data.items[s[0]]; if (!idef) { console.warn('Unbekanntes Item:', s[0]); return; }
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

    var g = def.goal, M = VG.config.game.mech;
    return {
      id: id, name: def.name || id, biome: def.biome || 'grassland', music: def.music || null,
      width: w, height: h, pxW: w * T, pxH: h * T, grid: grid, hidden: hid, dark: def.dark || [],
      items: items, totals: totals, movers: movers,
      enemies: (def.enemies || []).map(VG.Enemies.create).filter(Boolean),
      spikes: (def.spikes || []).map(function (s) { return { tx: s[0], ty: s[1], n: s[2], x: s[0] * T + 4, y: (s[1] + 1) * T - 14, w: s[2] * T - 8, h: 14 }; }),
      checkpoints: (def.checkpoints || []).map(function (c) { return { tx: c[0], ty: c[1], x: c[0] * T, y: (c[1] + 1) * T, active: false }; }),
      // --- Mechaniken ---
      gates: gates, gateAt: gateAt, gateOpen: {},
      plates: (def.plates || []).map(function (p) { return { tx: p[0], ty: p[1], id: p[2] || 'red', pressed: false, rect: { x: p[0] * T + 3, y: (p[1] + 1) * T - 10, w: T - 6, h: 10 } }; }),
      crumbleOf: crumbleOf, crumbleGroups: crumbleGroups,
      winds: (def.winds || []).map(function (r) { return { x: r[0] * T, y: r[1] * T, w: r[2] * T, h: r[3] * T }; }),
      vents: (def.vents || []).map(function (v) { return { tx: v[0], ty: v[1], h: v[2], period: v[3] || M.ventCycle, phase: v[4] || 0 }; }),
      pipes: (def.pipes || []).map(function (p) { return { x: p[0], y: p[1], x2: p[2], y2: p[3] }; }),
      torches: (def.torches || []).map(function (t) { return { x: (t[0] + 0.5) * T, y: (t[1] + 0.5) * T }; }),
      time: 0,
      goal: g ? { tx: g.x, ty: g.y, hit: { x: g.x * T + 8, y: (g.y - 4) * T, w: T - 16, h: 5 * T } } : null,
      spawn: { tx: def.start.x, ty: def.start.y },
      checkpoint: null,
      lastCpTime: 0
    };
  }
  // Tarnerde (Tile 7): wird aufgedeckt, sobald der Spieler hineinläuft. Gibt true zurück, wenn ein neuer Bereich gefunden wurde.
  function revealHidden(lv, p) {
    if (!lv.hidden || !lv.hidden.n) return false;
    var x0 = Math.floor((p.x + 2) / T), x1 = Math.floor((p.x + p.w - 2) / T), y0 = Math.floor((p.y + 2) / T), y1 = Math.floor((p.y + p.h - 2) / T), found = false;
    for (var ty = y0; ty <= y1; ty++) for (var tx = x0; tx <= x1; tx++) {
      if (tx < 0 || ty < 0 || tx >= lv.width || ty >= lv.height) continue;
      var i = ty * lv.width + tx; if (lv.grid[i] !== 7) continue;
      var reg = lv.hidden.region[i]; if (!lv.hidden.found[reg]) { lv.hidden.found[reg] = true; found = true; }
    }
    return found;
  }
  function updateMovers(lv, dt) {
    lv.movers.forEach(function (m) { var ox = m.x, oy = m.y; m.t += dt; placeMover(m); m.dx = m.x - ox; m.dy = m.y - oy; });
  }
  return { loadAll: loadAll, build: build, updateMovers: updateMovers, revealHidden: revealHidden };
})();
