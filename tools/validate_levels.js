#!/usr/bin/env node
// Prueft alle Level mit der ECHTEN Spielphysik (core/physics.js, core/player.js):
// Breitensuche ueber Stand-Positionen, Sprung-Varianten (Richtung, Haltedauer, Anlauf), optional Doppelsprung/Gleiten/Rammstoss.
// Versteht auch: Klettern (Ranken/Leitern), Aufwind, Eis, Foerderbaender, Warp-Roehren, Tore (geoeffnet durch Druckplatten/Schluessel).
// Neu: Schwimmen laeuft ueber die echte Spielphysik; Kamine (Wandsprung) werden als Rankenschacht geprueft; Kreisbahn-Plattformen als Spur;
//   Runen oeffnen ihr Tor, wenn alle gesammelt sind; Feuerbalken/Stalaktiten/Lawinen werden ignoriert (Schaden ist kein Wegblocker).
// Hinweis: Bröckelbloecke zaehlen als fest, Flammenrohre/Stacheln werden ignoriert (Schaden ist kein Wegblocker).
// Meldet: ist das Ziel erreichbar? Welche Edelsteine/Items sind mit welcher Faehigkeit erreichbar?
// Aufruf im Projektordner:  node tools/validate_levels.js [level-001 ...]
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const ctx = { window: {}, console, Math, Date, Uint8Array, Int16Array, Object, Array, JSON, Promise };
ctx.window = ctx; vm.createContext(ctx);
function load(f) { vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f }); }
['core/namespace.js', 'config/game-settings.js'].forEach(load);
vm.runInContext('VG.Save = { data: { upgrades: { maxHp: 0 }, creatures: [], world: { levels: {}, revealed: [] } }, save: function () {} };', ctx);
['core/collision.js', 'core/physics.js', 'core/player.js', 'data/items.js', 'data/enemies.js', 'core/enemy.js', 'core/mechanics.js', 'core/level-manager.js'].forEach(load);
const VG = ctx.VG, T = 32, P = VG.config.game.physics, DT = 1 / 60, Col = VG.Collision;
vm.runInContext(fs.readFileSync(path.join(ROOT, 'levels/level-list.js'), 'utf8'), ctx);
VG.levelList.forEach(id => load('levels/' + id + '.js'));

const SETS = [
  { name: 'ohne', dj: false, glide: false, dash: false },
  { name: 'Doppelsprung', dj: true, glide: false, dash: false },
  { name: 'Gleiten', dj: false, glide: true, dash: false },
  { name: 'Rammstoss', dj: false, glide: false, dash: true },
  { name: 'alle', dj: true, glide: true, dash: true }
];

function prepare(id, set, opened) {
  const lv = VG.LevelManager.build(id), w = lv.width;
  lv.spikes.forEach(s => { for (let i = 0; i < s.n; i++) if (!lv.grid[s.ty * w + s.tx + i]) lv.grid[s.ty * w + s.tx + i] = 1; });
  lv.movers.forEach(m => {   // Plattformen als One-Way-Spur ueber den ganzen Weg
    if (m.orbit) {   // Kreisbahn: One-Way-Spur ueber den ganzen Ring
      for (let a = 0; a < 6.2832; a += 0.04) {
        const x0 = m.orbit.cx + Math.cos(a) * m.orbit.r - m.w / 2, y = m.orbit.cy + Math.sin(a) * m.orbit.r, ty = Math.floor(y / T);
        for (let tx = Math.floor(x0 / T); tx <= Math.floor((x0 + m.w - 1) / T); tx++) if (ty >= 0 && ty < lv.height && tx >= 0 && tx < w && !lv.grid[ty * w + tx]) lv.grid[ty * w + tx] = 2;
      }
      return;
    }
    for (let sx = 0; sx <= 1.0001; sx += 0.02) for (let sy = 0; sy <= 1.0001; sy += 0.02) {
      if ((m.rx === 0 && sx > 0) || (m.ry === 0 && sy > 0)) continue;
      const x0 = m.x0 + m.rx * sx, y = m.y0 + m.ry * sy, ty = Math.floor(y / T);
      for (let tx = Math.floor(x0 / T); tx <= Math.floor((x0 + m.w - 1) / T); tx++) if (ty >= 0 && ty < lv.height && !lv.grid[ty * w + tx]) lv.grid[ty * w + tx] = 2;
    }
  });
  lv.movers = [];
  (lv.chimneys || []).forEach(r => {   // Wandsprung-Kamin: fuer die Erreichbarkeit als Rankenschacht behandeln (Wandsprung selbst ist Handarbeit der Physik)
    for (let ty = r[1]; ty < r[1] + r[3]; ty++) for (let tx = r[0]; tx < r[0] + r[2]; tx++) if (!lv.grid[ty * w + tx]) lv.grid[ty * w + tx] = 8;
  });
  if (set.dash) for (let i = 0; i < lv.grid.length; i++) if (lv.grid[i] === 3 || lv.grid[i] === 6) lv.grid[i] = 0;
  opened.forEach(gid => VG.Mechanics.openGates(lv, gid));
  return lv;
}

