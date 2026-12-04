// DOM-Oberfläche: HUD, Begleiter-Slots, Menüs, Banner, Stumm-Knopf, Vollbild, Export/Import-Hilfen.
VG.UI = (function () {
  var els = {}, lastHud = '', bannerT = null, slotAnimId = null, slotAnimT = 0;
  function $(id) { return document.getElementById(id); }

  function init(o) {
    els = { power: $('hud-power'), hearts: $('hud-hearts'), coins: $('hud-coins'), gems: $('hud-gems'), level: $('hud-level'),
      screen: $('screen'), title: $('screen-title'), text: $('screen-text'), buttons: $('screen-buttons'),
      slotsBox: $('slots'), slots: [].slice.call(document.querySelectorAll('.slot')),
      owBar: $('ow-bar'), owOpts: $('ow-opts'), owName: $('ow-name'), owGo: $('ow-go'), banner: $('banner'), mute: $('btn-mute') };
    $('btn-pause').addEventListener('click', function () { o.onPause(); });
    els.owGo.addEventListener('click', function () { o.onGo(); });
    $('ow-menu').addEventListener('click', function () { o.onMenu(); });
    els.owOpts.addEventListener('click', function () { o.onOptions(); });
    els.mute.addEventListener('click', function () { o.onMute(); });
  }
  function setHud(h) {
    var key = [h.hp, h.maxHp, h.coins, h.coinsTotal, h.gems, h.gemsTotal, h.name, h.power, h.fire].join('|');
    if (key === lastHud) return; lastHud = key;
    els.hearts.textContent = '♥'.repeat(Math.max(0, h.hp)) + '♡'.repeat(Math.max(0, h.maxHp - h.hp));
    els.coins.textContent = '● ' + h.coins + (h.coinsTotal ? '/' + h.coinsTotal : '');
    els.gems.textContent = h.gemsTotal ? '◆ ' + h.gems + '/' + h.gemsTotal : '';
    els.level.textContent = h.name;
    els.power.textContent = h.power || '';
    document.body.classList.toggle('fire', !!h.fire);   // Kraft-Taste nur mit Feuer-Munition
  }
  function setInGame(on) { document.body.classList.toggle('in-game', on); }
  function setMap(on) { document.body.classList.toggle('in-map', on); if (on) setInGame(false); }
  function setMapBar(o) {
    els.owBar.classList.toggle('walking', !o.visible); els.owName.textContent = o.name; els.owGo.textContent = o.enabled ? o.label : 'Bald verfügbar'; els.owGo.disabled = !o.enabled;
  }
  function showScreen(o) {
    els.title.textContent = o.title || ''; els.text.textContent = o.text || '';
    els.buttons.innerHTML = '';
    (o.buttons || []).forEach(function (b) {
      var el = document.createElement('button'); el.className = 'menu-btn' + (b.primary ? ' primary' : '') + (b.small ? ' small' : '');
      el.textContent = b.label; el.addEventListener('click', b.onClick); els.buttons.appendChild(el);
    });
    els.screen.classList.toggle('pt', !!o.scroll); els.screen.classList.add('show'); setInGame(false); setMap(false); VG.Controls.reset();
  }
  function hideScreen() { els.screen.classList.remove('show'); }
  function startSlotAnim() {
    if (slotAnimId) return;
    function tick() {
      slotAnimT += 0.016;
      els.slots.forEach(function (el) {
        var cv = el.querySelector('canvas'), id = el.dataset.creatureId;
        if (cv && id && VG.Renderer && VG.Renderer.drawCreatureForSlot) VG.Renderer.drawCreatureForSlot(id, cv, slotAnimT);
      });
      slotAnimId = requestAnimationFrame(tick);
    }
    slotAnimId = requestAnimationFrame(tick);
  }

  // Begleiter-Slots: erst sichtbar, wenn ein Begleiter im Team ist (oder showLockedSlots)
  function updateSlots() {
    var team = VG.Save.data.team, any = team.some(Boolean);
    els.slotsBox.hidden = !any && !VG.config.progression.showLockedSlots;
    els.slots.forEach(function (el, i) {
      var c = team[i] ? VG.data.creatures[team[i]] : null;
      el.classList.toggle('locked', !c);
      el.dataset.creatureId = c ? c.id : '';
      el.style.background = c ? c.color : ''; el.style.color = c ? '#222' : '';
      var cv = el.querySelector('canvas');
      if (c) {
        if (!cv) {
          cv = document.createElement('canvas'); cv.width = 64; cv.height = 64;
          cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border-radius:inherit;pointer-events:none;';
          el.textContent = ''; el.appendChild(cv);
        }
        if (VG.Renderer && VG.Renderer.drawCreatureForSlot) VG.Renderer.drawCreatureForSlot(c.id, cv, slotAnimT);
      } else {
        if (cv) cv.remove();
        el.textContent = '';
      }
    });
    if (any) startSlotAnim();
  }
  function banner(text) {
    els.banner.textContent = text; els.banner.classList.add('show');
    clearTimeout(bannerT); bannerT = setTimeout(function () { els.banner.classList.remove('show'); }, 2800);
  }
  function updateMute() { els.mute.textContent = VG.Audio.isMuted() ? '🔇' : '🔊'; }
  function isPortrait() { return window.matchMedia('(orientation: portrait) and (pointer: coarse)').matches; }
  function goFullscreen() {
    if (!window.matchMedia('(pointer: coarse)').matches) return;
    var lockLandscape = function () {
      return screen.orientation && screen.orientation.lock ? screen.orientation.lock('landscape').catch(function () {}) : Promise.resolve();
    };
    try {
      var el = document.documentElement;
      var p = el.requestFullscreen ? el.requestFullscreen() : (el.webkitRequestFullscreen ? el.webkitRequestFullscreen() : Promise.resolve());
      Promise.resolve(p).then(lockLandscape).catch(function () {});
    } catch (e) {}
    if (screen.orientation && !screen.orientation._vigoriaBound) {
      screen.orientation._vigoriaBound = true;
      screen.orientation.addEventListener('change', function () {
        if (document.fullscreenElement && screen.orientation.type.indexOf('portrait') >= 0) lockLandscape();
      });
    }
  }
  function downloadText(name, text) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function pickFile(cb) {
    var i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json';
    i.onchange = function () { var f = i.files[0]; if (!f) return; var r = new FileReader(); r.onload = function () { cb(String(r.result), f.name); }; r.readAsText(f); };
    i.click();
  }
  return { init: init, setHud: setHud, setInGame: setInGame, setMap: setMap, setMapBar: setMapBar, showScreen: showScreen, hideScreen: hideScreen,
    updateSlots: updateSlots, banner: banner, updateMute: updateMute, isPortrait: isPortrait, goFullscreen: goFullscreen, downloadText: downloadText, pickFile: pickFile };
})();
