#!/usr/bin/env node
// Prueft alle Level mit der ECHTEN Spielphysik (core/physics.js, core/player.js):
// Breitensuche ueber Stand-Positionen, Sprung-Varianten (Richtung, Haltedauer, Anlauf), optional Doppelsprung/Gleiten/Rammstoss.
// Meldet: ist das Ziel erreichbar? Welche Edelsteine/Items sind mit welcher Faehigkeit erreichbar?
// Aufruf im Projektordner:  node tools/validate_levels.js [level-001 ...]
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const ctx = { window: {}, console, Math, Date, Uint8Array, Int16Array, Object, Array, JSON, Promise };
ctx.window = ctx; vm.createContext(ctx);
function load(f) { vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f }); }
['core/namespace.js', 'config/game-settings.js'].forEach(load);
vm.runInContext('MB.Save = { data: { upgrades: { maxHp: 0 }, creatures: [], world: { levels: {}, revealed: [], levelSeeds: {} } }, save: function () {} };', ctx);
['core/collision.js', 'core/physics.js', 'core/player.js', 'data/items.js', 'data/enemies.js', 'core/enemy.js', 'core/level-manager.js'].forEach(load);
const MB = ctx.MB, T = 32, P = MB.config.game.physics, DT = 1 / 60;
vm.runInContext(fs.readFileSync(path.join(ROOT, 'levels/level-list.js'), 'utf8'), ctx);
MB.levelList.forEach(id => load('levels/' + id + '.js'));

const SETS = [
  { name: 'ohne', dj: false, glide: false, dash: false },
  { name: 'Doppelsprung', dj: true, glide: false, dash: false },
  { name: 'Gleiten', dj: false, glide: true, dash: false },
  { name: 'Rammstoss', dj: false, glide: false, dash: true },
  { name: 'alle', dj: true, glide: true, dash: true }
];

function prepare(id, set) {
  const lv = MB.LevelManager.build(id), w = lv.width;
  lv.spikes.forEach(s => { for (let i = 0; i < s.n; i++) if (!lv.grid[s.ty * w + s.tx + i]) lv.grid[s.ty * w + s.tx + i] = 1; });
  lv.movers.forEach(m => {   // Plattformen als One-Way-Spur ueber den ganzen Weg
    for (let sx = 0; sx <= 1.0001; sx += 0.02) for (let sy = 0; sy <= 1.0001; sy += 0.02) {
      if ((m.rx === 0 && sx > 0) || (m.ry === 0 && sy > 0)) continue;
      const x0 = m.x0 + m.rx * sx, y = m.y0 + m.ry * sy, ty = Math.floor(y / T);
      for (let tx = Math.floor(x0 / T); tx <= Math.floor((x0 + m.w - 1) / T); tx++) if (ty >= 0 && ty < lv.height && !lv.grid[ty * w + tx]) lv.grid[ty * w + tx] = 2;
    }
  });
  lv.movers = [];
  if (set.dash) for (let i = 0; i < lv.grid.length; i++) if (lv.grid[i] === 3 || lv.grid[i] === 6) lv.grid[i] = 0;
  return lv;
}