function analyze(id, set, opened) {
  const lv = prepare(id, set, opened), W = lv.pxW;
  const found = new Set(), items = lv.items.filter(i => i.type !== 'coin').concat(lv.items.filter(i => i.type === 'coin'));
  const newOpen = new Set(), runeSeen = new Set(); let goal = false;
  const p = VG.Player.create(lv.spawn.tx, lv.spawn.ty), inp = { left: false, right: false, up: false, down: false, jump: false, jumpPressed: false, jumpOff: false, glide: false };
  const seen = new Map(), queue = [], hseen = new Set(), hq = [];
  const hasClimb = lv.grid.some(v => v === 8 || v === 9), hasWind = lv.winds.length > 0;
  const key = (x, y) => Math.round(x / 12) + '_' + Math.round(y);
  function touch() {
    if (!goal && p.x < lv.goal.hit.x + lv.goal.hit.w && p.x + p.w > lv.goal.hit.x && p.y < lv.goal.hit.y + lv.goal.hit.h && p.y + p.h > lv.goal.hit.y) goal = true;
    const cx = p.x + p.w / 2, cy = p.y + p.h / 2;
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (!found.has(it.key) && Math.abs(it.x - cx) < it.r + p.w / 2 && Math.abs(it.y - cy) < it.r + p.h / 2) {
        found.add(it.key); const cc = it.def.collect || {}, k = cc.key; if (k && !opened.has(k)) newOpen.add(k);
        if (cc.rune) { runeSeen.add(it.key); if (runeSeen.size >= lv.runes.total && !opened.has('rune')) newOpen.add('rune'); }
      }
    }
    for (let i = 0; i < lv.plates.length; i++) {
      const pl = lv.plates[i], r = pl.rect;
      if (!opened.has(pl.id) && p.x < r.x + r.w && p.x + p.w > r.x && p.y < r.y + r.h && p.y + p.h > r.y) newOpen.add(pl.id);
    }
  }
  let maxX = 0;
  function add(x, y) {
    maxX = Math.max(maxX, x); const k = key(x, y);
    if (!seen.has(k)) { seen.set(k, 1); queue.push([x, y]); }
    // Warp-Roehren: auf der Roehre stehen -> Partner-Roehre
    const feet = y + p.h, cx = x + p.w / 2;
    lv.pipes.forEach(pp => [[pp.x, pp.y, pp.x2, pp.y2], [pp.x2, pp.y2, pp.x, pp.y]].forEach(a => {
      if (Math.abs(feet - a[1] * T) < 3 && cx > a[0] * T + 4 && cx < (a[0] + 2) * T - 4) {
        const nx = (a[2] + 1) * T - p.w / 2, ny = a[3] * T - p.h - 0.01, k2 = key(nx, ny);
        if (!seen.has(k2)) { seen.set(k2, 1); queue.push([nx, ny]); maxX = Math.max(maxX, nx); }
      }
    }));
  }
  function reset(x, y, vx) { p.x = x; p.y = y; p.vx = vx || 0; p.vy = 0; p.onGround = true; p.coyote = 0.1; p.jumpBuf = 0; p.airJumps = 1; p.standingOn = null; p.dashT = 0; p.dead = false; p.invuln = 0; p.stun = 0; p.climbing = false; p.grabCd = 0; p.popT = 0; p.warpCd = 0; }
  function resetHang(x, y) { reset(x, y, 0); p.onGround = false; p.coyote = 0; p.climbing = true; }
  function step(l, r, j, jp, gl, u, d, jo) { inp.left = l; inp.right = r; inp.jump = j; inp.jumpPressed = jp; inp.glide = gl; inp.up = !!u; inp.down = !!d; inp.jumpOff = !!jo; VG.Player.update(p, DT, inp, lv); touch(); }
  function landed() { return p.onGround && Math.abs(p.vy) < 1 && !p.climbing; }
  function climbHere() { return Col.climbAt(lv, Math.floor((p.x + p.w / 2) / T), Math.floor((p.y + p.h * 0.5) / T)); }
  function addHang(x, y) { const k = Math.round(x / 4) + '_' + Math.round(y / 3); if (!hseen.has(k)) { hseen.add(k); hq.push([x, y]); } }
  function settle() {   // ohne Eingabe ausrollen/fallen bis zur Landung
    for (let f = 0; f < 320; f++) {
      step(false, false, false, false, false, false, false, false);
      if (p.y > lv.pxH + 80 || p.x < -40 || p.x > W + 40) return;
      if (landed()) { add(p.x, p.y); return; }
    }
  }
  add(p.x, p.y);
  const HOLDS = [5, 12, 22, 70, 400], DJF = [8, 14, 20, 26, 34], SW = hasWind ? [26, 50, 80, 120] : [26];
  let n = 0;
  while ((queue.length || hq.length) && n++ < 60000) {
    if (!queue.length) {
      // ---- Klettern: von einem Haengepunkt aus hoch/runter/seitlich und abspringen ----
      const [hx, hy] = hq.shift();
      for (const dir of [-1, 1]) {   // senkrecht
        resetHang(hx, hy);
        for (let f = 0; f < 260; f++) {
          step(false, false, false, false, false, dir < 0, dir > 0, false);
          if (!p.climbing) { settle(); break; }
          if (f % 4 === 3) addHang(p.x, p.y);
        }
      }
      for (const d of [-1, 1]) {   // seitlich
        resetHang(hx, hy);
        for (let f = 0; f < 60; f++) {
          step(d < 0, d > 0, false, false, false, false, false, false);
          if (!p.climbing) { settle(); break; }
          if (f % 4 === 3) addHang(p.x, p.y);
        }
      }
      for (const d1 of [-1, 0, 1]) for (const hold of [6, 14, 30, 70]) for (const d2 of (d1 === 0 ? [0] : [d1, 0])) {   // abspringen
        resetHang(hx, hy);
        for (let f = 0; f < 400; f++) {
          const d = f < 26 ? d1 : d2;
          step(d < 0, d > 0, f < hold, false, false, false, false, f === 0);
          if (p.y > lv.pxH + 80 || p.x < -40 || p.x > W + 40) break;
          if (f > 3 && landed()) { add(p.x, p.y); break; }
          if (f > 20 && hasClimb && climbHere()) addHang(p.x, p.y);
        }
      }
      continue;
    }
    const [sx, sy] = queue.shift();
    if (hasClimb) { reset(sx, sy, 0); if (climbHere()) addHang(sx, sy); }
    // Laufen
    for (const d of [-1, 1]) {
      reset(sx, sy, 0); let f = 0, fell = false;
      for (; f < 700; f++) {
        step(d < 0, d > 0, false, false, false, false, false, false);
        if (p.y > lv.pxH + 80) break;
        if (hasClimb && climbHere()) addHang(p.x, p.y);
        if (!p.onGround) { fell = true; continue; }
        if (fell) { if (landed()) { add(p.x, p.y); } break; }
        if (f % 5 === 0) add(p.x, p.y);
        if (Math.abs(p.vx) < 1 && f > 3) { add(p.x, p.y); break; }
      }
    }
    // Spruenge
    for (const d1 of [-1, 0, 1]) for (const run of [0, 1]) {
      if (d1 === 0 && run) continue;
      for (const hold of HOLDS) for (const d2 of (d1 === 0 ? [0] : [d1, 0])) for (const sw of SW) for (const dj of (set.dj ? DJF : [-1])) for (const gl of (set.glide ? [false, true] : [false])) {
        if (sw !== 26 && (d1 === 0 || d2 === d1)) continue;   // Wechselzeitpunkt nur sinnvoll, wenn die Richtung wechselt
        reset(sx, sy, run ? d1 * P.runSpeed : 0);
        let ok = false;
        for (let f = 0; f < 520; f++) {
          const d = f < sw ? d1 : d2;
          if (dj >= 0 && f === dj) VG.Player.tryDoubleJump(p);
          step(d < 0, d > 0, f < hold, f === 0, gl && f > 12 && p.vy > 0, false, false, false);
          if (p.y > lv.pxH + 80 || p.x < -40 || p.x > W + 40) break;
          if (f > 2 && landed()) { ok = true; break; }
          if (f > 6 && hasClimb && climbHere()) addHang(p.x, p.y);
        }
        if (ok) add(p.x, p.y);
      }
    }
  }
  return { goal, found, states: seen.size, items, maxX, newOpen };
}

