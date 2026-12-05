// Hauptschleife und Spielablauf (Menü, Karte, Level starten, Tod/Respawn, Begleiter, Level-Abschluss).
VG.Game = (function () {
  var C = VG.config.game, T = C.tile, S = VG.Save, R = VG.Renderer, Col = VG.Collision, A = VG.Audio;
  var pt = false, ptFrom = null, level = null, player = null, state = 'boot', time = 0, acc = 0, lastTs = 0, stats = null, deathTimer = 0, ctrlHeld = {};

  function init() {
    R.init(document.getElementById('game'));
    VG.Controls.init();
    VG.UI.init({ onPause: pause, onGo: function () { VG.Overworld.enter(); }, onMenu: showTitle, onMute: toggleMute, onOptions: function () { VG.Options.open(state === 'overworld' ? null : showTitle); } });
    VG.Options.init();
    VG.Overworld.init({ onEnter: startLevel });
    var wakeLock = null;
    function reqWL() { if ('wakeLock' in navigator) navigator.wakeLock.request('screen').then(function (w) { wakeLock = w; }).catch(function () {}); }
    document.addEventListener('visibilitychange', function () { if (document.hidden && state === 'playing') pause(); if (!document.hidden) reqWL(); });
    window.addEventListener('pagehide', function () { S.save(); });
    reqWL();
    ['click', 'touchend', 'pointerup', 'keydown'].forEach(function (ev) { document.addEventListener(ev, function () { A.unlock(); if (!document.fullscreenElement) VG.UI.goFullscreen(); }, { passive: true }); });
    S.load().then(function () { VG.Options.apply(); return VG.LevelManager.loadAll(); }).then(showTitle).then(function () { if (VG.Playtest) VG.Playtest.autostart(); });
    requestAnimationFrame(loop);
  }
  function toggleMute() { S.data.settings.music = A.isMuted(); VG.Options.apply(); S.save(); A.unlock(); }
  // Beenden: speichern, Vollbild verlassen, Fenster schließen (klappt nicht überall, dann Hinweis-Bildschirm)
  function exitGame() {
    S.save(); A.stop(); state = 'exited';
    try { if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen(); } catch (e) {}
    try { if (window.appStorage && window.appStorage.beenden) window.appStorage.beenden(); } catch (e) {}
    VG.UI.showScreen({ title: 'Bis bald!', text: 'Spielstand gespeichert. Du kannst die App jetzt schließen.', buttons: [{ label: 'Zurück zum Menü', primary: true, onClick: showTitle }] });
    setTimeout(function () { try { window.close(); } catch (e) {} }, 300);
  }

  // ---------- Ablauf ----------
  function currentLevelId() {
    var id = S.data.world.currentLevel;
    return VG.levels[id] ? id : (VG.levels[VG.data.worldMap.start] ? VG.data.worldMap.start : Object.keys(VG.levels)[0]);
  }
  function levelMusic(lv) { return lv.music || (VG.data.biomes[lv.biome] || {}).music || 'meadow'; }
  function endPt() { if (pt) { pt = false; ptFrom = null; S.endPlaytest(); } }
  function playtest(id, team, from) { S.beginPlaytest(team); pt = true; ptFrom = from; startLevel(id); }
  function showTitle() {
    endPt();
    var id = currentLevelId();
    if (!id) { VG.UI.showScreen({ title: 'VIGORIA', text: 'Keine Level gefunden. Bitte levels/level-list.js prüfen.' }); return; }
    state = 'menu'; VG.Overworld.close(); A.play('map');
    S.data.world.currentLevel = id;
    level = VG.LevelManager.build(id); resetRun(); time = 0;
    var b = [{ label: 'Spielen', primary: true, onClick: openMap }, ].concat(VG.Playtest ? [{ label: 'Playtest', onClick: VG.Playtest.menu }] : []).concat([{ label: 'Optionen', onClick: function () { VG.Options.open(showTitle); } }].concat(S.data.creatures.length > 3 ? [{ label: 'Team', onClick: function () { teamMenu(showTitle); } }] : []));
    if (S.hasProgress()) b.push({ label: 'Neues Spiel', onClick: function () { var r = S.reset(); if (r && r.then) r.then(showTitle); else showTitle(); } });
    b.push({ label: 'Daten sichern', small: true, onClick: function () { VG.UI.downloadText('vigoria-spielstand.json', S.exportJSON()); } });
    b.push({ label: 'Daten laden', small: true, onClick: function () { VG.UI.pickFile(function (txt) { VG.UI.banner(S.importJSON(txt) ? 'Spielstand geladen' : 'Datei ungültig'); showTitle(); }); } });
    b.push({ label: 'Beenden', small: true, onClick: exitGame });
    VG.UI.showScreen({ title: 'VIGORIA', text: 'Tippen zum Starten', buttons: b });
    VG.UI.updateSlots(); VG.UI.updateMute();
  }
  function openMap() {
    VG.UI.goFullscreen(); state = 'overworld'; VG.Controls.reset(); A.play('map');
    VG.UI.hideScreen(); VG.Overworld.open(); VG.UI.updateSlots();
  }
  function startLevel(id) {
    VG.UI.goFullscreen(); VG.Overworld.close(); VG.Controls.reset(); VG.Abilities.reset();
    level = VG.LevelManager.build(id); if (!pt) { S.data.world.currentLevel = id; S.data.world.currentNode = id; S.save(); }
    resetRun(); state = 'playing'; acc = 0; A.play(levelMusic(level));
    VG.UI.hideScreen(); VG.UI.setInGame(true); VG.UI.updateSlots(); VG.UI.updateMute();
  }
  function resetRun() {
    if (pt && ptFrom) level.spawn = ptFrom;
    player = VG.Player.create(level.spawn.tx, level.spawn.ty);
    var ghosts = 0; level.items.forEach(function (i) { if (i.ghost) ghosts += (i.def.collect || {}).gems || 0; });
    stats = { coins: 0, gems: ghosts, gemKeys: [], time: 0, deaths: 0 };
    VG.Powers.reset(level);
    VG.Camera.snap(player, level, R.getView());
  }
  function restart() { var d = stats ? stats.deaths : 0; level = VG.LevelManager.build(level.id); resetRun(); stats.deaths = d; }
  function respawn() {
    var cp = level.checkpoint;
    if (cp) VG.Player.place(player, cp.tx, cp.ty); else VG.Player.place(player, level.spawn.tx, level.spawn.ty);
    player.invuln = 1.2; VG.Extra.onRespawn(level); VG.Camera.snap(player, level, R.getView());
  }
  function die() { player.dead = true; player.vy = -480; player.vx = 0; deathTimer = 1.0; stats.deaths++; }
  function fall() { player.hp--; stats.deaths++; A.sfx('hurt'); if (player.hp <= 0) { var d = stats.deaths; restart(); stats.deaths = d; } else respawn(); }

  function pause() {
    if (state !== 'playing') return;
    state = 'paused'; pauseMenu();
  }
  // Team: 3 Plätze, jeder Tipp schaltet zum nächsten gefundenen Begleiter (oder leer)
  function teamMenu(back) {
    var own = S.data.creatures, b = [];
    [0, 1, 2].forEach(function (i) {
      var c = S.data.team[i] ? VG.data.creatures[S.data.team[i]] : null;
      b.push({ label: 'Platz ' + (i + 1) + ': ' + (c ? c.name : '– leer –'), onClick: function () {
        var free = own.filter(function (id) { return id === S.data.team[i] || S.data.team.indexOf(id) < 0; }), k = free.indexOf(S.data.team[i]);
        S.data.team[i] = k + 1 < free.length ? free[k + 1] : (k + 1 === free.length ? null : free[0]);
        S.save(); VG.UI.updateSlots(); teamMenu(back); } });
    });
    b.push({ label: 'Zurück', small: true, onClick: back });
    VG.UI.showScreen({ title: 'Team', text: 'Gefunden: ' + own.length + ' Begleiter. Antippen = nächster Begleiter für den Platz.', buttons: b });
  }
  function pauseMenu() {
    VG.UI.showScreen({ title: 'Pause', buttons: [
      { label: 'Weiter', primary: true, onClick: function () { state = 'playing'; acc = 0; VG.UI.hideScreen(); VG.UI.setInGame(true); } },
      { label: 'Optionen', onClick: function () { VG.Options.open(pauseMenu); } },
      pt ? null : { label: 'Team', onClick: function () { teamMenu(pauseMenu); } },
      { label: 'Neustart', onClick: function () { startLevel(level.id); } },
      pt ? { label: 'Playtest-Liste', onClick: VG.Playtest.menu } : { label: 'Zur Karte', onClick: openMap },
      { label: 'Menü', onClick: showTitle },
      { label: 'Beenden', small: true, onClick: exitGame }
    ].filter(Boolean) });
  }
  function fmt(sec) { var m = Math.floor(sec / 60), s = Math.floor(sec % 60); return m + ':' + (s < 10 ? '0' : '') + s; }
  function complete() {
    state = 'complete'; A.jingle('clear');
    if (pt) { VG.UI.showScreen({ title: 'Geschafft!', text: 'Münzen ' + stats.coins + '/' + level.totals.coins + '   Zeit ' + fmt(stats.time) + '   (Playtest – Spielstand unverändert)', buttons: [{ label: 'Nochmal', primary: true, onClick: function () { startLevel(level.id); } }, { label: 'Playtest-Liste', onClick: VG.Playtest.menu }, { label: 'Menü', onClick: showTitle }] }); return; }
    var id = level.id, rec = S.levelRec(id), prevCoins = rec.coins || 0;
    rec.completed = true; rec.bestTime = rec.bestTime === null ? stats.time : Math.min(rec.bestTime, stats.time);
    rec.coins = Math.max(prevCoins, stats.coins);
    stats.gemKeys.forEach(function (k) { if (rec.gems.indexOf(k) < 0) rec.gems.push(k); });
    S.data.materials.coins += Math.max(0, stats.coins - prevCoins);
    var WM = VG.data.worldMap, me = WM.nodes[id];
    if (me && S.data.unlockedBiomes.indexOf(me.biome) < 0) S.data.unlockedBiomes.push(me.biome);
    WM.edges.forEach(function (e) {   // Nachbarn werden entdeckt
      var nb = e.a === id ? e.b : (e.b === id ? e.a : null);
      if (nb && S.data.unlockedLevels.indexOf(nb) < 0 && !(WM.nodes[nb] || {}).secret) S.data.unlockedLevels.push(nb);
    });
    Object.keys(WM.nodes).forEach(function (nid) {   // Geheimknoten erscheinen, wenn ihre Bedingung erfüllt ist
      var n = WM.nodes[nid]; if (!n.secret || !n.reveal || n.reveal.level !== id) return;
      var ok = n.reveal.moon ? rec.gems.some(function (k) { return k.indexOf('moon@') === 0; }) : (!n.reveal.allGems || (level.totals.gems > 0 && stats.gems >= level.totals.gems));
      if (ok && S.data.world.revealed.indexOf(nid) < 0) S.data.world.revealed.push(nid);
    });
    S.save();
    VG.UI.showScreen({ title: 'Geschafft!',
      text: 'Münzen ' + stats.coins + '/' + level.totals.coins + (level.totals.gems ? '   Edelsteine ' + stats.gems + '/' + level.totals.gems : '') + '   Zeit ' + fmt(stats.time),
      buttons: [{ label: 'Zur Karte', primary: true, onClick: openMap }, { label: 'Nochmal', onClick: function () { startLevel(id); } }, { label: 'Menü', onClick: showTitle }] });
  }

  // ---------- Begleiter ----------
  function unlockCreature(id) {
    var c = VG.data.creatures[id]; if (!c) return;
    if (S.data.creatures.indexOf(id) < 0) S.data.creatures.push(id);
    if (S.data.abilities.indexOf(c.ability) < 0) S.data.abilities.push(c.ability);
    if (S.data.team.indexOf(id) < 0) { var i = S.data.team.indexOf(null); if (i >= 0) S.data.team[i] = id; }
    S.save(); VG.UI.updateSlots(); A.jingle('companion'); VG.UI.banner('Neuer Begleiter: ' + c.name + '!');
  }
  function persistNow(it) { var rec = S.levelRec(level.id); if (rec.gems.indexOf(it.key) < 0) rec.gems.push(it.key); S.save(); }

  // ---------- Spielschritt ----------
  function collectItems() {
    var cx = player.x + player.w / 2, cy = player.y + player.h / 2;
    if (VG.Abilities.magnetT > 0) level.items.forEach(function (it) {   // Magna: Münzen, Herzen, Edelsteine fliegen zur Figur
      var k = it.def.collect || {}, dx = cx - it.x, dy = cy - it.y, d = Math.hypot(dx, dy);
      if (it.taken || it.ghost || it.locked || !(k.coins || k.gems || k.heal) || d > 220 || d < 1) return;
      it.x += dx / d * Math.min(d, 7); it.y += dy / d * Math.min(d, 7);
    });
    level.items.forEach(function (it) {
      if (it.taken || it.ghost || it.locked) return;
      if (Math.abs(it.x - cx) >= it.r + player.w / 2 || Math.abs(it.y - cy) >= it.r + player.h / 2) return;
      var c = it.def.collect || {};
      if (c.heal && !c.coins && !c.gems && !c.maxhp && !c.creature && player.hp >= player.maxHp) return;
      if (c.coins) { stats.coins += c.coins; A.sfx('coin'); }
      if (c.gems) { stats.gems += c.gems; stats.gemKeys.push(it.key); A.sfx('gem'); }
      if (c.heal) { player.hp = Math.min(player.maxHp, player.hp + c.heal); A.sfx('heal'); }
      if (c.maxhp) { S.data.upgrades.maxHp += c.maxhp; player.maxHp += c.maxhp; player.hp = player.maxHp; persistNow(it); A.sfx('gem'); VG.UI.banner('Mehr Leben!'); }
      if (c.creature) { persistNow(it); unlockCreature(c.creature); }
      if (c.moons) { persistNow(it); A.sfx('moon'); VG.UI.banner('Mondstein!'); }
      if (c.key) { A.sfx('key'); VG.Mechanics.openGates(level, c.key); }
      if (c.rune) VG.Extra.onRune(level);
      it.taken = true;
    });
  }
  function updateEnemies(dt) {
    level.enemies.forEach(function (e) {
      if (!e.alive) { if (e.deadT > 0) e.deadT -= dt; return; }
      VG.Enemies.update(e, dt, level);
      if (e.y > level.pxH + 100) { e.alive = false; e.deadT = 0; return; }
      if (!Col.overlap(player, e) || player.dead) return;
      var stomp = e.def.stompable && player.vy > 0 && (player.y + player.h) - e.y < 16 + player.vy * dt;
      if (stomp) {
        e.alive = false; e.deadT = 0.25; A.sfx('stomp'); VG.Powers.onKill(level, e);
        player.vy = ctrlHeld.jump ? C.physics.stompBounceHigh : C.physics.stompBounce; player.onGround = false; player.airJumps = 1;
      } else if (player.dashT > 0) { e.alive = false; e.deadT = 0.25; A.sfx('stomp'); VG.Powers.onKill(level, e); }
      else if (VG.Player.hurt(player, e.x + e.w / 2) && player.hp <= 0) die();
    });
  }
  function step(dt) {
    var ctrl = VG.Controls.poll(); ctrlHeld = ctrl.held;
    if (ctrl.pressed.pause) { pause(); return; }
    time += dt;
    VG.LevelManager.updateMovers(level, dt);
    var view = R.getView();
    if (player.dead) {
      VG.Player.update(player, dt, {}, level); deathTimer -= dt;
      VG.Camera.update(dt, player, level, view);
      if (deathTimer <= 0) restart();
      return;
    }
    stats.time += dt;
    var input = { left: ctrl.held.left, right: ctrl.held.right, up: ctrl.held.up, down: ctrl.held.down, jump: ctrl.held.jump, jumpPressed: ctrl.pressed.jump,
      jumpOff: ctrl.pressed.jumpb || (ctrl.pressed.jump && !ctrl.held.up), glide: VG.Abilities.isHeld('glide', ctrl.held) };
    var ctx = { player: player, level: level, stats: stats };
    for (var i = 0; i < 3; i++) if (ctrl.pressed['slot' + (i + 1)] && VG.Abilities.activate(i, ctx)) A.sfx((VG.Abilities.creatureAt(i) || {}).ability === 'dash' ? 'dash' : 'ability');
    VG.Player.update(player, dt, input, level);
    if (ctrl.pressed.down && VG.Mechanics.pipeWarp(level, player)) VG.Camera.snap(player, level, view);
    VG.Mechanics.update(level, player, dt);
    VG.Extra.update(level, player, dt);
    var hz = VG.Extra.hazardHit(level, player);
    if (hz && VG.Player.hurt(player, hz.x) && player.hp <= 0) { die(); return; }
    var vent = VG.Mechanics.ventHit(level, player);
    if (vent && VG.Player.hurt(player, vent.tx * T + T / 2 + (player.x + player.w / 2 < vent.tx * T + T / 2 ? 40 : -40)) && player.hp <= 0) { die(); return; }
    if (VG.LevelManager.revealHidden(level, player)) A.sfx('secret');
    VG.Abilities.update(dt);
    updateEnemies(dt);
    VG.Powers.update(dt, player, level, ctrl.pressed);
    collectItems();
    for (var s = 0; s < level.spikes.length; s++) {
      if (Col.overlap(player, level.spikes[s]) && VG.Player.hurt(player, player.x + player.w / 2 + (player.facing > 0 ? 40 : -40))) { if (player.hp <= 0) die(); break; }
    }
    // Jede sichtbare Fahne ist ein echter Speicherpunkt: sie aktiviert sich, sobald der Spieler ihre Spalte passiert (egal ob auf Höhe, darüber oder darunter).
    level.checkpoints.forEach(function (c) {
      if (!c.active && Math.abs(player.x + player.w / 2 - (c.x + 16)) < 48) { c.active = true; level.checkpoint = c; A.sfx('check'); }
    });
    if (!player.dead && player.y > level.pxH + C.fallMargin) { fall(); return; }
    if (player.hp <= 0 && !player.dead) { die(); return; }
    if (level.goal && Col.overlap(player, level.goal.hit)) { complete(); return; }
    VG.Camera.update(dt, player, level, view);
    VG.UI.setHud({ hp: player.hp, maxHp: player.maxHp, coins: stats.coins, coinsTotal: level.totals.coins, gems: stats.gems, gemsTotal: level.totals.gems, name: level.name, power: VG.Powers.hudText(player), fire: VG.Powers.fireReady(player) });
  }

  function loop(ts) {
    requestAnimationFrame(loop);
    var dt = Math.min(0.1, (ts - lastTs) / 1000 || 0); lastTs = ts;
    if (state === 'playing') {
      acc += dt; var n = 0;
      while (acc >= C.fixedStep && n < 5) { step(C.fixedStep); acc -= C.fixedStep; n++; if (state !== 'playing') break; }
      if (n >= 5) acc = 0;
    } else if (state === 'menu') { time += dt; }
    if (state === 'overworld') { VG.Overworld.update(dt); VG.Overworld.draw(); return; }
    if (level) R.draw({ level: level, player: player, cam: VG.Camera, time: time });
  }
  return { init: init, playtest: playtest, showTitle: showTitle };
})();
