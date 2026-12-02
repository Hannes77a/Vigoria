// Zeichnen: nur einfache Formen (Platzhalter-Pixelart). Ganzzahlige Skalierung für scharfe Pixel.
MB.Renderer = (function () {
  var G = MB.config.graphics, T = MB.config.game.tile;
  var canvas, ctx, scale = 1, viewW = 640, viewH = G.viewHeight;
  var HEART = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];

  function init(c) { canvas = c; ctx = c.getContext('2d'); window.addEventListener('resize', resize); window.addEventListener('orientationchange', resize); resize(); }
  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, G.maxDpr);
    canvas.width = Math.round(window.innerWidth * dpr); canvas.height = Math.round(window.innerHeight * dpr);
    var s = canvas.height / G.viewHeight;
    scale = s >= 1 ? Math.floor(s) : s;
    viewW = canvas.width / scale; viewH = canvas.height / scale;
  }
  function getView() { return { w: viewW, h: viewH }; }
  function begin() { ctx.setTransform(scale, 0, 0, scale, 0, 0); return ctx; }
  function toView(cx, cy) { var k = canvas.width / window.innerWidth; return { x: cx * k / scale, y: cy * k / scale }; }
  function R(v) { return Math.round(v); }
  function rect(c, x, y, w, h) { ctx.fillStyle = c; ctx.fillRect(R(x), R(y), R(w), R(h)); }

  function hills(color, par, base, a1, a2, f, camX, camY) {
    ctx.fillStyle = color;
    for (var x = 0; x < viewW + 8; x += 8) {
      var wx = x + camX * par, h = base + a1 * Math.sin(wx * f) + a2 * Math.sin(wx * f * 2.3 + 1);
      var top = viewH - h - camY * 0.35; ctx.fillRect(x, R(top), 8, R(viewH - top + 1));
    }
  }
  function background(pal, camX, camY) {
    var g = ctx.createLinearGradient(0, 0, 0, viewH);
    g.addColorStop(0, pal.skyTop); g.addColorStop(1, pal.skyBottom);
    ctx.fillStyle = g; ctx.fillRect(0, 0, viewW + 1, viewH + 1);
    ctx.fillStyle = pal.cloud;
    var span = viewW + 240;
    for (var i = 0; i < 7; i++) {
      var cx = (((i * 197 - camX * G.parallax.clouds) % span) + span) % span - 120, cy = 24 + (i * 53) % 90;
      ctx.fillRect(R(cx), cy, 64, 14); ctx.fillRect(R(cx + 10), cy - 8, 38, 10); ctx.fillRect(R(cx + 40), cy + 6, 44, 10);
    }
    hills(pal.hillsFar, G.parallax.hillsFar, 120, 30, 14, 0.008, camX, camY);
    hills(pal.hillsNear, G.parallax.hillsNear, 70, 22, 10, 0.013, camX, camY);
  }
  function darkAreas(lv, pal, camX, camY) {   // Hintergrund von Höhlen/unterirdischen Gängen
    (lv.dark || []).forEach(function (r) {
      var px = r[0] * T - camX, py = r[1] * T - camY, w = r[2] * T, h = r[3] * T;
      if (px + w < 0 || px > viewW || py + h < 0 || py > viewH) return;
      rect(pal.dirtDark, px, py, w, h); rect('rgba(0,0,0,0.55)', px, py, w, h);
      for (var yy = 0; yy < h; yy += 16) rect('rgba(255,255,255,0.04)', px, py + yy, w, 1);
    });
  }
  function tiles(lv, pal, camX, camY) {
    var x0 = Math.max(0, Math.floor(camX / T)), x1 = Math.min(lv.width - 1, Math.floor((camX + viewW) / T));
    var y0 = Math.max(0, Math.floor(camY / T)), y1 = Math.min(lv.height - 1, Math.floor((camY + viewH) / T));
    darkAreas(lv, pal, camX, camY);
    for (var ty = y0; ty <= y1; ty++) for (var tx = x0; tx <= x1; tx++) {
      var v = lv.grid[ty * lv.width + tx]; if (!v) continue;
      var px = tx * T - camX, py = ty * T - camY, hsh = ((tx * 73856093) ^ (ty * 19349663)) >>> 0;
      if (v === 7) {   // Tarnerde: erst wenn gefunden als dunkler Raum sichtbar, sonst erst im Deckpass (nach dem Spieler) gezeichnet
        if (lv.hidden && lv.hidden.found[lv.hidden.region[ty * lv.width + tx]]) { rect('#34210f', px, py, T, T); rect('#2a1a0c', px, py, T, 3); }
        continue;
      }
      if (v === 4) {   // Feder
        rect(pal.plankDark, px + 3, py + 14, T - 6, 18); rect('#c9ccd6', px + 6, py + 14, 3, 18); rect('#c9ccd6', px + T - 9, py + 14, 3, 18);
        rect('#8b8f99', px + 8, py + 18, T - 16, 3); rect('#8b8f99', px + 8, py + 25, T - 16, 3);
        rect('#e8473c', px, py, T, 10); rect('#ff8a7d', px + 2, py + 2, T - 4, 3); rect('#9e2a22', px, py + 8, T, 2);
        continue;
      }
      if (v === 3) {
        rect('#8d8f99', px, py, T, T); rect('#b4b7c3', px, py, T, 3); rect('#6f717b', px, py + T - 3, T, 3);
        rect('#5d5f69', px + 6, py + 4, 2, 10); rect('#5d5f69', px + 8, py + 12, 8, 2); rect('#5d5f69', px + 16, py + 14, 2, 12); rect('#5d5f69', px + 20, py + 6, 6, 2);
        continue;
      }
      if (v === 1 || v === 6) {
        rect(pal.dirt, px, py, T, T);
        if (hsh % 5 === 0) rect(pal.dirtDark, px + (hsh % 3) * 8 + 4, py + 12 + (hsh % 2) * 8, 6, 4);
        if (v === 6) { rect(pal.dirtDark, px + 5, py + 6, 2, 8); rect(pal.dirtDark, px + 7, py + 13, 7, 2); rect(pal.dirtDark, px + 17, py + 15, 2, 9); }   // feine Risse
        var above = ty > 0 ? lv.grid[(ty - 1) * lv.width + tx] : 0;
        if (above !== 1 && above !== 6 && above !== 7) { rect(pal.grass, px, py, T, 8); rect(pal.grassLight, px, py, T, 3); rect(pal.dirtDark, px + (hsh % 4) * 7, py + 8, 4, 4); }
      } else {
        rect(pal.plank, px, py, T, 9); rect(pal.plankDark, px, py + 7, T, 2); rect(pal.plankDark, px + 2, py + 2, 2, 2); rect(pal.plankDark, px + T - 4, py + 2, 2, 2);
      }
    }
  }
  function spikes(lv, pal, camX, camY) {
    ctx.fillStyle = pal.spike;
    lv.spikes.forEach(function (s) {
      for (var i = 0; i < s.n; i++) {
        var px = (s.tx + i) * T - camX, py = (s.ty + 1) * T - camY;
        if (px < -T || px > viewW) continue;
        ctx.beginPath(); ctx.moveTo(R(px), py); ctx.lineTo(R(px + 8), py - 16); ctx.lineTo(R(px + 16), py); ctx.lineTo(R(px + 24), py - 16); ctx.lineTo(R(px + 32), py); ctx.closePath(); ctx.fill();
      }
    });
  }
  // Deckpass: noch nicht gefundene Tarnerde sieht wie normale Erde aus
  function hiddenCover(lv, pal, camX, camY) {
    if (!lv.hidden || !lv.hidden.n) return;
    var x0 = Math.max(0, Math.floor(camX / T)), x1 = Math.min(lv.width - 1, Math.floor((camX + viewW) / T));
    var y0 = Math.max(0, Math.floor(camY / T)), y1 = Math.min(lv.height - 1, Math.floor((camY + viewH) / T));
    for (var ty = y0; ty <= y1; ty++) for (var tx = x0; tx <= x1; tx++) {
      var i = ty * lv.width + tx; if (lv.grid[i] !== 7 || lv.hidden.found[lv.hidden.region[i]]) continue;
      var px = tx * T - camX, py = ty * T - camY, hsh = ((tx * 73856093) ^ (ty * 19349663)) >>> 0;
      rect(pal.dirt, px, py, T, T);
      if (hsh % 5 === 0) rect(pal.dirtDark, px + (hsh % 3) * 8 + 4, py + 12 + (hsh % 2) * 8, 6, 4);
      var above = ty > 0 ? lv.grid[(ty - 1) * lv.width + tx] : 0;
      if (above !== 1 && above !== 6 && above !== 7) { rect(pal.grass, px, py, T, 8); rect(pal.grassLight, px, py, T, 3); rect(pal.dirtDark, px + (hsh % 4) * 7, py + 8, 4, 4); }
    }
  }
  var itemDraw = {
    moon: function (it, x, y, t) {
      var g = ctx.createRadialGradient(x, y, 2, x, y, 22 + Math.sin(t * 3) * 2); g.addColorStop(0, 'rgba(223,233,255,.9)'); g.addColorStop(1, 'rgba(223,233,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 24, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#f4f7ff'; ctx.beginPath(); ctx.arc(x, y, 10, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#9fb4e8'; ctx.beginPath(); ctx.arc(x + 4, y - 2, 8, 0, 6.283); ctx.fill();
    },
    coin: function (it, x, y, t) { var w = Math.abs(Math.cos(t * 4 + it.phase)) * 8 + 2; ctx.fillStyle = it.def.color; ctx.beginPath(); ctx.ellipse(x, y, w, 9, 0, 0, 6.283); ctx.fill(); rect('#c9961a', x - 1, y - 5, 2, 10); },
    heart: function (it, x, y) { for (var r = 0; r < 6; r++) for (var c = 0; c < 7; c++) if (HEART[r][c] === 'X') rect(it.def.color, x - 10 + c * 3, y - 9 + r * 3, 3, 3); },
    gem: function (it, x, y) {
      ctx.fillStyle = it.def.color; ctx.beginPath(); ctx.moveTo(x, y - 12); ctx.lineTo(x + 10, y - 2); ctx.lineTo(x, y + 12); ctx.lineTo(x - 10, y - 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#d9f8ff'; ctx.beginPath(); ctx.moveTo(x, y - 12); ctx.lineTo(x + 3, y - 2); ctx.lineTo(x - 7, y - 2); ctx.closePath(); ctx.fill();
    }
  };
  function creatureArt(id, x, y, t) {
    var c = (MB.data.creatures[id] || {}).color || '#fff', b = Math.sin(t * 5) * 2;
    ctx.fillStyle = c;
    if (id === 'hoppel') { ctx.beginPath(); ctx.ellipse(x, y + 4 + b, 11, 9, 0, 0, 6.283); ctx.fill(); rect(c, x - 8, y - 16 + b, 4, 12); rect(c, x + 4, y - 16 + b, 4, 12); rect('#f7a8a8', x - 7, y - 14 + b, 2, 8); rect('#f7a8a8', x + 5, y - 14 + b, 2, 8); }
    else if (id === 'flatter') { var fl = Math.sin(t * 14) * 5; ctx.beginPath(); ctx.ellipse(x, y + 2 + b, 9, 9, 0, 0, 6.283); ctx.fill(); ctx.fillStyle = '#d6ceff'; ctx.beginPath(); ctx.moveTo(x - 7, y); ctx.lineTo(x - 20, y - 8 + fl); ctx.lineTo(x - 6, y + 8); ctx.fill(); ctx.beginPath(); ctx.moveTo(x + 7, y); ctx.lineTo(x + 20, y - 8 + fl); ctx.lineTo(x + 6, y + 8); ctx.fill(); }
    else { rect(c, x - 12, y - 6 + b, 24, 16); rect('#7c5224', x - 12, y - 6 + b, 24, 5); rect('#e8e2d0', x + 8, y - 12 + b, 4, 8); }
    rect('#fff', x - 5, y - 1 + b, 4, 4); rect('#fff', x + 2, y - 1 + b, 4, 4); rect('#111', x - 4, y + b, 2, 2); rect('#111', x + 3, y + b, 2, 2);
  }
  function pickDrawer(it) {
    var c = it.def.collect || {};
    if (itemDraw[it.type]) return itemDraw[it.type];
    if (c.creature) return function (i, x, y, t) { ctx.globalAlpha *= 0.3; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 20 + Math.sin(t * 4) * 2, 0, 6.283); ctx.fill(); ctx.globalAlpha = ctx.globalAlpha / 0.3; creatureArt(c.creature, x, y, t); };
    if (c.maxhp) return function (i, x, y) { for (var r = 0; r < 6; r++) for (var cc = 0; cc < 7; cc++) if (HEART[r][cc] === 'X') rect('#ffd23f', x - 14 + cc * 4, y - 12 + r * 4, 4, 4); rect('#fff6c0', x - 10, y - 8, 4, 4); };
    return function (i, px, py) { ctx.fillStyle = i.def.color; ctx.beginPath(); ctx.arc(px, py, 8, 0, 6.283); ctx.fill(); };
  }
  function items(lv, camX, camY, t) {
    lv.items.forEach(function (it) {
      if (it.taken) return;
      var x = R(it.x - camX), y = R(it.y - camY + Math.sin(t * 3 + it.phase) * 2);
      if (x < -20 || x > viewW + 20) return;
      ctx.globalAlpha = it.ghost ? 0.3 : 1;
      pickDrawer(it)(it, x, y, t);
      ctx.globalAlpha = 1;
    });
  }
  function checkpoints(lv, camX, camY) {
    lv.checkpoints.forEach(function (c) {
      var x = R(c.x + 16 - camX), y = R(c.y - camY);
      rect('#8b8f99', x - 1, y - 48, 3, 48);
      ctx.fillStyle = c.active ? '#3ddc5a' : '#c04b4b'; ctx.beginPath(); ctx.moveTo(x + 2, y - 48); ctx.lineTo(x + 20, y - 41); ctx.lineTo(x + 2, y - 34); ctx.fill();
    });
  }
  function goal(lv, camX, camY, t) {
    if (!lv.goal) return;
    var x = R(lv.goal.tx * T + 16 - camX), y = R((lv.goal.ty + 1) * T - camY);
    rect('#6b6f7a', x - 6, y - 6, 12, 6); rect('#e6e9f0', x - 2, y - 5 * T, 4, 5 * T - 6); rect('#ffd23f', x - 4, y - 5 * T - 4, 8, 5);
    for (var r = 0; r < 3; r++) for (var c = 0; c < 5; c++) rect((r + c) % 2 ? '#111' : '#fff', x + 2 + c * 5, y - 5 * T + 2 + r * 5 + Math.round(Math.sin(t * 5 + c) * 1), 5, 5);
  }
  function movers(lv, pal, camX, camY) {
    lv.movers.forEach(function (m) { var x = m.x - camX, y = m.y - camY; rect(pal.plank, x, y, m.w, m.h); rect(pal.plankDark, x, y + 7, m.w, 3); rect(pal.grassLight, x, y, m.w, 2); });
  }
  function enemies(lv, camX, camY, t) {
    lv.enemies.forEach(function (e) {
      if (!e.alive && e.deadT <= 0) return;
      var x = R(e.x - camX), y = R(e.y - camY), w = e.w, h = e.h, c = e.def.color;
      if (x < -40 || x > viewW + 40) return;
      if (!e.alive) { rect(c, x, y + h * 0.7, w, h * 0.3); return; }
      if (e.def.behavior === 'fly') {
        var fl = Math.sin(t * 18) * 5;
        ctx.fillStyle = e.def.wing || '#fff3d6'; ctx.beginPath(); ctx.moveTo(x + 4, y + 6); ctx.lineTo(x - 6, y - 4 + fl); ctx.lineTo(x + 10, y + 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(x + w - 4, y + 6); ctx.lineTo(x + w + 6, y - 4 + fl); ctx.lineTo(x + w - 10, y + 2); ctx.fill();
        ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, 6.283); ctx.fill();
      } else {
        rect(c, x, y + 4, w, h - 8); rect(c, x + 3, y, w - 6, h - 4);
        var st = Math.floor(t * 6 + e.x * 0.05) % 2; rect('#3b1d52', x + 2, y + h - 5, 8, 5 - st * 2); rect('#3b1d52', x + w - 10, y + h - 5, 8, 3 + st * 2);
      }
      if (e.def.spiky) { ctx.fillStyle = '#e4e9ef'; for (var sp = 0; sp < 4; sp++) { ctx.beginPath(); ctx.moveTo(x + 2 + sp * 6, y + 3); ctx.lineTo(x + 5 + sp * 6, y - 7); ctx.lineTo(x + 8 + sp * 6, y + 3); ctx.fill(); } }
      var ex = e.dir > 0 ? 1 : 0;
      rect('#fff', x + 5 + ex * 3, y + 6, 6, 6); rect('#fff', x + w - 11 + ex * 3, y + 6, 6, 6);
      rect('#111', x + 7 + ex * 4, y + 8, 3, 3); rect('#111', x + w - 9 + ex * 4, y + 8, 3, 3);
    });
  }
  function player(p, camX, camY, t) {
    if (p.invuln > 0 && !p.dead && Math.floor(t * 14) % 2 === 0) return;
    var c = G.player, x = R(p.x - camX), y = R(p.y - camY), f = p.facing;
    var moving = Math.abs(p.vx) > 20 && p.onGround, st = moving ? Math.floor(t * 12) % 2 : 0;
    if (p.gliding) { rect('#fff3d6', x - 10, y + 7, 10, 4); rect('#fff3d6', x + 26, y + 7, 10, 4); }
    if (p.dashT > 0) rect('rgba(255,255,255,.4)', x - f * 19, y + 7, 19, 19);
    rect(c.pants, x + 4, y + 26, 7, 10 - (moving && st ? 4 : 0)); rect(c.pants, x + 15, y + 26, 7, 10 - (moving && !st ? 4 : 0));
    rect(c.body, x + 2, y + 13, 22, 13);
    rect(c.head, x + 3, y, 20, 14); rect(c.hair, x + 3, y, 20, 5); rect(c.hair, f > 0 ? x + 3 : x + 17, y + 4, 6, 7);
    rect(c.eye, x + (f > 0 ? 16 : 7), y + 6, 3, 5);
    if (p.dead) rect(c.eye, x + (f > 0 ? 16 : 7), y + 10, 3, 1);
  }
  function draw(s) {
    var lv = s.level; if (!lv) return;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    var pal = (MB.data.biomes[lv.biome] || MB.data.biomes.grassland).palette, camX = R(s.cam.x), camY = R(s.cam.y), t = s.time;
    background(pal, camX, camY); tiles(lv, pal, camX, camY); spikes(lv, pal, camX, camY);
    checkpoints(lv, camX, camY); goal(lv, camX, camY, t); movers(lv, pal, camX, camY);
    items(lv, camX, camY, t); enemies(lv, camX, camY, t); if (s.player) player(s.player, camX, camY, t);
    hiddenCover(lv, pal, camX, camY);
  }
  function drawCreatureForSlot(id, canv, t) {
    var ctx2d = canv.getContext('2d'); if (!ctx2d) return;
    var w = canv.width, h = canv.height;
    ctx2d.clearRect(0, 0, w, h);
    var sc = Math.min(w, h) / 46, cx = w / 2, cy = h * 0.57;
    var c = (MB.data.creatures[id] || {}).color || '#fff';
    var b = Math.sin(t * 5) * 2 * sc;
    function fr(col, x, y, fw, fh) { ctx2d.fillStyle = col; ctx2d.fillRect(Math.round(cx + x * sc), Math.round(cy + y * sc), Math.max(1, Math.round(fw * sc)), Math.max(1, Math.round(fh * sc))); }
    ctx2d.fillStyle = c;
    if (id === 'hoppel') {
      ctx2d.beginPath(); ctx2d.ellipse(cx, cy + 4 * sc + b, 11 * sc, 9 * sc, 0, 0, 6.283); ctx2d.fill();
      fr(c, -8, -20, 4, 12); fr(c, 4, -20, 4, 12);
      fr('#f7a8a8', -7, -18, 2, 8); fr('#f7a8a8', 5, -18, 2, 8);
    } else if (id === 'flatter') {
      var fl = Math.sin(t * 14) * 5 * sc;
      ctx2d.beginPath(); ctx2d.ellipse(cx, cy + 2 * sc + b, 9 * sc, 9 * sc, 0, 0, 6.283); ctx2d.fill();
      ctx2d.fillStyle = '#d6ceff';
      ctx2d.beginPath(); ctx2d.moveTo(cx - 7 * sc, cy + b); ctx2d.lineTo(cx - 20 * sc, cy - 8 * sc + b + fl); ctx2d.lineTo(cx - 6 * sc, cy + 8 * sc + b); ctx2d.fill();
      ctx2d.beginPath(); ctx2d.moveTo(cx + 7 * sc, cy + b); ctx2d.lineTo(cx + 20 * sc, cy - 8 * sc + b + fl); ctx2d.lineTo(cx + 6 * sc, cy + 8 * sc + b); ctx2d.fill();
    } else {
      fr(c, -12, -6, 24, 16); fr('#7c5224', -12, -6, 24, 5); fr('#e8e2d0', 8, -12, 4, 8);
    }
    fr('#fff', -5, -1, 4, 4); fr('#fff', 2, -1, 4, 4); fr('#111', -4, 0, 2, 2); fr('#111', 3, 0, 2, 2);
  }

  return { init: init, draw: draw, getView: getView, begin: begin, toView: toView, drawCreatureForSlot: drawCreatureForSlot };
})();
