// Musik + Effekte per WebAudio (offline, ohne Dateien). Startet erst nach der ersten Berührung/Taste (Browser-Regel).
VG.Audio = (function () {
  var cfg = VG.config.audio, ctx = null, master, musicGain, sfxGain, noiseBuf;
  var muted = false, wanted = null, current = null, timer = null, step = 0, nextT = 0, pat = null, cache = {};

  function ensure() {
    if (ctx) return true;
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    try { ctx = new AC(); } catch (e) { ctx = null; return false; }
    master = ctx.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ctx.destination);
    musicGain = ctx.createGain(); musicGain.gain.value = cfg.musicVolume; musicGain.connect(master);
    sfxGain = ctx.createGain(); sfxGain.gain.value = cfg.sfxVolume; sfxGain.connect(master);
    var len = Math.floor(ctx.sampleRate * 0.5); noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = noiseBuf.getChannelData(0); for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return true;
  }
  function unlock() {
    if (!ensure()) return;
    if (ctx.state === 'suspended') { var p = ctx.resume(); if (p && p.then) p.then(startWanted); } else startWanted();
  }
  function startWanted() { if (wanted && current !== wanted && ctx && ctx.state === 'running') start(wanted); }
  function freq(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  function tone(f, t, dur, type, vol, dest) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || musicGain); o.start(t); o.stop(t + dur + 0.03);
  }
  function slide(t, f0, f1, dur, type, vol) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(sfxGain); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(t, dur, vol, hp, dest) {
    var s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    s.buffer = noiseBuf; f.type = 'highpass'; f.frequency.value = hp;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest || musicGain); s.start(t); s.stop(t + dur + 0.02);
  }

  // ---- Musik: Stücke aus data/music.js (Akkord-Raster + Melodie-Notation, 16 Schritte pro Takt) ----
  // Klang wie ein 8-Bit-Mario-Soundtrack: Pulswellen (12,5 / 25 / 50 %), Dreieck-Bass, Rauschen-Schlagzeug,
  // dazu zwei "orchestrale" Zutaten: Echo auf der Melodie und ein weicher Chor-Pad (verstimmte Sägezähne).
  var NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  var CHORD = { m: [0, 3, 7], M: [0, 4, 7], '5': [0, 7, 12], '7': [0, 4, 7, 10], m7: [0, 3, 7, 10], dim: [0, 3, 6] };
  var waves = {}, echoIn = null, echoDelay = null;
  function midiOf(tok) {
    var m = /^([A-G])([#b]?)(-?\d)$/.exec(tok); if (!m) return null;
    return 12 * (parseInt(m[3], 10) + 1) + NOTE[m[1]] + (m[2] === '#' ? 1 : (m[2] === 'b' ? -1 : 0));
  }
  function parseMel(str) {   // 'D5:2 F5:2 R:4 | ...'  (Zahl = Laenge in 16teln, R = Pause)
    var out = [], t = 0;
    String(str || '').replace(/\|/g, ' ').split(/\s+/).forEach(function (tk) {
      if (!tk) return; var p = tk.split(':'), len = parseInt(p[1] || '2', 10);
      if (p[0] !== 'R') { var m = midiOf(p[0]); if (m !== null) out.push({ t: t, m: m, len: len }); }
      t += len;
    });
    return out;
  }
  function pulseWave(duty) {
    if (waves[duty]) return waves[duty];
    var N = 48, re = new Float32Array(N), im = new Float32Array(N);
    for (var n = 1; n < N; n++) { var k = 2 / (n * Math.PI), a = n * Math.PI * duty; re[n] = k * Math.sin(a) * Math.cos(a); im[n] = k * Math.sin(a) * Math.sin(a); }
    return (waves[duty] = ctx.createPeriodicWave(re, im));
  }
  function ensureEcho() {
    if (echoIn || !ctx) return;
    echoIn = ctx.createGain(); echoDelay = ctx.createDelay(1.0); echoDelay.delayTime.value = 0.3;
    var fb = ctx.createGain(); fb.gain.value = 0.34; var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600;
    echoIn.connect(echoDelay); echoDelay.connect(lp); lp.connect(fb); fb.connect(echoDelay); lp.connect(musicGain);
  }
  function voice(duty, m, t, dur, vol, echo, vib) {
    var o = ctx.createOscillator(), g = ctx.createGain(); o.setPeriodicWave(pulseWave(duty)); o.frequency.setValueAtTime(freq(m), t);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.setValueAtTime(vol * 0.8, t + Math.min(dur * 0.5, 0.25)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    if (vib && dur > 0.3) { var l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 5.2; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(14, t + 0.25); l.connect(lg); lg.connect(o.detune); l.start(t); l.stop(t + dur + 0.05); }
    o.connect(g); g.connect(musicGain); if (echo && echoIn) { var s = ctx.createGain(); s.gain.value = echo; g.connect(s); s.connect(echoIn); }
    o.start(t); o.stop(t + dur + 0.05);
  }
  function pluck(m, t, dur, vol, echo) {   // Laute / Harfe: Dreieck + kurzer Anschlag
    var o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(freq(m), t);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(musicGain); if (echo && echoIn) { var s = ctx.createGain(); s.gain.value = echo; g.connect(s); s.connect(echoIn); }
    o.start(t); o.stop(t + dur + 0.03);
  }
  function chorus(ms, t, dur, vol) {   // weicher "Chor": verstimmte Saegezaehne, Tiefpass, langsames An-/Abschwellen
    var g = ctx.createGain(), f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1000; f.Q.value = 0.5;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.45, dur * 0.4)); g.gain.setValueAtTime(vol, t + dur * 0.7); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    ms.forEach(function (m) { [-8, 8].forEach(function (c) { var o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = freq(m); o.detune.value = c; o.connect(f); o.start(t); o.stop(t + dur + 0.05); }); });
    f.connect(g); g.connect(musicGain);
  }
  function snare(t, vol) { noise(t, 0.12, vol, 1700); tone(190, t, 0.07, 'triangle', vol * 0.6); }
  function build(id) {
    var d = VG.data.music[id]; if (!d || !d.bars) return null;
    var total = d.bars * 16, by = [], b, i; for (i = 0; i < total; i++) by.push([]);
    function add(t, e) { if (t >= 0 && t < total) by[t].push(e); }
    parseMel(d.lead).forEach(function (n) { add(n.t, { v: 'lead', m: n.m, len: n.len }); });
    if (d.lead2) parseMel(d.lead2).forEach(function (n) { add(n.t, { v: 'lead2', m: n.m, len: n.len }); });
    for (b = 0; b < d.bars; b++) {
      var ch = d.chords[b % d.chords.length], root = midiOf(ch[0]), tones = (CHORD[ch[1]] || CHORD.m).map(function (x) { return root + x; }), o = b * 16, k;
      var fifth = root + 7;
      if (d.bass === 'bounce') { var pat8 = [root, root + 12, root, root + 12, fifth, root + 12, fifth, root + 12]; for (k = 0; k < 8; k++) add(o + k * 2, { v: 'bass', m: pat8[k], len: 2 }); }
      else if (d.bass === 'drive') { for (k = 0; k < 8; k++) add(o + k * 2, { v: 'bass', m: k % 4 === 3 ? fifth : root, len: 2, acc: k % 2 === 0 }); }
      else if (d.bass === 'walk') { var w4 = [root, tones[1], fifth, tones[1]]; for (k = 0; k < 4; k++) add(o + k * 4, { v: 'bass', m: w4[k], len: 4, acc: k === 0 }); }
      else if (d.bass === 'gallop') { for (k = 0; k < 4; k++) { add(o + k * 4, { v: 'bass', m: root, len: 2, acc: true }); add(o + k * 4 + 2, { v: 'bass', m: k % 2 ? fifth : root + 12, len: 1 }); add(o + k * 4 + 3, { v: 'bass', m: root, len: 1 }); } }
      else if (d.bass === 'drone') { add(o, { v: 'bass', m: root, len: 14, acc: true }); add(o + 8, { v: 'bass', m: fifth - 12 + 12, len: 6 }); }
      else if (d.bass === 'sparse') { add(o, { v: 'bass', m: root, len: 8, acc: true }); add(o + 8, { v: 'bass', m: fifth, len: 8 }); }
      if (d.arp === 'lute') { var seq = [0, 1, 2, 1, 0, 1, 2, 1]; for (k = 0; k < 8; k++) add(o + k * 2, { v: 'arp', m: tones[seq[k] % tones.length] + 12, len: 2 }); }
      else if (d.arp === 'harp') { var sq = [0, 1, 2, 3, 2, 1, 0, 1]; for (k = 0; k < 16; k++) add(o + k, { v: 'arp', m: tones[sq[k % 8] % tones.length] + 12 + (sq[k % 8] === 3 ? 12 : 0), len: 1 }); }
      else if (d.arp === 'bell') { for (k = 0; k < 4; k++) add(o + k * 4, { v: 'arp', m: tones[[0, 2, 1, 2][k]] + 24, len: 4 }); }
      else if (d.arp === 'stab') { for (k = 0; k < 4; k++) if (k % 2) tones.forEach(function (m) { add(o + k * 4, { v: 'stab', m: m + 12, len: 2 }); }); }
      if (d.pad) add(o, { v: 'pad', ms: tones.map(function (m) { return m + (d.padOct || 0); }), len: 16 });
      var dp = (b === d.bars - 1 && d.fill) ? d.fill : d.drums;
      if (dp) for (k = 0; k < 16; k++) { var c = dp.charAt(k); if (c !== '.' && c !== ' ') add(o + k, { v: 'drum', c: c }); }
    }
    return { d: d, by: by, total: total, spb: 60 / d.bpm / 4 };
  }
  function playStep(i, t) {
    var p = pat, d = p.d, evs = p.by[i], spb = p.spb;
    for (var j = 0; j < evs.length; j++) {
      var e = evs[j], dur = e.len * spb;
      switch (e.v) {
        case 'lead': voice(d.duty || 0.25, e.m, t, dur * 0.92, d.leadVol || 0.2, d.echo || 0, true); break;
        case 'lead2': voice(0.5, e.m, t, dur * 0.9, (d.leadVol || 0.2) * 0.5, d.echo || 0, true); break;
        case 'bass': tone(freq(e.m - 12 + (d.bassShift || 0)), t, dur * (d.bass === 'drone' ? 1 : 0.9), 'triangle', e.acc ? 0.55 : 0.38); break;
        case 'arp': pluck(e.m, t, Math.max(dur * 1.6, 0.14), d.arpVol || 0.12, d.echo || 0); break;
        case 'stab': voice(0.25, e.m, t, dur * 0.6, 0.06, 0, false); break;
        case 'pad': chorus(e.ms, t, dur, d.padVol || 0.035); break;
        case 'drum':
          if (e.c === 'k') slide2(t); else if (e.c === 's') snare(t, 0.32); else if (e.c === 'h') noise(t, 0.03, 0.1, 7000);
          else if (e.c === 'o') noise(t, 0.12, 0.1, 6000); else if (e.c === 't') { tone(120, t, 0.18, 'triangle', 0.5); }
          else if (e.c === 'c') { noise(t, 0.6, 0.18, 3000); }
          break;
      }
    }
  }
  function slide2(t) { // Bassdrum
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.1);
    g.gain.setValueAtTime(0.7, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    o.connect(g); g.connect(musicGain); o.start(t); o.stop(t + 0.14);
  }
  function sched() {
    if (!ctx || !pat) return;
    if (nextT < ctx.currentTime - 0.5) nextT = ctx.currentTime + 0.05;
    while (nextT < ctx.currentTime + 0.15) { playStep(step, nextT); nextT += pat.spb; step = (step + 1) % pat.total; }
  }
  function start(id) {
    stop(); pat = cache[id] || (cache[id] = build(id)); if (!pat) return;
    ensureEcho(); if (echoDelay) echoDelay.delayTime.value = pat.spb * 3;   // punktierte Achtel
    current = id; step = 0; nextT = ctx.currentTime + 0.08; timer = setInterval(sched, 25);
  }
  function stop() { if (timer) clearInterval(timer); timer = null; current = null; }
  function play(id) {
    wanted = id; if (current === id) return;
    if (!ensure()) return;
    if (ctx.state === 'running') start(id);
  }

  // ---- Effekte ----
  function notes(list, wave, vol) {
    if (!ctx) return; var t = ctx.currentTime + 0.02;
    list.forEach(function (n) { tone(freq(n[0]), t, n[1] * 1.3, wave || 'square', vol || 0.3, sfxGain); t += n[1]; });
  }
  var SFX = {
    jump:    function (t) { slide(t, 300, 640, 0.16, 'square', 0.25); },
    ability: function (t) { slide(t, 500, 1100, 0.2, 'triangle', 0.35); },
    coin:    function (t) { tone(988, t, 0.07, 'square', 0.25, sfxGain); tone(1319, t + 0.06, 0.14, 'square', 0.25, sfxGain); },
    gem:     function (t) { tone(1175, t, 0.08, 'triangle', 0.4, sfxGain); tone(1568, t + 0.07, 0.08, 'triangle', 0.4, sfxGain); tone(2093, t + 0.14, 0.2, 'triangle', 0.4, sfxGain); },
    heal:    function (t) { tone(660, t, 0.1, 'triangle', 0.4, sfxGain); tone(880, t + 0.09, 0.18, 'triangle', 0.4, sfxGain); },
    stomp:   function (t) { slide(t, 380, 90, 0.12, 'square', 0.3); },
    hurt:    function (t) { slide(t, 260, 70, 0.3, 'sawtooth', 0.3); noise(t, 0.15, 0.3, 600, sfxGain); },
    dash:    function (t) { noise(t, 0.22, 0.4, 900, sfxGain); },
    check:   function (t) { tone(784, t, 0.1, 'square', 0.2, sfxGain); tone(1047, t + 0.1, 0.2, 'square', 0.2, sfxGain); },
    spring:  function (t) { slide(t, 220, 880, 0.25, 'square', 0.28); tone(1320, t + 0.12, 0.12, 'triangle', 0.25, sfxGain); },
    moon:    function (t) { [880, 1175, 1480, 1760, 2349].forEach(function (f, i) { tone(f, t + i * 0.07, 0.35, 'triangle', 0.32, sfxGain); }); },
    secret:  function (t) { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, t + i * 0.06, 0.16, 'square', 0.16, sfxGain); }); },
    smash:   function (t) { noise(t, 0.25, 0.5, 300, sfxGain); slide(t, 160, 50, 0.2, 'square', 0.3); },
    crumble: function (t) { noise(t, 0.12, 0.3, 500, sfxGain); tone(140, t, 0.1, 'square', 0.15, sfxGain); },
    gate:    function (t) { slide(t, 140, 90, 0.35, 'sawtooth', 0.22); tone(523, t + 0.3, 0.12, 'square', 0.18, sfxGain); tone(784, t + 0.38, 0.2, 'square', 0.18, sfxGain); },
    plate:   function (t) { tone(196, t, 0.08, 'square', 0.3, sfxGain); tone(262, t + 0.07, 0.12, 'square', 0.25, sfxGain); },
    key:     function (t) { tone(1319, t, 0.07, 'triangle', 0.35, sfxGain); tone(1760, t + 0.06, 0.07, 'triangle', 0.35, sfxGain); tone(1319, t + 0.12, 0.07, 'triangle', 0.35, sfxGain); tone(1760, t + 0.18, 0.2, 'triangle', 0.35, sfxGain); },
    splash:  function (t) { noise(t, 0.18, 0.28, 1800, sfxGain); slide(t, 700, 300, 0.12, 'triangle', 0.18); },
    bump:    function (t) { tone(220, t, 0.06, 'square', 0.3, sfxGain); tone(330, t + 0.05, 0.1, 'square', 0.22, sfxGain); },
    warp:    function (t) { slide(t, 900, 120, 0.3, 'triangle', 0.35); slide(t + 0.3, 200, 800, 0.2, 'triangle', 0.3); }
  };
  function sfx(name) { if (!ctx || muted || ctx.state !== 'running') return; var f = SFX[name]; if (f) f(ctx.currentTime); }
  var JINGLES = {
    clear:     [[72, .12], [76, .12], [79, .12], [84, .3], [79, .1], [84, .4]],
    companion: [[67, .1], [71, .1], [74, .1], [79, .12], [74, .1], [79, .1], [83, .1], [86, .45]]
  };
  function jingle(name) { if (muted || !ctx || ctx.state !== 'running') return; notes(JINGLES[name] || [], 'square', 0.3); }

  function setVolumes(m, s) { cfg.musicVolume = 0.2 * (m / 50); cfg.sfxVolume = 0.35 * (s / 50); if (musicGain) musicGain.gain.value = cfg.musicVolume; if (sfxGain) sfxGain.gain.value = cfg.sfxVolume; }
  function setMuted(b) { muted = !!b; if (master) master.gain.value = muted ? 0 : 1; }
  document.addEventListener('visibilitychange', function () {
    if (!ctx) return;
    if (document.hidden) { if (ctx.suspend) ctx.suspend(); } else if (ctx.resume) ctx.resume();
  });
  return { setVolumes: setVolumes, unlock: unlock, play: play, stop: stop, sfx: sfx, jingle: jingle, setMuted: setMuted, isMuted: function () { return muted; } };
})();
