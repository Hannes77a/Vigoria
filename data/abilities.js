// Fähigkeiten. activate(ctx, creature) beim Antippen des Slots; hold:true = wirkt, solange der Slot gehalten wird (Logik im Spielerkern).
// ctx = { player, level, stats }. activate gibt false zurück, wenn nichts passiert (dann kein Cooldown).
VG.data.abilities = {
  double_jump: { id: 'double_jump', type: 'movement', cooldown: 0,   activate: function (ctx) { return VG.Player.tryDoubleJump(ctx.player); } },
  glide:       { id: 'glide',       type: 'movement', cooldown: 0,   hold: true },
  dash:        { id: 'dash',        type: 'movement', cooldown: 0.8, activate: function (ctx) { return VG.Player.startDash(ctx.player); } },
  // Nebelland-Begleiter
  super_jump:  { id: 'super_jump',  type: 'movement', cooldown: 1.0, activate: function (ctx) {   // Kängi: Federsprung vom Boden (wie Sprungfeder)
    var p = ctx.player; if (p.dead || !(p.onGround || p.coyote > 0)) return false;
    p.vy = VG.config.game.physics.springVel; p.onGround = false; p.coyote = 0; p.climbing = false; return true; } },
  fireball:    { id: 'fireball',    type: 'attack',   cooldown: 0.7, activate: function (ctx) {    // Funka: Feuerball ohne Kraft-Kern
    var p = ctx.player, lv = ctx.level, C = VG.config.powers; if (p.dead || lv.shots.length >= C.maxShots) return false;
    lv.shots.push({ x: p.x + p.w / 2 + p.facing * 14 - 5, y: p.y + 14, w: 10, h: 10, vx: p.facing * C.shotSpeed, vy: 120, t: 0 }); return true; } },
  shield:      { id: 'shield',      type: 'defense',  cooldown: 8,   activate: function (ctx) {    // Schildi: 3 s unverwundbar
    var p = ctx.player; if (p.dead) return false; p.invuln = Math.max(p.invuln, 3); return true; } },
  magnet:      { id: 'magnet',      type: 'support',  cooldown: 6,   activate: function () { VG.Abilities.magnetT = 5; return true; } },   // Magna: zieht Münzen/Herzen/Edelsteine an (game.js collectItems)
  blink:       { id: 'blink',       type: 'movement', cooldown: 1.5, activate: function (ctx) {    // Blinki: bis zu 5 Felder nach vorn, auch durch Wände (landet nur auf freiem Platz)
    var p = ctx.player, lv = ctx.level, T = VG.config.game.tile, best = null, d, nx, tx, ty, free;
    if (p.dead || p.dashT > 0) return false;
    for (d = 16; d <= 5 * T; d += 8) {
      nx = p.x + p.facing * d; if (nx < 0 || nx + p.w > lv.pxW) break; free = true;
      for (tx = Math.floor(nx / T); tx <= Math.floor((nx + p.w - 1) / T) && free; tx++) for (ty = Math.floor(p.y / T); ty <= Math.floor((p.y + p.h - 1) / T); ty++) if (VG.Collision.solidAt(lv, tx, ty)) { free = false; break; }
      if (free) best = nx;
    }
    if (best === null) return false; p.x = best; return true; } },
  haste:       { id: 'haste',       type: 'support',  cooldown: 8,   activate: function (ctx) {    // Wirbel: Tempo-Rausch (5 s)
    var p = ctx.player; if (p.dead || (p.power && p.power.id === 'fire')) return false; p.power = { id: 'tempo', t: 5, ammo: 0 }; return true; } }
};
