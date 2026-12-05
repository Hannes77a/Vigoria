// Overworld-Karte: Knoten = Level, Kanten = Wege (ggf. durch Fähigkeiten blockiert). Daten: data/world-map.js
VG.Overworld = (function () {
  var W = VG.data.worldMap, S = VG.Save, R = VG.Renderer, UI = VG.UI;
  var active = false, onEnter = null, t = 0, manualPanTimer = 0;
  var avatar = { x: 0, y: 0, node: null }, route = [], cam = { x: 0, y: 0 }, shake = { edge: null, t: 0 }, decor = null;

  function has(a) { return S.data.abilities.indexOf(a) >= 0; }
  function done(id) {
    var r = S.data.world.levels[id]; if (r && r.completed) return true;
    var n = W.nodes[id]; if (!n || !n.portal || VG.levels[id]) return false;   // Tor ohne Level: durchschritten, sobald das Level davor geschafft ist
    return W.edges.some(function (e) { if (e.a !== id && e.b !== id) return false; var o = W.nodes[other(e, id)], rr = S.data.world.levels[other(e, id)]; return !o.portal && !!(rr && rr.completed) && o.x < n.x + 400 && o.biome.indexOf('grassland') === 0; });
  }
  function edgesOf(id) { return W.edges.filter(function (e) { return e.a === id || e.b === id; }); }
  function other(e, id) { return e.a === id ? e.b : e.a; }
  function open(e) { return (e.requires || []).every(has); }
  function discovered(id) {
    var n = W.nodes[id]; if (!n) return false;
    if (id === W.start) return true;
    if (n.secret) return S.data.world.revealed.indexOf(id) >= 0;
    return edgesOf(id).some(function (e) { return done(other(e, id)); });
  }
  // Breitensuche über offene Wege; weiter geht es nur von abgeschlossenen Knoten (oder vom Startknoten aus)
  function bfs(from) {
    var prev = {}; prev[from] = null; var q = [from];
    while (q.length) {
      var cur = q.shift();
      if (cur !== from && !done(cur)) continue;
      edgesOf(cur).forEach(function (e) {
        var nb = other(e, cur);
        if (!(nb in prev) && open(e) && discovered(nb)) { prev[nb] = cur; q.push(nb); }
      });
    }
    return prev;
  }
  function pathTo(from, to) {
    var prev = bfs(from); if (!(to in prev)) return null;
    var p = [], c = to; while (c) { p.unshift(c); c = prev[c]; } return p;
  }

  function refreshBar() {
    var id = avatar.node, exists = !!VG.levels[id];
    UI.setMapBar({ visible: !route.length, name: W.nodes[id].name, label: done(id) ? 'Nochmal spielen' : 'Spielen', enabled: exists });
  }
  function init(o) {
    onEnter = o.onEnter;
    var c = document.getElementById('game');
    var drag = { active: false, moved: false, startVX: 0, startVY: 0, camX0: 0, camY0: 0 };
    c.addEventListener('pointerdown', function (e) {
      if (!active) return;
      var vp = R.toView(e.clientX, e.clientY);
      drag.active = true; drag.moved = false;
      drag.startVX = vp.x; drag.startVY = vp.y;
      drag.camX0 = cam.x; drag.camY0 = cam.y;
      c.setPointerCapture(e.pointerId);
    });
    c.addEventListener('pointermove', function (e) {
      if (!active || !drag.active) return;
      var vp = R.toView(e.clientX, e.clientY), dx = vp.x - drag.startVX, dy = vp.y - drag.startVY;
      if (!drag.moved && Math.hypot(dx, dy) < 6) return;
      drag.moved = true; manualPanTimer = 1e6;   // bleibt, bis die Figur wieder losläuft
      var v = R.getView();
      cam.x = clampC(drag.camX0 - dx, W.width, v.w, v.w * 0.5);    // Zusatz-Raum rundum: jeder Knoten lässt sich bis zur Bildschirmmitte schieben,
      cam.y = clampC(drag.camY0 - dy, W.height, v.h, v.h * 0.5);   // weg vom Menü-Banner unten
    });
    c.addEventListener('pointerup', function (e) {
      if (!active || !drag.active) return;
      drag.active = false;
      if (drag.moved) return;
      var v = R.toView(e.clientX, e.clientY), wx = v.x + cam.x, wy = v.y + cam.y, best = null, bd = 26;
      Object.keys(W.nodes).forEach(function (id) {
        if (!discovered(id)) return;
        var n = W.nodes[id], d = Math.hypot(n.x - wx, n.y - wy); if (d < bd) { bd = d; best = id; }
      });
      if (best) tap(best);
    });
    c.addEventListener('pointercancel', function () { drag.active = false; });
    window.addEventListener('keydown', function (e) {
      if (!active || route.length) return;
      if (e.code === 'Enter' || e.code === 'Space') { enter(); return; }
      var dir = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] }[e.code];
      if (!dir) return;
      var me = W.nodes[avatar.node], best = null, bs = 0.3;
      edgesOf(avatar.node).forEach(function (ed) {
        var nb = other(ed, avatar.node); if (!discovered(nb)) return;
        var n = W.nodes[nb], dx = n.x - me.x, dy = n.y - me.y, l = Math.hypot(dx, dy), s = (dx * dir[0] + dy * dir[1]) / l;
        if (s > bs) { bs = s; best = nb; }
      });
      if (best) tap(best);
    });
  }
  function tap(id) {
    if (route.length) return;
    if (id === avatar.node) { enter(); return; }
    var p = pathTo(avatar.node, id);
    if (p) { route = p.slice(1); refreshBar(); return; }
    // Weg blockiert: Hindernis wackelt (keine Erklärung)
    var from = bfs(avatar.node);
    edgesOf(id).forEach(function (e) { if (!open(e) && (other(e, id) in from) && (other(e, id) === avatar.node || done(other(e, id)))) shake = { edge: e, t: 0.5 }; });
  }
  function enter() { if (route.length || !VG.levels[avatar.node]) return; onEnter(avatar.node); }

  function openMap() {
    active = true;
    var id = S.data.world.currentNode;
    avatar.node = (id && W.nodes[id] && discovered(id)) ? id : W.start;
    avatar.x = W.nodes[avatar.node].x; avatar.y = W.nodes[avatar.node].y; route = []; manualPanTimer = 0;
    var v = R.getView(); cam.x = clampC(avatar.x - v.w / 2, W.width, v.w); cam.y = clampC(avatar.y - v.h / 2, W.height, v.h);
    UI.setMap(true); refreshBar();
  }
  function close() { active = false; UI.setMap(false); }
  // pad = zusätzlicher Spielraum über den Kartenrand hinaus (nur beim Verschieben von Hand; die automatische Kamera bleibt auf der Karte)
  function clampC(val, size, view, pad) {
    pad = pad || 0;
    var lo = size <= view ? (size - view) / 2 : 0, hi = size <= view ? (size - view) / 2 : size - view;
    return Math.max(lo - pad, Math.min(val, hi + pad));
  }

  function update(dt) {
    t += dt; if (shake.t > 0) shake.t -= dt;
    if (route.length) {
      var n = W.nodes[route[0]], dx = n.x - avatar.x, dy = n.y - avatar.y, d = Math.hypot(dx, dy), step = 160 * dt;
      if (d <= step) {
        avatar.x = n.x; avatar.y = n.y; avatar.node = route.shift();
        if (!route.length) { S.data.world.currentNode = avatar.node; S.save(); refreshBar(); }
      } else { avatar.x += dx / d * step; avatar.y += dy / d * step; }
    }
    var v = R.getView(), k = 1 - Math.exp(-6 * dt);
    if (route.length) manualPanTimer = 0;
    if (manualPanTimer > 0) { manualPanTimer -= dt; }
    else { cam.x += (clampC(avatar.x - v.w / 2, W.width, v.w) - cam.x) * k; cam.y += (clampC(avatar.y - v.h / 2, W.height, v.h) - cam.y) * k; }
  }

  // ---- Zeichnen ----
  function makeDecor() {
    var out = [], seed = 7, i;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    function near(x, y) {
      var k, a, b, e, dx, dy, l, tt, px, py;
      for (k in W.nodes) if (Math.hypot(W.nodes[k].x - x, W.nodes[k].y - y) < 38) return true;
      for (i = 0; i < W.edges.length; i++) {
        e = W.edges[i]; a = W.nodes[e.a]; b = W.nodes[e.b]; dx = b.x - a.x; dy = b.y - a.y; l = dx * dx + dy * dy;
        tt = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / l)); px = a.x + dx * tt; py = a.y + dy * tt;
        if (Math.hypot(px - x, py - y) < 22) return true;
      }
      return false;
    }
    var count = Math.round(W.width * W.height / 2200);
    for (var n = 0; n < count; n++) {
      var x = rnd() * W.width, y = rnd() * W.height, r = rnd();
      if (near(x, y)) continue;
      out.push({ x: x, y: y, kind: r < 0.35 ? 'tree' : (r < 0.6 ? 'bush' : 'tuft') });
    }
    out.sort(function (a, b) { return a.y - b.y; });
    return out;
  }
  function drawObstacle(ctx, kind, x, y, sh) {
    x += sh; ctx.save(); ctx.translate(x, y);
    if (kind === 'water') { ctx.fillStyle = '#3d8fe0'; ctx.beginPath(); ctx.ellipse(0, 0, 22, 11, 0, 0, 6.283); ctx.fill(); ctx.strokeStyle = '#bfe3ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-10, -1); ctx.lineTo(-4, -4); ctx.lineTo(2, -1); ctx.lineTo(8, -4); ctx.stroke(); }
    else if (kind === 'chasm') { ctx.fillStyle = '#2a2233'; ctx.beginPath(); ctx.moveTo(-24, -4); ctx.lineTo(-8, -9); ctx.lineTo(10, -3); ctx.lineTo(24, -8); ctx.lineTo(22, 4); ctx.lineTo(4, 9); ctx.lineTo(-14, 5); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#5b4a70'; ctx.lineWidth = 2; ctx.stroke(); }
    else if (kind === 'vines') { ctx.strokeStyle = '#2f7d32'; ctx.lineWidth = 4; for (var i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 6, 10); ctx.quadraticCurveTo(i * 6 + 6, 0, i * 6 - 2, -12); ctx.stroke(); } }
    else { ctx.fillStyle = '#7a7f8c'; ctx.beginPath(); ctx.moveTo(-18, 10); ctx.lineTo(-10, -10); ctx.lineTo(2, -14); ctx.lineTo(16, -6); ctx.lineTo(20, 10); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#9aa0ad'; ctx.beginPath(); ctx.moveTo(-10, -10); ctx.lineTo(2, -14); ctx.lineTo(4, -2); ctx.lineTo(-8, 0); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  }
  function draw() {
    var ctx = R.begin(), v = R.getView(), pal = VG.data.biomes.grassland.palette, cx = Math.round(cam.x), cy = Math.round(cam.y);
    if (!decor) decor = makeDecor();
    ctx.fillStyle = '#7fcf8f'; ctx.fillRect(0, 0, v.w + 1, v.h + 1);
    ctx.save(); ctx.translate(-cx, -cy);
    ctx.fillStyle = '#6fbf80'; ctx.fillRect(0, 0, W.width, W.height);
    (W.regions || []).forEach(function (g) { ctx.fillStyle = g.color; ctx.fillRect(g.x, g.y, g.w, g.h); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(g.x, g.y, 4, g.h); });
    ctx.strokeStyle = '#2b3a2f'; ctx.lineWidth = 4; ctx.strokeRect(0, 0, W.width, W.height);
    decor.forEach(function (d) {
      if (d.x < cx - 30 || d.x > cx + v.w + 30 || d.y < cy - 30 || d.y > cy + v.h + 30) return;
      if (d.kind === 'tree') { ctx.fillStyle = '#6e4527'; ctx.fillRect(d.x - 2, d.y - 6, 4, 10); ctx.fillStyle = '#2f9e4f'; ctx.beginPath(); ctx.arc(d.x, d.y - 12, 10, 0, 6.283); ctx.fill(); ctx.fillStyle = '#4cc34a'; ctx.beginPath(); ctx.arc(d.x - 3, d.y - 15, 5, 0, 6.283); ctx.fill(); }
      else if (d.kind === 'bush') { ctx.fillStyle = '#3fae5c'; ctx.beginPath(); ctx.arc(d.x, d.y, 7, 0, 6.283); ctx.arc(d.x + 7, d.y + 2, 5, 0, 6.283); ctx.fill(); }
      else { ctx.fillStyle = '#58c070'; ctx.fillRect(d.x, d.y, 2, 5); ctx.fillRect(d.x + 4, d.y + 1, 2, 4); }
    });
    var reach = bfs(avatar.node);
    // Wege
    W.edges.forEach(function (e) {
      if (!discovered(e.a) || !discovered(e.b)) return;
      var a = W.nodes[e.a], b = W.nodes[e.b], blocked = !open(e);
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#a58650'; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.strokeStyle = blocked ? '#cdb98c' : '#ecd9a6'; ctx.lineWidth = 7; ctx.setLineDash(blocked ? [8, 7] : []); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.setLineDash([]);
      if (blocked) drawObstacle(ctx, e.obstacle, (a.x + b.x) / 2, (a.y + b.y) / 2, shake.t > 0 && shake.edge === e ? Math.sin(t * 60) * 3 : 0);
    });
    // Knoten
    Object.keys(W.nodes).forEach(function (id) {
      if (!discovered(id)) return;
      var n = W.nodes[id], isDone = done(id), isReach = id in reach, r = 13 + (isReach && !isDone ? Math.sin(t * 4) * 1.5 : 0);
      if (n.portal) {
        ctx.fillStyle = '#2b2040'; ctx.beginPath(); ctx.moveTo(n.x, n.y - r - 6); ctx.lineTo(n.x + r + 6, n.y); ctx.lineTo(n.x, n.y + r + 6); ctx.lineTo(n.x - r - 6, n.y); ctx.closePath(); ctx.fill();
        ctx.fillStyle = isReach ? '#c9a6ff' : '#7d7390'; ctx.beginPath(); ctx.moveTo(n.x, n.y - r); ctx.lineTo(n.x + r, n.y); ctx.lineTo(n.x, n.y + r); ctx.lineTo(n.x - r, n.y); ctx.closePath(); ctx.fill();
      } else {
      ctx.fillStyle = '#2b3a2f'; ctx.beginPath(); ctx.arc(n.x, n.y, r + 3, 0, 6.283); ctx.fill();
      ctx.fillStyle = isDone ? '#ffd23f' : (isReach ? '#ffffff' : '#9aa3b2'); ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, 6.283); ctx.fill();
      }
      if (isDone) { ctx.fillStyle = '#c9961a'; ctx.fillRect(n.x - 1, n.y - 6, 3, 9); ctx.fillRect(n.x - 6, n.y - 1, 12, 3); }
      var label = (isDone || isReach) ? n.name : '?';
      ctx.font = 'bold 10px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(20,30,20,.85)'; ctx.strokeText(label, n.x, n.y + 28); ctx.fillStyle = '#fff'; ctx.fillText(label, n.x, n.y + 28);
    });
    (W.labels || []).forEach(function (l) { ctx.font = 'bold 12px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillText(l.text, l.x, l.y); });
    // Spielfigur
    var walking = route.length > 0, bob = walking ? Math.abs(Math.sin(t * 14)) * 4 : Math.sin(t * 3) * 1, px = Math.round(avatar.x), py = Math.round(avatar.y - 14 - bob), c = VG.config.graphics.player;
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(px, avatar.y - 4, 9, 4, 0, 0, 6.283); ctx.fill();
    ctx.fillStyle = c.pants; ctx.fillRect(px - 6, py + 12, 5, 8); ctx.fillRect(px + 1, py + 12, 5, 8);
    ctx.fillStyle = c.body; ctx.fillRect(px - 7, py + 4, 14, 9); ctx.fillStyle = c.head; ctx.fillRect(px - 6, py - 6, 12, 10); ctx.fillStyle = c.hair; ctx.fillRect(px - 6, py - 6, 12, 3);
    ctx.restore();
    ctx.font = 'bold 14px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(20,30,20,.85)';
    var rg = avatar.x >= 1000 ? 'Nebelland' : 'Grasland'; ctx.strokeText(rg, 14, 24); ctx.fillStyle = '#fff'; ctx.fillText(rg, 14, 24);
  }
  return { init: init, open: openMap, close: close, update: update, draw: draw, enter: enter };
})();