// Mit Toren: Durchgaenge wiederholen, bis keine neuen Tore mehr aufgehen (Schluessel/Druckplatten muessen erreichbar sein).
function analyzeAll(id, set) {
  const opened = new Set(); let r, rounds = 0;
  do {
    r = analyze(id, set, opened); rounds++;
    const add = [...r.newOpen].filter(g => !opened.has(g)); if (!add.length) break;
    add.forEach(g => opened.add(g));
  } while (rounds < 6);
  r.opened = opened; return r;
}

// Regel: In jedem Level muss ALLES (Ziel, Edelsteine, Herzen, Mondsteine, Begleiter) mit genau der Faehigkeit erreichbar sein,
// die das Level auf der Karte verlangt (Level 11-13: Doppelsprung / Gleiten / Rammstoss), alle anderen Level ganz ohne Faehigkeit.
const LEVEL_SET = { 'level-011': 1, 'level-012': 2, 'level-013': 3 };
function main() {
  const ids = process.argv.length > 2 ? process.argv.slice(2) : VG.levelList;
  let bad = 0;
  ids.forEach(id => {
    const t0 = Date.now(), set = SETS[LEVEL_SET[id] || 0], r = analyzeAll(id, set);
    const all = r.items.filter(i => i.type !== 'coin'), missing = all.filter(i => !r.found.has(i.key));
    const coinsAll = r.items.filter(i => i.type === 'coin'), coinsOk = coinsAll.filter(i => r.found.has(i.key)).length;
    let note = '';
    if (LEVEL_SET[id]) { const r0 = analyzeAll(id, SETS[0]); note = r0.goal ? '  (ACHTUNG: Ziel auch OHNE Faehigkeit erreichbar)' : '  (Gating ok: ohne Faehigkeit nicht schaffbar)'; if (r0.goal) bad++; }
    // Tore: jedes Tor braucht einen erreichbaren Schluessel oder eine Druckplatte
    const lv = VG.LevelManager.build(id), gateIds = Object.keys(lv.gates), unopened = gateIds.filter(g => !r.opened.has(g));
    const ok = r.goal && !missing.length && coinsOk === coinsAll.length && !unopened.length;
    if (!ok) bad++;
    if (!r.goal) console.log('    kommt bis Tile x=' + Math.floor(r.maxX / T));
    console.log(id, '[' + (ok ? 'ok' : 'PROBLEM') + ']', 'Faehigkeit: ' + set.name, 'Ziel ' + (r.goal ? 'ja' : 'NEIN'), 'Items ' + (all.length - missing.length) + '/' + all.length, 'Muenzen ' + coinsOk + '/' + coinsAll.length,
      gateIds.length ? 'Tore ' + (gateIds.length - unopened.length) + '/' + gateIds.length : '', ((Date.now() - t0) / 1000).toFixed(1) + 's' + note);
    if (unopened.length) console.log('    TORE NICHT OEFFNBAR:', unopened.join(' '));
    if (missing.length) console.log('    NICHT ERREICHBAR:', missing.map(i => i.key).join('  '), '  Muenzen fehlen:', coinsAll.filter(i => !r.found.has(i.key)).map(i => i.key).slice(0, 12).join(' '));
    else if (coinsOk < coinsAll.length) console.log('    Muenzen nicht erreichbar:', coinsAll.filter(i => !r.found.has(i.key)).map(i => i.key).join(' '));
  });
  console.log(bad ? 'PROBLEME: ' + bad : 'ALLE OK');
  process.exitCode = bad ? 1 : 0;
}
main();
