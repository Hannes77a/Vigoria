// Eingabe: Steuerkreuz (Wischen/Multi-Touch), Tasten-Buttons (data-act), Tastatur, Maus (zum Testen). Liefert held/pressed pro Aktion.
VG.Controls = (function () {
  var ACTS = ['left', 'right', 'up', 'down', 'jump', 'jumpb', 'slot1', 'slot2', 'slot3', 'power', 'pause'];   // jumpb = nur Sprungtaste/Leertaste (nicht Steuerkreuz hoch)
  var keys = VG.config.controls.keys;
  var keyDown = {}, touches = {}, mouseActs = [];
  var state = {}, latched = {}, held = {}, pressed = {};
  var btns = [], dpad = null;
  ACTS.forEach(function (a) { state[a] = false; latched[a] = false; held[a] = false; pressed[a] = false; });

  function dpadUpJumps() { var s = VG.Save && VG.Save.data && VG.Save.data.settings; return !s || s.dpadUp !== false; }
  // Welche Aktionen löst ein Berührungspunkt aus? (Steuerkreuz: nach Lage zur Mitte, Buttons: data-act)
  function actsAt(x, y) {
    var el = document.elementFromPoint(x, y); if (!el || !el.closest) return [];
    var dp = el.closest('#dpad');
    if (dp) {
      var r = dp.getBoundingClientRect(), dx = (x - (r.left + r.width / 2)) / (r.width / 2), dy = (y - (r.top + r.height / 2)) / (r.height / 2), out = [];
      // Sektoren statt "links/rechts, sobald x != 0": Wer genau unten (oder oben) drückt, bewegt sich nicht seitlich.
      // Diagonalen (z. B. oben-rechts = rennen + springen) bleiben möglich.
      var ax = Math.abs(dx), ay = Math.abs(dy);
      if (ax > 0.2 && ax > 0.45 * ay) out.push(dx < 0 ? 'left' : 'right');
      if (dy < -0.4 && ay > 0.45 * ax) { out.push('up'); if (dpadUpJumps()) out.push('jump'); }   // hoch: klettern/Röhre (und je nach Option springen)
      if (dy > 0.4 && ay > 0.45 * ax) out.push('down');
      return out;
    }
    var b = el.closest('[data-act]'); if (!b) return [];
    var act = b.getAttribute('data-act'); return act === 'jump' ? ['jump', 'jumpb'] : [act];
  }
  function recompute(silent) {
    var on = {}, id;
    ACTS.forEach(function (a) { on[a] = !!keyDown[a]; });
    for (id in touches) touches[id].forEach(function (a) { on[a] = true; });
    mouseActs.forEach(function (a) { on[a] = true; });
    ACTS.forEach(function (a) { if (on[a] && !state[a] && !silent) latched[a] = true; state[a] = on[a]; });
    btns.forEach(function (b) { b.classList.toggle('down', !!state[b.getAttribute('data-act')]); });
    if (dpad) { dpad.classList.toggle('dl', state.left); dpad.classList.toggle('dr', state.right); dpad.classList.toggle('du', state.up || (state.jump && !state.jumpb)); dpad.classList.toggle('dd', state.down); }
  }
  function onTouch(e) {
    var i, t, over = e.target && e.target.closest ? e.target.closest('#controls, #game') : null;
    for (i = 0; i < e.changedTouches.length; i++) {
      t = e.changedTouches[i];
      if (e.type === 'touchend' || e.type === 'touchcancel') delete touches[t.identifier];
      else touches[t.identifier] = actsAt(t.clientX, t.clientY);
    }
    if (over && e.cancelable) e.preventDefault();    // kein Scrollen/Zoomen/Emulated-Mouse im Spielbereich
    recompute();
  }
  function init() {
    btns = [].slice.call(document.querySelectorAll('[data-act]')); dpad = document.getElementById('dpad');
    function keyActs(code) {   // alle Aktionen einer Taste (z. B. Pfeil hoch = springen + hoch); jumpb = Sprung ohne Hoch-Taste
      var out = []; for (var a in keys) if (keys[a].indexOf(code) >= 0) out.push(a);
      if (out.indexOf('jump') >= 0 && out.indexOf('up') < 0) out.push('jumpb');
      return out;
    }
    window.addEventListener('keydown', function (e) {
      var as = keyActs(e.code); if (!as.length) return; e.preventDefault();
      if (!e.repeat) { as.forEach(function (a) { keyDown[a] = true; }); recompute(); }
    });
    window.addEventListener('keyup', function (e) {
      var as = keyActs(e.code); if (!as.length) return; e.preventDefault();
      as.forEach(function (a) { keyDown[a] = false; }); recompute();
    });
    ['touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach(function (n) { document.addEventListener(n, onTouch, { passive: false }); });
    document.addEventListener('mousedown', function (e) { mouseActs = actsAt(e.clientX, e.clientY); recompute(); });
    document.addEventListener('mousemove', function (e) { if (e.buttons) { mouseActs = actsAt(e.clientX, e.clientY); recompute(); } });
    document.addEventListener('mouseup', function () { mouseActs = []; recompute(); });
    window.addEventListener('blur', reset);
    document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }
  function reset() { keyDown = {}; touches = {}; mouseActs = []; ACTS.forEach(function (a) { latched[a] = false; }); recompute(true); }
  // Pro Spielschritt aufrufen: aktualisiert held/pressed
  function poll() {
    ACTS.forEach(function (a) { held[a] = state[a]; pressed[a] = latched[a]; latched[a] = false; });
    return { held: held, pressed: pressed };
  }
  return { init: init, poll: poll, reset: reset, actsAt: actsAt };
})();