function analyze(id, set) {
  const lv = prepare(id, set), W = lv.pxW;
  const found = new Set(), items = lv.items.filter(i => i.type !== 'coin').concat(lv.items.filter(i => i.type === 'coin'));
  let goal = false;
  const p = MB.Player.create(lv.spawn.tx, lv.spawn.ty), inp = { left: false, right: false, jump: false, jumpPressed: false, glide: false };
  const seen = new Map(), queue = [];
  const key = (x, y) => Math.round(x / 12) + '_' + Math.round(y);
  function touch() {
    if (!goal && p.x < lv.goal.hit.x + lv.goal.hit.w && p.x + p.w > lv.goal.hit.x && p.y < lv.goal.hit.y + lv.goal.hit.h && p.y + p.h > lv.goal.hit.y) goal = true;
    const cx = p.x + p.w / 2, cy = p.y + p.h / 2;
    for (let i = 0; i < items.length; i++) { const it = items[i]; if (!found.has(it.key) && Math.abs(it.x - cx) < it.r + p.w / 2 && Math.abs(it.y - cy) < it.r + p.h / 2) found.add(it.key); }
  }
  let maxX = 0;
  function add(x, y) { maxX = Math.max(maxX, x); const k = key(x, y); if (!seen.has(k)) { seen.set(k, 1); queue.push([x, y]); } }
  function reset(x, y, vx) { p.x = x; p.y = y; p.vx = vx || 0; p.vy = 0; p.onGround = true; p.coyote = 0.1; p.jumpBuf = 0; p.airJumps = 1; p.standingOn = null; p.dashT = 0; p.dead = false; p.invuln = 0; p.stun = 0; }
  function step(l, r, j, jp, gl) { inp.left = l; inp.right = r; inp.jump = j; inp.jumpPressed = jp; inp.glide = gl; MB.Player.update(p, DT, inp, lv); touch(); }
  function landed() { return p.onGround && Math.abs(p.vy) < 1; }
  add(p.x, p.y);
  const HOLDS = [5, 12, 22, 70, 400], DJF = [8, 14, 20, 26, 34];
  let n = 0;
  while (queue.length && n++ < 40000) {
    const [sx, sy] = queue.shift();
    // Laufen
    for (const d of [-1, 1]) {
      reset(sx, sy, 0); let f = 0, fell = false;
      for (; f < 700; f++) {
        step(d < 0, d > 0, false, false, false);
        if (p.y > lv.pxH + 80) break;
        if (!p.onGround) { fell = true; continue; }
        if (fell) { if (landed()) { add(p.x, p.y); } break; }
        if (f % 5 === 0) add(p.x, p.y);
        if (Math.abs(p.vx) < 1 && f > 3) { add(p.x, p.y); break; }
      }
    }
    // Spruenge
    for (const d1 of [-1, 0, 1]) for (const run of [0, 1]) {
      if (d1 === 0 && run) continue;
      for (const hold of HOLDS) for (const d2 of (d1 === 0 ? [0] : [d1, 0])) for (const dj of (set.dj ? DJF : [-1])) for (const gl of (set.glide ? [false, true] : [false])) {
        reset(sx, sy, run ? d1 * P.runSpeed : 0);
        let ok = false;
        for (let f = 0; f < 520; f++) {
          const d = f < 26 ? d1 : d2;
          if (dj >= 0 && f === dj) MB.Player.tryDoubleJump(p);
          step(d < 0, d > 0, f < hold, f === 0, gl && f > 12 && p.vy > 0);
          if (p.y > lv.pxH + 80 || p.x < -40 || p.x > W + 40) break;
          if (f > 2 && landed()) { ok = true; break; }
        }
        if (ok) add(p.x, p.y);
      }
    }
  }
  return { goal, found, states: seen.size, items, maxX };
}

// Regel: In jedem Level muss ALLES (Ziel, Edelsteine, Herzen, Mondsteine, Begleiter) mit genau der Faehigkeit erreichbar sein,
// die das Level auf der Karte verlangt (Level 11-13: Doppelsprung / Gleiten / Rammstoss), alle anderen Level ganz ohne Faehigkeit.
const LEVEL_SET = { 'level-011': 1, 'level-012': 2, 'level-013': 3 };
function main() {
  const ids = process.argv.length > 2 ? process.argv.slice(2) : MB.levelList;
  let bad = 0;
  ids.forEach(id => {
    const t0 = Date.now(), set = SETS[LEVEL_SET[id] || 0], r = analyze(id, set);
    const all = r.items.filter(i => i.type !== 'coin'), missing = all.filter(i => !r.found.has(i.key));
    const coinsAll = r.items.filter(i => i.type === 'coin'), coinsOk = coinsAll.filter(i => r.found.has(i.key)).length;
    let note = '';
    if (LEVEL_SET[id]) { const r0 = analyze(id, SETS[0]); note = r0.goal ? '  (ACHTUNG: Ziel auch OHNE Faehigkeit erreichbar)' : '  (Gating ok: ohne Faehigkeit nicht schaffbar)'; if (r0.goal) bad++; }
    const ok = r.goal && !missing.length && coinsOk === coinsAll.length;
    if (!ok) bad++;
    if (!r.goal) console.log('    kommt bis Tile x=' + Math.floor(r.maxX / T));
    console.log(id, '[' + (ok ? 'ok' : 'PROBLEM') + ']', 'Faehigkeit: ' + set.name, 'Ziel ' + (r.goal ? 'ja' : 'NEIN'), 'Items ' + (all.length - missing.length) + '/' + all.length, 'Muenzen ' + coinsOk + '/' + coinsAll.length, ((Date.now() - t0) / 1000).toFixed(1) + 's' + note);
    if (missing.length) console.log('    NICHT ERREICHBAR:', missing.map(i => i.key).join('  '), '  Muenzen fehlen:', coinsAll.filter(i => !r.found.has(i.key)).map(i => i.key).slice(0, 12).join(' '));
    else if (coinsOk < coinsAll.length) console.log('    Muenzen nicht erreichbar:', coinsAll.filter(i => !r.found.has(i.key)).map(i => i.key).join(' '));
  });
  console.log(bad ? 'PROBLEME: ' + bad : 'ALLE OK');
}
main();
