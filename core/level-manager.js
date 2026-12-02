// Lädt levels/*.js (laut level-list.js) und baut aus einer Leveldefinition ein Laufzeit-Level.
// Tiles: 1 fest | 2 One-Way (nur thematisch, z. B. Wolken/Äste) | 3 brüchig (Rammstoß)
// Chunked Levels: Wenn def.chunks definiert ist, wird das Level zufällig aus Bauklötzen zusammengesetzt.
MB.LevelManager = (function () {
  var T = MB.config.game.tile;

  function seededRng(seed) {
    var s = (seed ^ 0xDEADBEEF) >>> 0;
    return function () { s = Math.imul(s ^ (s >>> 16), 0x45d9f3b); s = Math.imul(s ^ (s >>> 16), 0x45d9f3b); s = (s ^ (s >>> 16)) >>> 0; return s / 0x100000000; };
  }
  function assembleChunks(def) {
    var SV = MB.Save.data;
    if (!SV.world.levelSeeds) SV.world.levelSeeds = {};
    if (!SV.world.levelSeeds[def.id]) { SV.world.levelSeeds[def.id] = (Date.now() & 0xFFFFFF) ^ (Math.random() * 0xFFFFFF | 0); MB.Save.save(); }
    var rng = seededRng(SV.world.levelSeeds[def.id]);
    var selected = [];
    // Unterstützt zwei Formate:
    // 1. Verschachtelt [[varA, varB, ...], [varA2, ...]] -> pro Slot eine Variante wählen
    // 2. Flach [ck1, ck2, ...] mit chunkCount -> wie bisher
    var chunks = def.chunks;
    if (chunks.length > 0 && Array.isArray(chunks[0])) {
      // Verschachteltes Format: Slot-Gruppen
      chunks.forEach(function (group) {
        var pick = group[Math.floor(rng() * group.length)];
        selected.push(pick);
      });
    } else {
      var pool = chunks.slice(), n = def.chunkCount || pool.length;
      for (var i = 0; i < n && pool.length; i++) { var j = Math.floor(rng() * pool.length); selected.push(pool.splice(j, 1)[0]); }
    }
    var out = { solids: [], cracked: [], oneways: [], items: [], enemies: [], spikes: [], checkpoints: [], movers: [], springs: [], secretWalls: [], hidden: [], dark: [] };
    var totalW = 0;
    selected.forEach(function (ck) {
      var ox = totalW;
      out.solids = out.solids.concat((ck.solids || []).map(function (r) { return [r[0]+ox,r[1],r[2],r[3]]; }));
      out.cracked = out.cracked.concat((ck.cracked || []).map(function (r) { return [r[0]+ox,r[1],r[2],r[3]]; }));
      out.springs = out.springs.concat((ck.springs || []).map(function (r) { return [r[0]+ox,r[1],r[2]]; }));
      out.secretWalls = out.secretWalls.concat((ck.secretWalls || []).map(function (r) { return [r[0]+ox,r[1],r[2],r[3]]; }));
      out.dark = out.dark.concat((ck.dark || []).map(function (r) { return [r[0]+ox,r[1],r[2],r[3]]; }));
      out.hidden = out.hidden.concat((ck.hidden || []).map(function (r) { return [r[0]+ox,r[1],r[2],r[3]]; }));
      out.oneways = out.oneways.concat((ck.oneways || []).map(function (r) { return [r[0]+ox,r[1],r[2],r[3]]; }));
      out.items = out.items.concat((ck.items || []).map(function (s) { var c=s.slice(); c[1]=(c[1]||0)+ox; return c; }));
      out.enemies = out.enemies.concat((ck.enemies || []).map(function (e) { return [e[0],e[1]+ox,e[2],e[3]||null]; }));
      out.spikes = out.spikes.concat((ck.spikes || []).map(function (s) { return [s[0]+ox,s[1],s[2]]; }));
      out.checkpoints = out.checkpoints.concat((ck.checkpoints || []).map(function (c) { return [c[0]+ox,c[1]]; }));
      out.movers = out.movers.concat((ck.movers || []).map(function (m) { return Object.assign({},m,{x:(m.x||0)+ox}); }));
      totalW += ck.width;
    });
    var goalY = def.goal ? def.goal.y : (def.height - 4);
    return Object.assign({}, def, out, { width: totalW, goal: { x: totalW - 8, y: goalY } });
  }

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
    if (def.chunks && def.chunks.length > 0) def = assembleChunks(def);
    var w = def.width, h = def.height, grid = new Uint8Array(w * h), SV = MB.Save.data;
    (def.solids || []).forEach(function (r) { fill(grid, w, h, r[0], r[1], r[2], r[3], 1, false); });
    (def.cracked || []).forEach(function (r) { fill(grid, w, h, r[0], r[1], r[2], r[3], 3, false); });
    (def.secretWalls || []).forEach(function (r) { fill(grid, w, h, r[0], r[1], r[2], r[3], 6, false); });   // Rammstoß-Wand, sieht wie Erde aus
    (def.springs || []).forEach(function (r) { fill(grid, w, h, r[0], r[1], r[2], 1, 4, false); });          // Feder
    (def.oneways || []).forEach(function (r) { fill(grid, w, h, r[0], r[1], r[2], 1, 2, true); });
    (def.hidden || []).forEach(function (r) { fill(grid, w, h, r[0], r[1], r[2], r[3], 7, false); });         // begehbare Tarnerde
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
      width: w, height: h, pxW: w * T, pxH: h * T, grid: grid, hidden: hid, dark: def.dark || [],
      items: items, totals: totals, movers: movers,
      enemies: (def.enemies || []).map(MB.Enemies.create).filter(Boolean),
      spikes: (def.spikes || []).map(function (s) { return { tx: s[0], ty: s[1], n: s[2], x: s[0] * T + 4, y: (s[1] + 1) * T - 14, w: s[2] * T - 8, h: 14 }; }),
      checkpoints: (def.checkpoints || []).map(function (c) { return { tx: c[0], ty: c[1], x: c[0] * T, y: (c[1] + 1) * T, active: false }; }),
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
