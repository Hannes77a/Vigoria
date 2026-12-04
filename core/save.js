// Savegame. Speicher-Schicht: window.appStorage (Desktop-Rahmen), sonst localStorage (Browser/Handy).
// Alle Daten liegen unter EINEM Schlüssel; Fehlende Felder werden mit Defaults ergänzt (zukunftssicher).
VG.Save = (function () {
  var store = window.appStorage || {
    load: async function (k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } },
    save: async function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  };
  var KEY = 'vigoria_save_v1', data = null;
  var LEGACY_KEYS = ['monsterbound_save_v1'];   // alter Name des Spiels: Spielstände von früher werden beim ersten Start übernommen

  function defaults() {
    return {
      version: 3,
      unlockedLevels: [VG.config.progression.startLevel],
      unlockedBiomes: ['grassland'],
      creatures: [],                  // gefundene Begleiter (IDs)
      team: [null, null, null],       // aktuelles Team (3 Slots)
      materials: { coins: 0 },
      abilities: [],                  // freigeschaltete Fähigkeiten
      upgrades: { maxHp: 0 },         // dauerhafte Upgrades
      settings: { music: true, musicVol: 10, sfxVol: 15, dpadSize: 50, dpadX: 0, dpadY: 0, btnSize: 20, alpha: 10, dpadUp: true },
      world: { currentLevel: VG.config.progression.startLevel, currentNode: VG.config.progression.startLevel, revealed: [], levels: {} }
    };
  }
  function merge(base, src) {
    if (!src || typeof src !== 'object') return base;
    Object.keys(src).forEach(function (k) {
      if (base[k] && typeof base[k] === 'object' && !Array.isArray(base[k]) && src[k] && typeof src[k] === 'object') merge(base[k], src[k]);
      else base[k] = src[k];
    });
    return base;
  }
  data = defaults();
  var snap = null;   // Playtest: Spielstand wird eingefroren (nichts wird gespeichert), danach wiederhergestellt
  var api = {
    load: async function () {
      data = defaults();
      try {
        var raw = await store.load(KEY), migrated = false;
        for (var i = 0; !raw && i < LEGACY_KEYS.length; i++) { raw = await store.load(LEGACY_KEYS[i]); migrated = !!raw; }
        if (raw) { var oldVer = raw.version || 1; merge(data, raw); if (oldVer < 3) data.settings = defaults().settings; if (migrated) await store.save(KEY, data); }
      } catch (e) { console.warn('Save laden fehlgeschlagen', e); }
      return data;
    },
    save: function () { if (snap) return false; try { return store.save(KEY, data); } catch (e) { return false; } },   // sofort bei jeder Änderung
    beginPlaytest: function (team) {
      if (!snap) snap = JSON.stringify(data);
      data.team = [null, null, null]; data.abilities = [];
      team.forEach(function (id, i) { var c = VG.data.creatures[id]; if (c && i < 3) { data.team[i] = id; data.abilities.push(c.ability); } });
    },
    endPlaytest: function () { if (!snap) return; var st = data.settings; data = JSON.parse(snap); data.settings = st; snap = null; api.save(); if (VG.UI) VG.UI.updateSlots(); },
    reset: function () { data = defaults(); return api.save(); },
    hasProgress: function () { return Object.keys(data.world.levels).length > 0 || data.creatures.length > 0; },
    exportJSON: function () { return JSON.stringify(data); },
    importJSON: function (text) {
      try { var o = JSON.parse(text); if (!o || typeof o !== 'object' || !o.world) return false; data = merge(defaults(), o); api.save(); return true; } catch (e) { return false; }
    },
    loadKey: function (k) { return store.load(k); },
    saveKey: function (k, v) { return store.save(k, v); },
    levelRec: function (id) { return data.world.levels[id] || (data.world.levels[id] = { completed: false, bestTime: null, coins: 0, gems: [] }); }
  };
  Object.defineProperty(api, 'data', { get: function () { return data; } });
  return api;
})();
