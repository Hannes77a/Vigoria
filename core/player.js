// Spielerfigur: Laufen, Springen (Coyote, Buffer, variable Höhe), Begleiter-Fähigkeiten (Doppelsprung, Gleiten, Rammstoß).
MB.Player = (function () {
  var cfg = MB.config.game, P = cfg.physics, T = cfg.tile, Col = MB.Collision;

  function create(tx, ty) {
    var extra = (MB.Save.data.upgrades && MB.Save.data.upgrades.maxHp) || 0, hp = cfg.player.hp + extra;
    var p = { w: cfg.player.w, h: cfg.player.h, vx: 0, vy: 0, facing: 1, onGround: false, coyote: 0, jumpBuf: 0,
      hp: hp, maxHp: hp, invuln: 0, stun: 0, standingOn: null, dead: false, prevBottom: 0,
      airJumps: 1, dashT: 0, dashDir: 1, gliding: false };
    place(p, tx, ty); return p;
  }
  function place(p, tx, ty) {
    p.x = (tx + 0.5) * T - p.w / 2; p.y = (ty + 1) * T - p.h;
    p.vx = 0; p.vy = 0; p.standingOn = null; p.prevBottom = p.y + p.h; p.dashT = 0;
  }
  function approach(v, t, d) { return v < t ? Math.min(v + d, t) : Math.max(v - d, t); }
  function sfx(n) { if (MB.Audio) MB.Audio.sfx(n); }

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

  function update(p, dt, input, lv) {
    if (p.dead) { p.vy = Math.min(p.vy + P.gravity * dt, P.maxFall); p.y += p.vy * dt; p.x += p.vx * dt; return; }
    if (p.invuln > 0) p.invuln -= dt;
    if (p.stun > 0) p.stun -= dt;

    var so = p.standingOn; p.standingOn = null;
    if (so) { p.x += so.dx; p.y += so.dy; }
    p.gliding = false;

    var dashing = p.dashT > 0;
    if (dashing) {
      p.dashT -= dt; p.vx = p.dashDir * P.dashSpeed; p.vy = 0; breakAhead(p, lv);
    } else {
      var ax = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      if (p.stun <= 0) {
        if (ax !== 0) {
          var a = p.onGround ? P.groundAccel : P.airAccel, turn = (p.vx * ax < 0) ? 1.6 : 1;
          p.vx = approach(p.vx, ax * P.runSpeed, a * turn * dt); p.facing = ax;
        } else p.vx = approach(p.vx, 0, (p.onGround ? P.groundFriction : P.airFriction) * dt);
      }
      p.jumpBuf = input.jumpPressed ? P.jumpBuffer : p.jumpBuf - dt;
      p.coyote = p.onGround ? P.coyoteTime : p.coyote - dt;
      if (p.jumpBuf > 0 && p.coyote > 0) { p.vy = P.jumpVel; p.jumpBuf = 0; p.coyote = 0; p.onGround = false; sfx('jump'); }
      var g = P.gravity; if (p.vy < 0 && !input.jump) g *= P.jumpCutMult;
      p.vy = Math.min(p.vy + g * dt, P.maxFall);
      if (input.glide && p.vy > P.glideFall && !p.onGround) { p.vy = P.glideFall; p.gliding = true; }
    }

    p.prevBottom = p.y + p.h;
    var vyBefore = p.vy, hit = MB.Physics.moveBody(p, dt, lv);
    if (dashing && p.dashT <= 0) p.vx = p.dashDir * P.runSpeed * 0.7;
    p.onGround = hit.down;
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
    p.hp--; p.invuln = cfg.player.invulnTime; p.stun = 0.25;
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
