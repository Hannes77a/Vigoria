// Fähigkeiten. activate(ctx, creature) beim Antippen des Slots; hold:true = wirkt, solange der Slot gehalten wird (Logik im Spielerkern).
// ctx = { player, level, stats }. activate gibt false zurück, wenn nichts passiert (dann kein Cooldown).
VG.data.abilities = {
  double_jump: { id: 'double_jump', type: 'movement', cooldown: 0,   activate: function (ctx) { return VG.Player.tryDoubleJump(ctx.player); } },
  glide:       { id: 'glide',       type: 'movement', cooldown: 0,   hold: true },
  dash:        { id: 'dash',        type: 'movement', cooldown: 0.8, activate: function (ctx) { return VG.Player.startDash(ctx.player); } }
};
