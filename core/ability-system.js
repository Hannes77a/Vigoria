// Fähigkeiten-Schnittstelle. Liest Team aus dem Save, Fähigkeiten aus data/abilities.js.
VG.Abilities = (function () {
  var cooldowns = [0, 0, 0], api;
  function creatureAt(i) { var id = VG.Save.data.team[i]; return id ? VG.data.creatures[id] : null; }
  function activate(i, ctx) {
    if (cooldowns[i] > 0) return false;
    var c = creatureAt(i); if (!c) return false;
    var a = VG.data.abilities[c.ability];
    if (!a || typeof a.activate !== 'function') return false;
    var ok = a.activate(ctx, c);
    if (ok !== false) cooldowns[i] = a.cooldown || 0;
    return ok !== false;
  }
  // true, wenn ein gehaltener Slot eine Fähigkeit mit dieser ID hat
  function isHeld(abilityId, held) {
    for (var i = 0; i < 3; i++) { var c = creatureAt(i); if (c && c.ability === abilityId && held['slot' + (i + 1)]) return true; }
    return false;
  }
  function update(dt) { if (api.magnetT > 0) api.magnetT -= dt; for (var i = 0; i < cooldowns.length; i++) if (cooldowns[i] > 0) cooldowns[i] -= dt; }
  function reset() { cooldowns[0] = cooldowns[1] = cooldowns[2] = 0; api.magnetT = 0; }
  api = { activate: activate, isHeld: isHeld, update: update, reset: reset, cooldowns: cooldowns, creatureAt: creatureAt, magnetT: 0 };
  return api;
})();
