// Eingabe: Multi-Touch-Buttons (data-act), Tastatur, Maus (zum Testen). Liefert held/pressed pro Aktion.
MB.Controls = (function () {
  var ACTS = ['left', 'right', 'jump', 'slot1', 'slot2', 'slot3', 'pause'];
  var keys = MB.config.controls.keys;
  var keyDown = {}, touches = {}, mouseAct = null;
  var state = {}, latched = {}, held = {}, pressed = {};
  var btns = [];
  ACTS.forEach(function (a) { state[a] = false; latched[a] = false; held[a] = false; pressed[a] = false; });

  function keyAct(code) { for (var a in keys) if (keys[a].indexOf(code) >= 0) return a; return null; }
  function actAt(x, y) {
    var el = document.elementFromPoint(x, y), b = el && el.closest ? el.closest('[data-act]') : null;
    return b ? b.getAttribute('data-act') : null;
  }
  function recompute(silent) {
    var on = {}, id;
    ACTS.forEach(function (a) { on[a] = !!keyDown[a]; });
    for (id in touches) if (touches[id]) on[touches[id]] = true;
    if (mouseAct) on[mouseAct] = true;
    ACTS.forEach(function (a) { if (on[a] && !state[a] && !silent) latched[a] = true; state[a] = on[a]; });
    btns.forEach(function (b) { b.classList.toggle('down', !!state[b.getAttribute('data-act')]); });
  }
  function onTouch(e) {
    var i, t, over = e.target && e.target.closest ? e.target.closest('#controls, #game') : null;
    for (i = 0; i < e.changedTouches.length; i++) {
      t = e.changedTouches[i];
      if (e.type === 'touchend' || e.type === 'touchcancel') delete touches[t.identifier];
      else touches[t.identifier] = actAt(t.clientX, t.clientY);
    }
    if (over && e.cancelable) e.preventDefault();    // kein Scrollen/Zoomen/Emulated-Mouse im Spielbereich
    recompute();
  }
  function init() {
    btns = [].slice.call(document.querySelectorAll('[data-act]'));
    window.addEventListener('keydown', function (e) {
      var a = keyAct(e.code); if (!a) return; e.preventDefault(); if (!e.repeat) { keyDown[a] = true; recompute(); }
    });
    window.addEventListener('keyup', function (e) { var a = keyAct(e.code); if (!a) return; e.preventDefault(); keyDown[a] = false; recompute(); });
    ['touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach(function (n) { document.addEventListener(n, onTouch, { passive: false }); });
    document.addEventListener('mousedown', function (e) { mouseAct = actAt(e.clientX, e.clientY); recompute(); });
    document.addEventListener('mousemove', function (e) { if (e.buttons) { mouseAct = actAt(e.clientX, e.clientY); recompute(); } });
    document.addEventListener('mouseup', function () { mouseAct = null; recompute(); });
    window.addEventListener('blur', reset);
    document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }
  function reset() { keyDown = {}; touches = {}; mouseAct = null; ACTS.forEach(function (a) { latched[a] = false; }); recompute(true); }
  // Pro Spielschritt aufrufen: aktualisiert held/pressed
  function poll() {
    ACTS.forEach(function (a) { held[a] = state[a]; pressed[a] = latched[a]; latched[a] = false; });
    return { held: held, pressed: pressed };
  }
  return { init: init, poll: poll, reset: reset };
})();
