// Eingabe: Steuerkreuz (Wischen/Multi-Touch), Tasten-Buttons (data-act), Tastatur, Maus (zum Testen). Liefert held/pressed pro Aktion.
MB.Controls = (function () {
  var ACTS = ['left', 'right', 'jump', 'slot1', 'slot2', 'slot3', 'pause'];
  var keys = MB.config.controls.keys;
  var keyDown = {}, touches = {}, mouseActs = [];
  var state = {}, latched = {}, held = {}, pressed = {};
  var btns = [], dpad = null;
  ACTS.forEach(function (a) { state[a] = false; latched[a] = false; held[a] = false; pressed[a] = false; });

  function keyAct(code) { for (var a in keys) if (keys[a].indexOf(code) >= 0) return a; return null; }
  function dpadUpJumps() { var s = MB.Save && MB.Save.data && MB.Save.data.settings; return !s || s.dpadUp !== false; }
  // Welche Aktionen löst ein Berührungspunkt aus? (Steuerkreuz: nach Lage zur Mitte, Buttons: data-act)
  function actsAt(x, y) {
    var el = document.elementFromPoint(x, y); if (!el || !el.closest) return [];
    var dp = el.closest('#dpad');
    if (dp) {
      var r = dp.getBoundingClientRect(), dx = (x - (r.left + r.width / 2)) / (r.width / 2), dy = (y - (r.top + r.height / 2)) / (r.height / 2), out = [];
      if (dx < -0.2) out.push('left'); else if (dx > 0.2) out.push('right');
      if (dy < -0.4 && dpadUpJumps()) out.push('jump');
      return out;
    }
    var b = el.closest('[data-act]'); return b ? [b.getAttribute('data-act')] : [];
  }
  function recompute(silent) {
    var on = {}, id;
    ACTS.forEach(function (a) { on[a] = !!keyDown[a]; });
    for (id in touches) touches[id].forEach(function (a) { on[a] = true; });
    mouseActs.forEach(function (a) { on[a] = true; });
    ACTS.forEach(function (a) { if (on[a] && !state[a] && !silent) latched[a] = true; state[a] = on[a]; });
    btns.forEach(function (b) { b.classList.toggle('down', !!state[b.getAttribute('data-act')]); });
    if (dpad) { dpad.classList.toggle('dl', state.left); dpad.classList.toggle('dr', state.right); dpad.classList.toggle('du', state.jump); }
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
    window.addEventListener('keydown', function (e) {
      var a = keyAct(e.code); if (!a) return; e.preventDefault(); if (!e.repeat) { keyDown[a] = true; recompute(); }
    });
    window.addEventListener('keyup', function (e) { var a = keyAct(e.code); if (!a) return; e.preventDefault(); keyDown[a] = false; recompute(); });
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
