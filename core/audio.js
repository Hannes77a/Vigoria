// Musik + Effekte per WebAudio (offline, ohne Dateien). Startet erst nach der ersten Berührung/Taste (Browser-Regel).
MB.Audio = (function () {
  var cfg = MB.config.audio, ctx = null, master, musicGain, sfxGain, noiseBuf;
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

  // ---- Stück aus Parametern erzeugen (deterministisch) ----
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function build(id) {
    var d = MB.data.music[id]; if (!d) return null;
    var r = rng(d.seed), sc = d.scale, n = sc.length, bars = d.prog.length * 2, bass = [], lead = [], harm = [], motifs = [], m, s, b;
    function deg(g) { return d.root + sc[((g % n) + n) % n] + 12 * Math.floor(g / n); }
    // 3 Melodie-Motive (3. Motiv beginnt in der Mitte der Skala für Kontrast)
    for (m = 0; m < 3; m++) {
      var mo = [], pos = m < 2 ? 0 : 4;
      for (s = 0; s < 8; s++) {
        if (s % 2 === 1 && r() < d.rest) { mo.push(null); continue; }
        pos = Math.max(-2, Math.min(9, pos + Math.floor(r() * 5) - 2)); mo.push(pos);
      }
      motifs.push(mo);
    }
    for (b = 0; b < bars; b++) {
      var cd = d.prog[b % d.prog.length];
      var mo2 = motifs[(b % 4 < 2) ? b % 2 : (b + (r() < 0.3 ? 1 : 0)) % 2];
      var mo3 = motifs[2];
      for (s = 0; s < 8; s++) {
        // Arpeggierter Bass: Grundton, Terz, Quinte, Oktave
        var bassNote = null;
        if (s === 0) bassNote = deg(cd) - 12;
        else if (s === 2) bassNote = deg(cd + 2) - 12;
        else if (s === 4) bassNote = deg(cd + 4) - 12;
        else if (s === 6) bassNote = deg(cd) - 24;
        bass.push(bassNote);
        var ln = mo2[s] === null ? null : deg(cd + mo2[s]) + 12;
        lead.push(ln);
        // Gegenstimme: 2 Skalenstufen tiefer als die Melodie
        var hn = null;
        if (ln !== null && mo3[s] !== null) hn = deg(cd + mo2[s] - 2) + 12;
        harm.push(hn);
      }
    }
    return { d: d, bass: bass, lead: lead, harm: harm, len: bars * 8, spb: 60 / d.bpm / 2 };
  }
  function playStep(i, t) {
    var p = pat, d = p.d, k = i % 8;
    var bassLen = k % 4 === 0 ? p.spb * 1.9 : p.spb * 0.85;
    if (p.bass[i] != null) tone(freq(p.bass[i]), t, bassLen, d.bassWave, k % 4 === 0 ? 0.52 : 0.35);
    if (p.lead[i] != null) tone(freq(p.lead[i]), t, p.spb * 1.35, d.leadWave, 0.2);
    if (p.harm && p.harm[i] != null) tone(freq(p.harm[i]), t, p.spb * 1.3, d.leadWave, d.harmony || 0.09);
    if (d.drums) {
      if (k === 0 || k === 4) slide2(t);
      if (k === 2 || k === 6) noise(t, 0.08, 0.3, 1800);
      if (k % 2 === 1) noise(t, 0.025, 0.1, 7000);
      // Synkope für mehr Energie
      if (k === 3 || k === 7) noise(t, 0.035, 0.12, 2800);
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
    while (nextT < ctx.currentTime + 0.15) { playStep(step, nextT); nextT += pat.spb; step = (step + 1) % pat.len; }
  }
  function start(id) {
    stop(); pat = cache[id] || (cache[id] = build(id)); if (!pat) return;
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
    smash:   function (t) { noise(t, 0.25, 0.5, 300, sfxGain); slide(t, 160, 50, 0.2, 'square', 0.3); }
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
