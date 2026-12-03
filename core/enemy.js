// Gegner. Verhalten über data/enemies.js -> behavior ('walk' | 'fly'). Neues Verhalten: in "behaviors" ergänzen.
VG.Enemies = (function () {
  var cfg = VG.config.game, T = cfg.tile, P = cfg.physics, Col = VG.Collision;

  var behaviors = {
    walk: function (e, dt, lv) {
      e.vx = e.dir * e.def.speed;
      e.vy = Math.min(e.vy + P.gravity * dt, P.maxFall);
      var hit = VG.Physics.moveBody(e, dt, lv);
      if (hit.left || hit.right) e.dir *= -1;
      else if (e.def.turnAtLedge && hit.down) {
        var ax = e.dir > 0 ? e.x + e.w + 1 : e.x - 1;
        var tx = Math.floor(ax / T), ty = Math.floor((e.y + e.h + 1) / T);
        if (!Col.solidAt(lv, tx, ty) && !Col.onewayAt(lv, tx, ty)) e.dir *= -1;
      }
    },
    hop: function (e, dt, lv) {
      e.vy = Math.min(e.vy + P.gravity * dt, P.maxFall);
      e.hopT = (e.hopT === undefined ? e.phase : e.hopT) - dt;
      if (e.grounded && e.hopT <= 0) { e.vy = e.def.jump; e.hopT = e.def.interval; }
      e.vx = e.grounded ? 0 : e.dir * e.def.speed;
      var hit = VG.Physics.moveBody(e, dt, lv); e.grounded = hit.down;
      if (hit.left || hit.right) e.dir *= -1;
    },
    fly: function (e, dt) {
      e.phase += dt * e.def.speed / e.range;
      var nx = e.x0 + Math.sin(e.phase) * e.range;
      e.vx = (nx - e.x) / dt; e.x = nx;
      e.y = e.y0 + Math.sin(e.phase * 2.1) * e.def.bob;
      e.dir = Math.cos(e.phase) >= 0 ? 1 : -1;
    }
  };

  // spec: [typ, tileX, tileY, {optionen}]
  function create(spec) {
    var def = VG.data.enemies[spec[0]];
    if (!def) { console.warn('Unbekannter Gegner:', spec[0]); return null; }
    var o = spec[3] || {};
    var e = { type: spec[0], def: def, w: def.w, h: def.h, vx: 0, vy: 0, dir: o.dir || -1, alive: true, deadT: 0, phase: o.phase || 0 };
    if (def.behavior === 'fly') {
      e.x0 = (spec[1] + 0.5) * T - e.w / 2; e.y0 = (spec[2] + 0.5) * T - e.h / 2;
      e.x = e.x0; e.y = e.y0; e.range = (o.range || def.range) * T;
    } else {
      e.x = (spec[1] + 0.5) * T - e.w / 2; e.y = (spec[2] + 1) * T - e.h;
    }
    return e;
  }
  function update(e, dt, lv) { (behaviors[e.def.behavior] || behaviors.walk)(e, dt, lv); }
  return { create: create, update: update };
})();
