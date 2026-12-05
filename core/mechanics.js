// Spielmechaniken der Levelwelt: Bröckelblöcke, Tore + Druckplatten + Schlüssel, Flammenrohre, Warp-Röhren.
// (Klettern, Eis, Förderband und Aufwind stecken im Spielerkern core/player.js.) Katalog: LEVEL_BAUKASTEN.md.
VG.Mechanics = (function () {
  var T = VG.config.game.tile, M = VG.config.game.mech, Col = VG.Collision;
  function sfx(n) { if (VG.Audio) VG.Audio.sfx(n); }

  // ---------- Tore ----------
  function openGates(lv, id) {
    var list = lv.gates[id], any = false; if (!list) return false;
    list.forEach(function (i) { if (lv.grid[i] === 14) { lv.grid[i] = 0; any = true; } });
    if (any) { lv.gateOpen[id] = true; sfx('gate'); }
    return any;
  }
  function updatePlates(lv, p) {
    lv.plates.forEach(function (pl) {
      if (pl.pressed || !Col.overlap(p, pl.rect)) return;
      pl.pressed = true; sfx('plate'); openGates(lv, pl.id);
      if (pl.secs) lv.gateTimers[pl.id] = pl.secs;   // Zeit-Platte: das Tor schliesst sich nach pl.secs Sekunden wieder
    });
  }
  // Zeit-Tore: schliessen sich wieder (nie auf der Figur) und die Platte ist danach erneut nutzbar
  function updateGateTimers(lv, p, dt) {
    for (var id in lv.gateTimers) {
      var t = lv.gateTimers[id]; if (!(t > 0)) continue;
      t -= dt;
      if (t <= 0) {
        var list = lv.gates[id] || [], blocked = false;
        list.forEach(function (i) { var tx = i % lv.width, ty = (i - tx) / lv.width; if (lv.grid[i] === 0 && Col.overlap(p, { x: tx * T, y: ty * T, w: T, h: T })) blocked = true; });
        if (blocked) t = 0.2;
        else { list.forEach(function (i) { if (lv.grid[i] === 0) lv.grid[i] = 14; }); lv.gateOpen[id] = false; lv.plates.forEach(function (pl) { if (pl.id === id) pl.pressed = false; }); sfx('gate'); t = 0; }
      }
      lv.gateTimers[id] = t;
    }
  }

  // ---------- Bröckelblöcke ----------
  function overlapsGroup(lv, g, p) {
    for (var k = 0; k < g.idx.length; k++) {
      var i = g.idx[k], tx = i % lv.width, ty = (i - tx) / lv.width;
      if (Col.overlap(p, { x: tx * T, y: ty * T, w: T, h: T })) return true;
    }
    return false;
  }
  function updateCrumble(lv, p, dt) {
    if (!lv.crumbleGroups.length) return;
    if (p.onGround && !p.climbing && !p.dead) {
      var ty = Math.floor((p.y + p.h + 1) / T), l = Math.floor((p.x + 2) / T), r = Math.floor((p.x + p.w - 2) / T);
      for (var tx = l; tx <= r; tx++) {
        var g = lv.crumbleOf[ty * lv.width + tx];
        if (g && g.state === 0) { g.state = 1; g.t = M.crumbleDelay; sfx('crumble'); }
      }
    }
    lv.crumbleGroups.forEach(function (g) {
      if (g.state === 1) {
        g.t -= dt;
        if (g.t <= 0) { g.state = 2; g.t = M.crumbleBack; g.idx.forEach(function (i) { lv.grid[i] = 0; }); sfx('smash'); }
      } else if (g.state === 2) {
        g.t -= dt;
        if (g.t <= 0) {
          if (overlapsGroup(lv, g, p)) g.t = 0.25;
          else { g.state = 0; g.idx.forEach(function (i) { lv.grid[i] = 13; }); }
        }
      }
    });
  }

  // ---------- Flammenrohre ----------
  // Zustand: 0 aus | 1 Vorwarnung (Rauch/Funken) | 2 Feuer. Zyklus: [aus ... Warnung ... Feuer]
  function ventState(v, time) {
    var c = (time + v.phase) % v.period, onStart = v.period - M.ventOn, warnStart = onStart - M.ventWarn;
    return c >= onStart ? 2 : (c >= warnStart ? 1 : 0);
  }
  function ventRect(v) { return { x: v.tx * T + 9, y: (v.ty - v.h) * T, w: T - 18, h: v.h * T }; }
  function ventHit(lv, p) {
    for (var i = 0; i < lv.vents.length; i++) { var v = lv.vents[i]; if (ventState(v, lv.time) === 2 && Col.overlap(p, ventRect(v))) return v; }
    return null;
  }

  // ---------- Warp-Röhren ----------
  // Auf der Röhre stehen und nach unten drücken: man taucht an der Partner-Röhre wieder auf.
  function pipeWarp(lv, p) {
    if (!p.onGround || p.warpCd > 0 || p.climbing) return false;
    var cx = p.x + p.w / 2, feet = p.y + p.h;
    for (var i = 0; i < lv.pipes.length; i++) {
      var pp = lv.pipes[i];
      var ends = [[pp.x, pp.y, pp.x2, pp.y2], [pp.x2, pp.y2, pp.x, pp.y]];
      for (var k = 0; k < 2; k++) {
        var a = ends[k];
        if (Math.abs(feet - a[1] * T) < 3 && cx > a[0] * T + 4 && cx < (a[0] + 2) * T - 4) {
          p.x = (a[2] + 1) * T - p.w / 2; p.y = a[3] * T - p.h - 0.01; p.vx = 0; p.vy = 0; p.warpCd = 0.7; p.standingOn = null; p.onGround = true;
          sfx('warp'); return true;
        }
      }
    }
    return false;
  }

  function update(lv, p, dt) {
    lv.time += dt;
    updateCrumble(lv, p, dt); updatePlates(lv, p); updateGateTimers(lv, p, dt);
  }
  return { update: update, openGates: openGates, ventState: ventState, ventRect: ventRect, ventHit: ventHit, pipeWarp: pipeWarp };
})();
