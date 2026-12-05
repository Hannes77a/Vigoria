// Zusatz-Mechaniken (Katalog: LEVEL_BAUKASTEN.md): Feuerbalken, Stalaktiten, Fels-Lawine, verborgene Blöcke, Runen.
// (Schwimmen + Wandsprung: core/player.js, Zeit-Tore: core/mechanics.js, Zeichnen: core/renderer-extra.js.)
// Aufruf aus core/game.js: Extra.update(lv, p, dt) -> Extra.hazardHit(lv, p) -> Schaden; Extra.onRespawn(lv).
VG.Extra = (function () {
  var T = VG.config.game.tile, M = VG.config.game.mech, Col = VG.Collision;
  function sfx(n) { if (VG.Audio) VG.Audio.sfx(n); }

  // ---------- Feuerbalken: Kugeln im Abstand von 22 px entlang eines drehenden Arms ----------
  function fireBalls(f, time) {
    var a = f.phase + f.speed * time, n = Math.max(2, Math.round(f.len / 22)), out = [];
    for (var i = 0; i <= n; i++) { var d = f.len * i / n; out.push({ x: f.x + Math.cos(a) * d, y: f.y + Math.sin(a) * d }); }
    return out;
  }

  // ---------- Verborgene Blöcke (Tile 16): von unten dagegenspringen -> fest (17), Inhalt fällt heraus ----------
  function updateBlocks(lv, p) {
    if (!lv.blocks.length || p.vy >= 0) return;
    var ty = Math.floor(p.y / T), l = Math.floor((p.x + 2) / T), r = Math.floor((p.x + p.w - 2) / T);
    if (ty < 0 || ty >= lv.height) return;
    for (var tx = l; tx <= r; tx++) {
      var i = ty * lv.width + tx; if (lv.grid[i] !== 16) continue;
      lv.grid[i] = 17; p.y = (ty + 1) * T; p.vy = 0; sfx('bump');
      lv.blocks.forEach(function (b) { if (b.tx === tx && b.ty === ty) b.found = true; });
      lv.items.forEach(function (it) { if (it.locked && it.blockIdx === i) it.locked = false; });
      sfx('secret'); break;
    }
  }

  // ---------- Stalaktiten: wackeln, wenn man darunter steht, fallen dann; kommen nach einer Weile wieder ----------
  function updateStals(lv, p, dt) {
    var cx = p.x + p.w / 2;
    lv.stals.forEach(function (s) {
      if (s.state === 0) {
        if (Math.abs(cx - (s.x + 10)) < M.stalRange && p.y + p.h > s.y0 + 20 && p.y < s.floorY) { s.state = 1; s.t = M.stalShake; sfx('crumble'); }
      } else if (s.state === 1) {
        s.t -= dt; if (s.t <= 0) { s.state = 2; s.vy = 0; }
      } else if (s.state === 2) {
        s.vy += M.stalGrav * dt; s.y += s.vy * dt;
        if (s.y + 44 >= s.floorY) { s.y = s.floorY - 44; s.state = 3; s.t = M.stalBack; sfx('smash'); }
      } else if (s.state === 3) {
        s.t -= dt; if (s.t <= 0) { s.state = 0; s.y = s.y0; }
      }
    });
  }
  function stalRect(s) { return { x: s.x + 2, y: s.y + 4, w: 16, h: 40 }; }

  // ---------- Lawine: Fels rollt nach dem Ausloeser von links heran ----------
  function groundY(lv, x) {
    var tx = Math.max(0, Math.min(lv.width - 1, Math.floor(x / T)));
    for (var ty = 0; ty < lv.height; ty++) { var v = lv.grid[ty * lv.width + tx]; if (v && v !== 8 && v !== 9 && v !== 16 && v !== 7) return ty * T; }
    return lv.height * T;
  }
  function updateChases(lv, p, dt) {
    lv.chases.forEach(function (c) {
      var cx = p.x + p.w / 2;
      if (c.state === 0 && cx > c.trig && cx < c.ex) { c.state = 1; c.t = M.boulderDelay; c.x = c.sx; sfx('smash'); }
      else if (c.state === 1) {   // Rumpeln, dann los
        c.t -= dt; if (c.t <= 0) c.state = 2;
        c.y = groundY(lv, c.x);
      } else if (c.state === 2) {
        c.x += c.speed * dt; c.rot += c.speed * dt / M.boulderR; c.y = groundY(lv, c.x);
        if (c.x >= c.ex) { c.state = 3; c.t = 0.6; sfx('smash'); }
      } else if (c.state === 3) { c.t -= dt; }
    });
  }
  function boulderRect(c) { var r = M.boulderR; return { x: c.x - r + 4, y: c.y - 2 * r + 4, w: 2 * r - 8, h: 2 * r - 8 }; }

  function update(lv, p, dt) {
    updateBlocks(lv, p); updateStals(lv, p, dt); updateChases(lv, p, dt);
  }

  // Schadensquelle unter der Figur (oder null): { x } = Position, von der die Figur weggestossen wird
  function hazardHit(lv, p) {
    var i, j, r = M.fireBall;
    for (i = 0; i < lv.firebars.length; i++) {
      var balls = fireBalls(lv.firebars[i], lv.time);
      for (j = 0; j < balls.length; j++) {
        var b = balls[j];
        if (b.x + r > p.x + 3 && b.x - r < p.x + p.w - 3 && b.y + r > p.y + 3 && b.y - r < p.y + p.h - 2) return { x: b.x };
      }
    }
    for (i = 0; i < lv.stals.length; i++) { var s = lv.stals[i]; if (s.state === 2 && Col.overlap(p, stalRect(s))) return { x: s.x + 10 }; }
    for (i = 0; i < lv.chases.length; i++) { var c = lv.chases[i]; if (c.state === 2 && Col.overlap(p, boulderRect(c))) return { x: c.x + 60 }; }
    return null;
  }

  // Nach Tod/Absturz am Fahnenpunkt: Lawinen und Stalaktiten zuruecksetzen
  function onRespawn(lv) {
    lv.chases.forEach(function (c) { c.state = 0; c.x = c.sx; });
    lv.stals.forEach(function (s) { s.state = 0; s.y = s.y0; });
  }

  // Runen: alle gesammelt -> Tore der Farbe 'rune' gehen auf
  function onRune(lv) {
    lv.runes.found++; sfx('key');
    if (lv.runes.found >= lv.runes.total) VG.Mechanics.openGates(lv, 'rune');
  }

  return { update: update, hazardHit: hazardHit, onRespawn: onRespawn, onRune: onRune, fireBalls: fireBalls, stalRect: stalRect, boulderRect: boulderRect };
})();
