// Zeichnen der Zusatz-Mechaniken (Platzhalter-Pixelart): Moos-Felswand, verborgene Blöcke, Feuerbalken, Stalaktiten, Lawine,
// Glühwürmchen, Wasser, Runen, Zeit-Tore. Aufgerufen aus core/renderer.js (tile / world / overlay / rune).
VG.RendererExtra = (function () {
  var T = VG.config.game.tile;
  function rect(ctx, c, x, y, w, h) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function disc(ctx, c, x, y, r) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill(); }
  function glow(ctx, x, y, r, c0) {
    var g = ctx.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, c0); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
  }
  var KEYCOL = { red: '#e8473c', blue: '#3f8cf5', green: '#3ddc5a', rune: '#b06bff' };

  // ---------- Tiles 15 (Moos-Felswand), 16 (verborgener Block: nur ein seltenes, leises Glitzern), 17 (aufgedeckter Block) ----------
  function tile(ctx, lv, v, tx, ty, px, py, hsh) {
    if (v === 15) {
      rect(ctx, '#56645a', px, py, T, T); rect(ctx, '#6b7b6e', px, py, T, 3); rect(ctx, '#3f4a43', px, py + T - 3, T, 3);
      rect(ctx, '#4a574d', px + 4 + (hsh % 3) * 7, py + 8, 8, 2);
      for (var k = 0; k < 3; k++) {   // senkrechte Moos-Straehnen: so erkennt man die Wand
        var sx = px + 3 + ((hsh >> (k * 3)) % 5) * 5 + k * 3, sh = 14 + ((hsh >> (k + 2)) % 3) * 6;
        rect(ctx, '#3e9a3c', sx, py + (k % 2) * 6, 3, sh); rect(ctx, '#7fdc5c', sx, py + (k % 2) * 6, 1, sh - 4);
      }
      return true;
    }
    if (v === 17) {
      rect(ctx, '#c58a2b', px, py, T, T); rect(ctx, '#f0c25a', px, py, T, 4); rect(ctx, '#8d5d17', px, py + T - 4, T, 4);
      rect(ctx, '#8d5d17', px, py, 3, T); rect(ctx, '#8d5d17', px + T - 3, py, 3, T); rect(ctx, '#a97424', px + 8, py + 8, T - 16, T - 16);
      return true;
    }
    if (v === 16) {
      var ph = ((lv.time || 0) / 4.2 + (hsh % 100) / 100) % 1;
      if (ph < 0.06) { var a = (1 - ph / 0.06).toFixed(2); rect(ctx, 'rgba(255,240,170,' + a + ')', px + 15, py + 12, 2, 8); rect(ctx, 'rgba(255,240,170,' + a + ')', px + 12, py + 15, 8, 2); }
      return true;
    }
    return false;
  }

  // ---------- Dinge hinter der Figur ----------
  function firebars(ctx, lv, camX, camY) {
    lv.firebars.forEach(function (f) {
      if (f.x + f.len < camX - 20 || f.x - f.len > camX + 1200) return;
      VG.Extra.fireBalls(f, lv.time).forEach(function (b, i) {
        var x = b.x - camX, y = b.y - camY, r = VG.config.game.mech.fireBall;
        glow(ctx, x, y, r * 2.4, 'rgba(255,140,40,.55)'); disc(ctx, '#ff5a1f', x, y, r); disc(ctx, '#ffb02a', x, y, r * 0.65); disc(ctx, '#fff2a8', x - 1, y - 1, r * 0.3);
      });
      disc(ctx, '#2e323c', f.x - camX, f.y - camY, 5);
    });
  }
  function stals(ctx, lv, pal, camX, camY, t) {
    lv.stals.forEach(function (s) {
      var x = s.x - camX, y = s.y - camY; if (x < -40 || x > 1400) return;
      var fy = s.floorY - camY, warn = s.state === 1 ? 0.4 : (s.state === 2 ? 0.5 : 0.13);
      if (s.state !== 3) { ctx.fillStyle = 'rgba(0,0,0,' + warn + ')'; ctx.beginPath(); ctx.ellipse(x + 10, fy - 2, 11 + (s.state ? 5 : 0), 3, 0, 0, 6.283); ctx.fill(); }   // Schatten am Boden = Warnung
      if (s.state === 3) {   // Truemmer
        ctx.fillStyle = pal.dirtDark; for (var k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x + k * 6 - 4, fy); ctx.lineTo(x + k * 6 + 1, fy - 6 - (k % 2) * 4); ctx.lineTo(x + k * 6 + 6, fy); ctx.fill(); }
        return;
      }
      var sh = s.state === 1 ? ((Math.floor(t * 50) % 2) ? 2 : -2) : 0;
      ctx.fillStyle = pal.dirtDark; ctx.beginPath(); ctx.moveTo(x + sh, y); ctx.lineTo(x + 20 + sh, y); ctx.lineTo(x + 10 + sh, y + 44); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.beginPath(); ctx.moveTo(x + 3 + sh, y); ctx.lineTo(x + 9 + sh, y); ctx.lineTo(x + 10 + sh, y + 34); ctx.closePath(); ctx.fill();
      if (s.state === 1) rect(ctx, 'rgba(200,180,140,.7)', x + 8 + sh, y + 6 + (t * 60 % 12), 2, 3);   // Staub rieselt
    });
  }
  function boulders(ctx, lv, camX, camY, t) {
    var R = VG.config.game.mech.boulderR;
    lv.chases.forEach(function (c) {
      if (c.state === 0) return;
      var x = c.x - camX, y = c.y - camY - R + (c.state === 1 ? Math.sin(t * 60) * 1.5 : 0); if (x < -R * 2 || x > 1400) return;
      ctx.save(); ctx.globalAlpha = c.state === 3 ? Math.max(0, c.t / 0.6) : 1;
      ctx.translate(x, y); ctx.rotate(c.rot);
      disc(ctx, '#868c99', 0, 0, R); disc(ctx, '#a4aab8', -6, -7, R * 0.62); ctx.strokeStyle = '#4c515c'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-R * 0.7, -4); ctx.lineTo(-4, 2); ctx.lineTo(R * 0.4, -R * 0.5); ctx.moveTo(2, 4); ctx.lineTo(R * 0.2, R * 0.7); ctx.moveTo(-R * 0.5, R * 0.4); ctx.lineTo(-2, 6); ctx.stroke();
      ctx.restore();
      if (c.state === 2) for (var k = 0; k < 5; k++) { var a = (t * 3 + k * 0.21) % 1; rect(ctx, 'rgba(190,170,130,' + (0.5 * (1 - a)).toFixed(2) + ')', x - R - a * 40 - k * 3, y + R - 6 - a * 14 - k * 2, 6, 6); }
    });
  }
  function fireflies(ctx, lv, camX, camY, t) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    lv.fireflies.forEach(function (f) {
      if (f.x < camX - 80 || f.x > camX + 1300) return;
      for (var k = 0; k < f.n; k++) {
        var x = f.x - camX + Math.sin(t * 0.7 + k * 2.1) * 34 + Math.sin(t * 1.9 + k) * 8, y = f.y - camY + Math.cos(t * 0.9 + k * 1.7) * 20;
        var a = 0.35 + 0.45 * Math.sin(t * 2.6 + k * 1.3); glow(ctx, x, y, 9, 'rgba(255,245,150,' + Math.max(0.05, a).toFixed(2) + ')'); rect(ctx, 'rgba(255,255,220,' + Math.max(0.1, a + 0.2).toFixed(2) + ')', x - 1, y - 1, 2, 2);
      }
    });
    ctx.restore();
  }
  function gateTimers(ctx, lv, camX, camY, t) {
    for (var id in lv.gateTimers) {
      var left = lv.gateTimers[id]; if (!(left > 0) || !lv.gates[id]) continue;
      if (left < 2 && Math.floor(t * 8) % 2) continue;   // blinkt, kurz bevor es sich schliesst
      lv.gates[id].forEach(function (i) {
        var tx = i % lv.width, ty = (i - tx) / lv.width, x = tx * T - camX, y = ty * T - camY;
        ctx.strokeStyle = KEYCOL[id] || '#e8473c'; ctx.globalAlpha = 0.7; ctx.lineWidth = 2; ctx.strokeRect(Math.round(x) + 2, Math.round(y) + 2, T - 4, T - 4); ctx.globalAlpha = 1;
      });
    }
  }
  function world(ctx, lv, pal, camX, camY, t) {
    firebars(ctx, lv, camX, camY); stals(ctx, lv, pal, camX, camY, t); boulders(ctx, lv, camX, camY, t); fireflies(ctx, lv, camX, camY, t); gateTimers(ctx, lv, camX, camY, t);
  }

  // ---------- Dinge vor der Figur: Wasser, Runen-Anzeige ----------
  function water(ctx, lv, camX, camY, viewW, viewH, t) {
    lv.waters.forEach(function (w) {
      var x = w.x - camX, y = w.y - camY; if (x + w.w < 0 || x > viewW || y + w.h < 0 || y > viewH) return;
      var g = ctx.createLinearGradient(0, y, 0, y + w.h); g.addColorStop(0, 'rgba(90,170,240,.34)'); g.addColorStop(1, 'rgba(20,70,160,.55)');
      ctx.fillStyle = g; ctx.fillRect(Math.round(x), Math.round(y), w.w, w.h);
      ctx.fillStyle = 'rgba(220,245,255,.75)'; ctx.beginPath(); ctx.moveTo(x, y + 3);
      for (var wx = 0; wx <= w.w; wx += 8) ctx.lineTo(x + wx, y + 2 + Math.sin(t * 3 + (w.x + wx) * 0.07) * 1.8);
      ctx.lineTo(x + w.w, y + 6); ctx.lineTo(x, y + 6); ctx.closePath(); ctx.fill();
      var n = Math.max(2, Math.floor(w.w / 90));
      for (var k = 0; k < n; k++) {   // Blubberblasen
        var by = w.h - ((t * 26 + k * 61) % w.h), bx = ((k * 83 + 29) % Math.max(10, w.w - 10)) + Math.sin(t * 2 + k) * 3;
        ctx.strokeStyle = 'rgba(230,250,255,.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x + bx, y + by, 2 + (k % 3), 0, 6.283); ctx.stroke();
      }
    });
  }
  function runeHud(ctx, lv, viewW) {
    if (!lv.runes || !lv.runes.total || !lv.runes.found) return;
    var n = lv.runes.total, x0 = viewW / 2 - (n * 22) / 2 + 11;
    for (var i = 0; i < n; i++) {
      var x = x0 + i * 22, y = 56, on = i < lv.runes.found;
      ctx.fillStyle = on ? '#b06bff' : 'rgba(40,30,60,.55)'; ctx.beginPath(); ctx.moveTo(x, y - 9); ctx.lineTo(x + 7, y); ctx.lineTo(x, y + 9); ctx.lineTo(x - 7, y); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = on ? '#e9d5ff' : 'rgba(176,107,255,.5)'; ctx.lineWidth = 1.5; ctx.stroke();
    }
  }
  function overlay(ctx, lv, camX, camY, viewW, viewH, t) { water(ctx, lv, camX, camY, viewW, viewH, t); runeHud(ctx, lv, viewW); }

  // ---------- Runenstein (Item) ----------
  function rune(ctx, it, x, y, t) {
    var p = 0.6 + 0.4 * Math.sin(t * 3 + it.phase);
    glow(ctx, x, y, 24, 'rgba(176,107,255,' + (0.45 * p).toFixed(2) + ')');
    ctx.fillStyle = '#3b2a63'; ctx.beginPath(); ctx.moveTo(x, y - 13); ctx.lineTo(x + 10, y - 2); ctx.lineTo(x + 6, y + 12); ctx.lineTo(x - 6, y + 12); ctx.lineTo(x - 10, y - 2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(214,178,255,' + p.toFixed(2) + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 3, y - 6); ctx.lineTo(x + 3, y); ctx.lineTo(x - 3, y + 6); ctx.moveTo(x + 3, y - 6); ctx.lineTo(x + 3, y + 6); ctx.stroke();
  }

  return { tile: tile, world: world, overlay: overlay, rune: rune };
})();
