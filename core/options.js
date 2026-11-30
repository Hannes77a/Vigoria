// Optionen: Musik, Lautstärke, Steuerung (Größe, Position, Transparenz), Level-Pakete. Wirkt sofort, gespeichert im Spielstand.
MB.Options = (function () {
  var S = MB.Save, A = MB.Audio, back = null, el = null;
  var DEF = { music: true, musicVol: 10, sfxVol: 15, dpadSize: 50, dpadX: 0, dpadY: 0, btnSize: 20, alpha: 10, dpadUp: true };
  var FIELDS = [['opt-musicvol', 'musicVol'], ['opt-sfxvol', 'sfxVol'], ['opt-dpad-size', 'dpadSize'], ['opt-dpad-x', 'dpadX'], ['opt-dpad-y', 'dpadY'], ['opt-btn-size', 'btnSize'], ['opt-alpha', 'alpha']];
  function $(id) { return document.getElementById(id); }
  function st() { var s = S.data.settings; Object.keys(DEF).forEach(function (k) { if (s[k] === undefined) s[k] = DEF[k]; }); return s; }

  // Einstellungen anwenden (CSS-Variablen für die Steuerung, Audio)
  function apply() {
    var s = st(), r = document.documentElement.style;
    r.setProperty('--dpad', s.dpadSize + 'vh'); r.setProperty('--dpad-x', s.dpadX + 'vw'); r.setProperty('--dpad-y', s.dpadY + 'vh');
    r.setProperty('--btn', s.btnSize + 'vh'); r.setProperty('--alpha', (s.alpha / 100).toFixed(2));
    A.setMuted(!s.music); A.setVolumes(s.musicVol, s.sfxVol); if (MB.UI.updateMute) MB.UI.updateMute();
  }
  function fill() {
    var s = st(); $('opt-music').checked = !!s.music; $('opt-dpadup').checked = !!s.dpadUp;
    FIELDS.forEach(function (f) { $(f[0]).value = s[f[1]]; var o = $(f[0] + '-v'); if (o) o.textContent = s[f[1]]; });
  }
  function renderPacks() {
    var box = $('opt-packs'); box.innerHTML = '';
    MB.Packs.names().forEach(function (n) {
      var row = document.createElement('div'); row.className = 'packrow'; row.textContent = n + ' ';
      var b = document.createElement('button'); b.className = 'menu-btn small'; b.textContent = 'Entfernen';
      b.addEventListener('click', function () { MB.Packs.remove(n); renderPacks(); MB.UI.banner('Beim nächsten Start entfernt'); });
      row.appendChild(b); box.appendChild(row);
    });
  }
  function init() {
    el = $('options');
    FIELDS.forEach(function (f) {
      $(f[0]).addEventListener('input', function (e) { var v = Number(e.target.value); st()[f[1]] = v; var o = $(f[0] + '-v'); if (o) o.textContent = v; apply(); });
      $(f[0]).addEventListener('change', function () { S.save(); });
    });
    $('opt-music').addEventListener('change', function (e) { st().music = e.target.checked; apply(); S.save(); if (e.target.checked) A.unlock(); });
    $('opt-dpadup').addEventListener('change', function (e) { st().dpadUp = e.target.checked; S.save(); });
    $('opt-reset').addEventListener('click', function () {
      var s = st(); ['dpadSize', 'dpadX', 'dpadY', 'btnSize', 'alpha', 'dpadUp'].forEach(function (k) { s[k] = DEF[k]; }); apply(); fill(); S.save();
    });
    $('opt-pack').addEventListener('click', function () {
      MB.UI.pickFile(function (txt, name) { MB.UI.banner(MB.Packs.add(name || 'paket', txt) ? 'Paket geladen' : 'Paket ungültig'); renderPacks(); });
    });
    $('opt-done').addEventListener('click', close);
  }
  function open(cb) {
    back = cb; fill(); renderPacks(); MB.UI.hideScreen();
    document.body.classList.add('opts'); el.classList.add('show');
  }
  function close() {
    document.body.classList.remove('opts'); el.classList.remove('show'); S.save();
    var f = back; back = null; if (f) f();
  }
  return { init: init, open: open, close: close, apply: apply };
})();
