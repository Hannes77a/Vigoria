// Kräfte-System: Kerne (Drops) besiegter Gegner, Aufnehmen, Zeitlimit, Feuerbälle. Daten: data/powers.js
VG.Powers = (function () {
  var D = VG.data.powers, C = VG.config.powers, Col = VG.Collision;

  function reset(lv) { lv.drops = []; lv.shots = []; }
  // Gegner wurde besiegt (Stampfen, Rammstoß oder Feuerball)
  function onKill(lv, e) {
    var id = e.def.gives; if (!id || !D[id] || !lv.drops) return;
    lv.drops.push({ x: e.x + e.w / 2, y: e.y + e.h / 2, power: id, age: 0, phase: Math.random() * 6 });
  }
  function grant(p, id) { var d = D[id]; p.power = { id: id, t: d.time, ammo: d.ammo || 0 }; }
  function sfx(n) { if (VG.Audio) VG.Audio.sfx(n); }

  function shoot(p, lv) {
    var pw = p.power; if (!pw || pw.id !== 'fire' || pw.ammo <= 0 || lv.shots.length >= C.maxShots) return;
    pw.ammo--; sfx('ability');
    lv.shots.push({ x: p.x + p.w / 2 + p.facing * 14 - 5, y: p.y + 14, w: 10, h: 10, vx: p.facing * C.shotSpeed, vy: 120, t: 0 });
  }
  function update(dt, p, lv, pressed) {
    var i, j, pw = p.power;
    if (pw) { pw.t -= dt; if (pw.t <= 0 || (pw.id === 'fire' && pw.ammo <= 0 && !lv.shots.length)) p.power = null; }
    if (pressed && pressed.power) shoot(p, lv);
    // Kerne: schweben, werden ab kurzer Verzögerung angezogen, verschwinden nach einer Weile
    var cx = p.x + p.w / 2, cy = p.y + p.h / 2;
    for (i = lv.drops.length - 1; i >= 0; i--) {
      var d = lv.drops[i]; d.age += dt;
      if (d.age > C.dropLife) { lv.drops.splice(i, 1); continue; }
      var dx = cx - d.x, dy = cy - d.y, dist = Math.hypot(dx, dy);
      if (d.age > C.magnetDelay && dist < C.magnetRange && dist > 1) { var sp = 220 * dt; d.x += dx / dist * sp; d.y += dy / dist * sp; }
      if (Math.abs(cx - d.x) < p.w / 2 + 10 && Math.abs(cy - d.y) < p.h / 2 + 10) {
        grant(p, d.power); lv.drops.splice(i, 1); sfx('gem');
        if (VG.UI && VG.UI.banner) VG.UI.banner(D[p.power.id].name + '!');
      }
    }
    // Feuerbälle: hüpfen über den Boden, prallen an Wänden ab, besiegen Gegner
    for (i = lv.shots.length - 1; i >= 0; i--) {
      var s = lv.shots[i]; s.t += dt; s.vy = Math.min(s.vy + C.shotGravity * dt, 700);
      var vx0 = s.vx, hit = VG.Physics.moveBody(s, dt, lv);
      if (hit.down) s.vy = C.shotBounce;
      if (hit.left || hit.right || s.t > C.shotLife || s.y > lv.pxH + 40) { lv.shots.splice(i, 1); continue; }
      s.vx = vx0;
      for (j = 0; j < lv.enemies.length; j++) {
        var e = lv.enemies[j];
        if (e.alive && Col.overlap(s, e)) { e.alive = false; e.deadT = 0.25; onKill(lv, e); sfx('stomp'); lv.shots.splice(i, 1); break; }
      }
    }
  }
  // Text fürs HUD, z. B. "🔥 4" oder "⚡ 12s"
  function hudText(p) {
    var pw = p && p.power; if (!pw) return '';
    var d = D[pw.id]; return d.icon + ' ' + (pw.id === 'fire' ? pw.ammo : Math.ceil(pw.t) + 's');
  }
  function fireReady(p) { var pw = p && p.power; return !!(pw && pw.id === 'fire' && pw.ammo > 0); }
  return { reset: reset, onKill: onKill, update: update, hudText: hudText, fireReady: fireReady };
})();
