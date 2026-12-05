// Spielerfigur: Laufen, Springen (Coyote, Buffer, variable Höhe), Klettern (Ranken/Leitern), Eis, Förderband, Aufwind,
// Wasser (Schwimmen), Wandsprung an Moos-Felswänden (Tile 15), Begleiter-Fähigkeiten (Doppelsprung, Gleiten, Rammstoß).
VG.Player = (function () {
  var cfg = VG.config.game, P = cfg.physics, T = cfg.tile, Col = VG.Collision;

  function create(tx, ty) {
    var extra = (VG.Save.data.upgrades && VG.Save.data.upgrades.maxHp) || 0, hp = cfg.player.hp + extra;
    var p = { w: cfg.player.w, h: cfg.player.h, vx: 0, vy: 0, facing: 1, onGround: false, coyote: 0, jumpBuf: 0,
      hp: hp, maxHp: hp, invuln: 0, stun: 0, standingOn: null, dead: false, prevBottom: 0,
      airJumps: 1, dashT: 0, dashDir: 1, gliding: false,
      climbing: false, grabCd: 0, popT: 0, popDir: 1, inWind: false, warpCd: 0,
      swim: false, breachCd: 0, wallT: 0, wallDir: 1, wallLock: 0 };
    place(p, tx, ty); return p;
  }
  function place(p, tx, ty) {
    p.x = (tx + 0.5) * T - p.w / 2; p.y = (ty + 1) * T - p.h;
    p.vx = 0; p.vy = 0; p.standingOn = null; p.prevBottom = p.y + p.h; p.dashT = 0; p.climbing = false; p.popT = 0; p.grabCd = 0.2; p.wallT = 0; p.wallLock = 0; p.swim = false; p.breachCd = 0;
  }
  function pwr(p, key) { var pw = p.power; return (pw && VG.data.powers && VG.data.powers[pw.id][key]) || 1; }   // Kraft-Faktor (Sprungkraft/Tempo), sonst 1
  function approach(v, t, d) { return v < t ? Math.min(v + d, t) : Math.max(v - d, t); }
  function sfx(n) { if (VG.Audio) VG.Audio.sfx(n); }

  // Rammstoß zerbricht brüchige Blöcke (Tile 3) direkt vor dem Spieler
  function breakAhead(p, lv) {
    var px = p.dashDir > 0 ? p.x + p.w + 10 : p.x - 10, tx = Math.floor(px / T), broke = false;
    var top = Math.floor(p.y / T), bot = Math.floor((p.y + p.h - 0.01) / T);
    if (tx < 0 || tx >= lv.width) return;
    for (var ty = top; ty <= bot; ty++) {
      if (ty >= 0 && ty < lv.height && (lv.grid[ty * lv.width + tx] === 3 || lv.grid[ty * lv.width + tx] === 6)) { lv.grid[ty * lv.width + tx] = 0; broke = true; }
    }
    if (broke) sfx('smash');
  }


  // ---------- Klettern (Ranken 8 / Leitern 9) ----------
  function climbAtBody(p, lv, yOff) { return Col.climbAt(lv, Math.floor((p.x + p.w / 2) / T), Math.floor((p.y + yOff) / T)); }
  function startClimb(p, lv) {
    p.climbing = true; p.vx = 0; p.vy = 0; p.onGround = false; p.coyote = 0; p.jumpBuf = 0; p.gliding = false; p.dashT = 0; p.airJumps = 1; p.standingOn = null;
    var tx = Math.floor((p.x + p.w / 2) / T), nx = (tx + 0.5) * T - p.w / 2;   // mittig auf die Ranke setzen (wenn dort Platz ist)
    var top = Math.floor(p.y / T), bot = Math.floor((p.y + p.h - 0.01) / T), ok = true;
    for (var ty = top; ty <= bot; ty++) { if (Col.solidAt(lv, Math.floor(nx / T), ty) || Col.solidAt(lv, Math.floor((nx + p.w - 0.01) / T), ty)) ok = false; }
    if (ok) p.x = nx;
  }
  // Oberes Ende erreicht: kleiner Hüpfer zur Seite auf die Kante (Richtung = die Seite mit festem Boden auf Kopfhöhe + 1)
  function popOut(p, lv) {
    var tx = Math.floor((p.x + p.w / 2) / T), row = Math.floor(p.y / T) + 1, dir = p.facing;
    [dir, -dir].some(function (d) {
      if (Col.solidAt(lv, tx + d, row) && !Col.solidAt(lv, tx + d, row - 1)) { dir = d; return true; }
      return false;
    });
    p.climbing = false; p.popT = 0.38; p.popDir = dir; p.vy = P.popVel; p.facing = dir; p.grabCd = 0.2;
  }
  function climbStep(p, dt, input, lv) {
    var vyI = (input.down ? 1 : 0) - (input.up ? 1 : 0), hx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    var jo = input.jumpOff !== undefined ? input.jumpOff : input.jumpPressed;
    if (jo) {   // Absprung (seitlich oder nach oben)
      p.climbing = false; p.grabCd = 0.3; p.vy = P.climbJumpVel; p.vx = hx * P.runSpeed * 0.85; if (hx) p.facing = hx; p.jumpBuf = 0; p.coyote = 0; p.onGround = false; sfx('jump'); return;
    }
    p.vy = vyI * P.climbSpeed; p.vx = hx * P.climbSide; if (hx) p.facing = hx;
    p.prevBottom = p.y + p.h;
    var hit = VG.Physics.moveBody(p, dt, lv);
    if (hit.down && vyI > 0) { p.climbing = false; p.onGround = true; p.grabCd = 0.15; return; }
    if (!climbAtBody(p, lv, p.h * 0.5)) {   // Rankenbereich verlassen
      if (vyI < 0) popOut(p, lv); else { p.climbing = false; p.grabCd = 0.15; }
    }
  }
  function tileUnderFeet(p, lv) {
    var ty = Math.floor((p.y + p.h + 1) / T), a = Math.floor((p.x + 3) / T), b = Math.floor((p.x + p.w - 3) / T), c = Math.floor((p.x + p.w / 2) / T), v = 0, i;
    if (ty < 0 || ty >= lv.height) return 0;
    var order = [c, a, b];
    for (i = 0; i < 3; i++) { var tx = order[i]; if (tx < 0 || tx >= lv.width) continue; v = lv.grid[ty * lv.width + tx]; if (v === 10 || v === 11 || v === 12) return v; }
    return 0;
  }
  function inWind(p, lv) {
    if (!lv.winds || !lv.winds.length) return false;
    var cx = p.x + p.w / 2, cy = p.y + p.h / 2;
    for (var i = 0; i < lv.winds.length; i++) { var w = lv.winds[i]; if (cx > w.x && cx < w.x + w.w && cy > w.y && cy < w.y + w.h) return true; }
    return false;
  }

  // ---------- Wasser: Schwimmen ----------
  function waterZone(p, lv) {
    if (!lv.waters || !lv.waters.length) return null;
    var cx = p.x + p.w / 2, cy = p.y + p.h / 2;
    for (var i = 0; i < lv.waters.length; i++) { var w = lv.waters[i]; if (cx > w.x && cx < w.x + w.w && cy > w.y && cy < w.y + w.h) return w; }
    return null;
  }
  // Sprungtaste halten = aufwaerts schwimmen; an der Oberflaeche hopst die Figur aus dem Wasser (Ufer erreichen)
  function swimStep(p, input, dt, wz) {
    p.airJumps = 1; p.gliding = false; p.jumpBuf = 0;
    if (!input.jump) return;
    p.vy = approach(p.vy, P.waterSwimUp, P.waterSwimAccel * dt);
    if ((p.y + p.h * 0.5) - wz.y < 10 && p.breachCd <= 0) { p.vy = P.waterBreach; p.breachCd = P.waterBreachCd; sfx('splash'); }
  }

  function update(p, dt, input, lv) {
    if (p.dead) { p.vy = Math.min(p.vy + P.gravity * dt, P.maxFall); p.y += p.vy * dt; p.x += p.vx * dt; return; }
    if (p.invuln > 0) p.invuln -= dt;
    if (p.stun > 0) p.stun -= dt;

    if (p.grabCd > 0) p.grabCd -= dt;
    if (p.warpCd > 0) p.warpCd -= dt;
    if (p.wallLock > 0) p.wallLock -= dt;
    if (p.wallT > 0) p.wallT -= dt;
    if (p.breachCd > 0) p.breachCd -= dt;
    var so = p.standingOn; p.standingOn = null;
    if (so) { p.x += so.dx; p.y += so.dy; }
    p.gliding = false;

    // Klettern: an Ranke/Leiter greifen (hoch/runter halten) oder weiterklettern
    if (!p.climbing && p.grabCd <= 0 && p.dashT <= 0 && p.stun <= 0 && (input.up || input.down) && climbAtBody(p, lv, p.h * 0.5)) startClimb(p, lv);
    if (p.climbing) { climbStep(p, dt, input, lv); return; }
    var surf = p.onGround ? tileUnderFeet(p, lv) : 0;   // Boden unter den Füßen (Eis / Förderband)
    p.inWind = inWind(p, lv);
    var wz = waterZone(p, lv), wasSwim = p.swim; p.swim = !!wz;
    if (p.swim && !wasSwim && p.vy > 120) sfx('splash');

    var dashing = p.dashT > 0;
    if (dashing) {
      p.dashT -= dt; p.vx = p.dashDir * P.dashSpeed; p.vy = 0; breakAhead(p, lv);
    } else {
      var ax = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      var ice = surf === 10;
      if (p.popT > 0) { p.popT -= dt; p.vx = p.popDir * P.popSpeed; }   // Hüpfer über die Kante am Rankenende
      else if (p.wallLock > 0) { /* Abstoß von der Wand: Eingabe kurz gesperrt */ }
      else if (p.stun <= 0) {
        if (ax !== 0) {
          var a = p.onGround ? (ice ? P.iceAccel : P.groundAccel) : P.airAccel, turn = (p.vx * ax < 0) ? (ice ? 1.0 : 1.6) : 1;
          p.vx = approach(p.vx, ax * P.runSpeed * pwr(p, 'speedMult') * (p.swim ? P.waterSpeed : 1), a * turn * dt); p.facing = ax;
        } else p.vx = approach(p.vx, 0, (p.onGround ? (ice ? P.iceFriction : P.groundFriction) : P.airFriction) * dt);
      }
      p.jumpBuf = input.jumpPressed ? P.jumpBuffer : p.jumpBuf - dt;
      p.coyote = p.onGround ? P.coyoteTime : p.coyote - dt;
      if (p.jumpBuf > 0 && p.coyote > 0 && !p.swim) { p.vy = P.jumpVel * pwr(p, 'jumpMult'); p.jumpBuf = 0; p.coyote = 0; p.onGround = false; sfx('jump'); }
      else if (p.jumpBuf > 0 && p.wallT > 0 && !p.onGround && !p.swim) {   // Wandsprung: von einer Moos-Felswand abstoßen
        p.vy = P.wallJumpVel * pwr(p, 'jumpMult'); p.vx = -p.wallDir * P.wallKick; p.facing = -p.wallDir; p.wallLock = P.wallLock; p.jumpBuf = 0; p.wallT = 0; p.coyote = 0; sfx('jump');
      }
      var g = P.gravity; if (p.vy < 0 && !input.jump) g *= P.jumpCutMult;
      if (p.swim) g = P.gravity * P.waterGrav;
      p.vy = Math.min(p.vy + g * dt, p.swim ? P.waterMaxFall : P.maxFall);
      if (p.swim) swimStep(p, input, dt, wz);
      else if (p.inWind) p.vy = Math.max(P.windMaxUp, p.vy - P.windAccel * dt);   // Aufwind trägt nach oben
      else if (input.glide && p.vy > P.glideFall && !p.onGround) { p.vy = P.glideFall; p.gliding = true; }
    }

    p.prevBottom = p.y + p.h;
    var belt = (p.onGround && !dashing) ? (surf === 11 ? -P.beltSpeed : (surf === 12 ? P.beltSpeed : 0)) : 0;   // Förderband schiebt
    p.vx += belt;
    var vyBefore = p.vy, hit = VG.Physics.moveBody(p, dt, lv);
    if (belt && !hit.left && !hit.right) p.vx -= belt;
    if (dashing && p.dashT <= 0) p.vx = p.dashDir * P.runSpeed * 0.7;
    p.onGround = hit.down;
    if (!hit.down && !p.swim && !dashing) {   // Moos-Felswand (Tile 15) neben der Figur: rutschen + Wandsprung moeglich
      var wm = Math.floor((p.y + p.h * 0.5) / T), side = 0;
      if (wm >= 0 && wm < lv.height) {
        var tr = Math.floor((p.x + p.w + 1) / T), tl = Math.floor((p.x - 1) / T);
        if (tr >= 0 && tr < lv.width && lv.grid[wm * lv.width + tr] === 15) side = 1;
        else if (tl >= 0 && tl < lv.width && lv.grid[wm * lv.width + tl] === 15) side = -1;
      }
      if (side) { p.wallDir = side; p.wallT = P.wallCoyote; if (p.vy > P.wallSlide && ((side > 0 && input.right) || (side < 0 && input.left))) p.vy = P.wallSlide; }
    }
    if (hit.down) {
      p.airJumps = 1;
      if (vyBefore > 100) {   // Feder (Tile 4): Landung aus dem Sprung federt hoch
        var sx = Math.floor((p.x + p.w / 2) / T), sy = Math.floor((p.y + p.h + 1) / T);
        if (sx >= 0 && sx < lv.width && sy >= 0 && sy < lv.height && lv.grid[sy * lv.width + sx] === 4) {
          p.vy = input.jump ? P.springVel : P.springVelLow; p.onGround = false; p.coyote = 0; p.standingOn = null; sfx('spring');
        }
      }
    }

    if (lv.movers) {
      for (var i = 0; i < lv.movers.length; i++) {
        var m = lv.movers[i], overlapX = p.x + p.w > m.x + 2 && p.x < m.x + m.w - 2;
        if (!overlapX) continue;
        if (!hit.down && vyBefore >= 0 && p.prevBottom <= m.y + 6 + Math.max(0, m.dy) && p.y + p.h >= m.y) {
          p.y = m.y - p.h; p.vy = 0; p.onGround = true; p.airJumps = 1; p.standingOn = m; break;
        }
        // von unten gegen die Plattform springen: Kopf stoßen
        if (vyBefore < 0 && p.prevBottom - p.h >= m.y + m.h - 4 && p.y < m.y + m.h && p.y + p.h > m.y) { p.y = m.y + m.h; p.vy = 0; }
      }
    }
  }

  function hurt(p, srcX) {
    if (p.invuln > 0 || p.dead || p.dashT > 0) return false;
    p.hp--; p.invuln = cfg.player.invulnTime; p.stun = 0.25; p.climbing = false; p.grabCd = 0.5; p.popT = 0; p.wallLock = 0;
    p.vy = -320; p.vx = (p.x + p.w / 2 < srcX ? -1 : 1) * 190; p.onGround = false; p.standingOn = null;
    sfx('hurt'); return true;
  }
  // Fähigkeiten (von data/abilities.js aufgerufen)
  function tryDoubleJump(p) {
    if (p.dead || p.onGround || p.coyote > 0 || p.airJumps <= 0 || p.dashT > 0) return false;
    p.vy = P.doubleJumpVel; p.airJumps--; return true;
  }
  function startDash(p) {
    if (p.dead || p.dashT > 0) return false;
    p.dashT = P.dashTime; p.dashDir = p.facing; return true;
  }
  return { create: create, place: place, update: update, hurt: hurt, tryDoubleJump: tryDoubleJump, startDash: startDash };
})();
