/* ==========================================================================
   ALMACENAMIENTO (LocalStorage)
   --------------------------------------------------------------------------
   Todo el progreso se guarda en UNA sola clave, como un objeto JSON:
   {
     schema, welcomed,
     opened:  { "1": "2026-12-01T08:00:00.000Z", ... },   casillas descubiertas
     claimed: { "3": "...fecha..." },                      regalos reclamados
     pending: { "4": "...fecha..." },                      WhatsApp abierto, falta confirmar
     extras:  { "quiz-15": true, ... },                    estados de juegos / revelaciones
     music:   { volume, muted, enabled }                   preferencias de música
   }
   Recuerda: esto NO es una medida de seguridad. Cualquiera puede modificar
   LocalStorage desde el navegador. Solo sirve para recordar el progreso.
   ========================================================================== */
(function () {
  'use strict';

  var C = window.ADVENT_CONFIG;
  var KEY = C.STORAGE_KEY;
  var SCHEMA = 1;

  function defaults() {
    return {
      schema: SCHEMA,
      welcomed: false,
      opened: {},
      claimed: {},
      pending: {},
      extras: {},
      music: { volume: C.MUSIC.DEFAULT_VOLUME, muted: false, enabled: true },
    };
  }

  function canUseStorage() {
    try {
      var t = '__adv_test__';
      window.localStorage.setItem(t, '1');
      window.localStorage.removeItem(t);
      return true;
    } catch (e) {
      return false;
    }
  }

  var persistent = canUseStorage();

  function isObj(v) { return v && typeof v === 'object' && !Array.isArray(v); }

  function read() {
    var base = defaults();
    if (!persistent) return base;
    try {
      var raw = window.localStorage.getItem(KEY);
      if (!raw) return base;
      var data = JSON.parse(raw);
      if (!isObj(data)) return base;
      return {
        schema: SCHEMA,
        welcomed: !!data.welcomed,
        opened: isObj(data.opened) ? data.opened : {},
        claimed: isObj(data.claimed) ? data.claimed : {},
        pending: isObj(data.pending) ? data.pending : {},
        extras: isObj(data.extras) ? data.extras : {},
        music: Object.assign(base.music, isObj(data.music) ? data.music : {}),
      };
    } catch (e) {
      return base;
    }
  }

  var state = read();

  function write() {
    if (!persistent) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      /* Almacenamiento lleno o bloqueado: seguimos funcionando en memoria. */
    }
  }

  function k(day) { return String(day); }
  function stamp() { return new Date().toISOString(); }

  var Store = {
    get persistent() { return persistent; },

    /* Bienvenida */
    get welcomed() { return !!state.welcomed; },
    setWelcomed: function () {
      if (!state.welcomed) { state.welcomed = true; write(); }
    },

    /* Casillas abiertas */
    isOpened: function (day) { return !!state.opened[k(day)]; },
    markOpened: function (day) {
      if (!state.opened[k(day)]) { state.opened[k(day)] = stamp(); write(); }
    },
    openedDays: function () { return Object.keys(state.opened).map(Number); },

    /* Reclamaciones */
    isClaimed: function (day) { return !!state.claimed[k(day)]; },
    claimedAt: function (day) { return state.claimed[k(day)] || null; },
    markClaimed: function (day) {
      state.claimed[k(day)] = stamp();
      delete state.pending[k(day)];
      write();
    },
    isPending: function (day) { return !!state.pending[k(day)]; },
    setPending: function (day) {
      if (state.claimed[k(day)]) return;
      state.pending[k(day)] = stamp();
      write();
    },
    clearPending: function (day) {
      delete state.pending[k(day)];
      write();
    },

    /* Estados adicionales (juegos, revelaciones…) */
    getExtra: function (key) { return state.extras[key]; },
    setExtra: function (key, value) { state.extras[key] = value; write(); },

    /* Música */
    getMusic: function () { return Object.assign({}, state.music); },
    setMusic: function (patch) { Object.assign(state.music, patch); write(); },

    /* Desarrollo */
    reset: function () {
      state = defaults();
      if (persistent) {
        try { window.localStorage.removeItem(KEY); } catch (e) { /* nada */ }
      }
    },
    snapshot: function () { return JSON.parse(JSON.stringify(state)); },
  };

  /* Si la web está abierta en dos pestañas, mantenerlas sincronizadas. */
  window.addEventListener('storage', function (e) {
    if (e.key !== KEY) return;
    state = read();
    document.dispatchEvent(new CustomEvent('advent:sync'));
  });

  window.AdventStore = Store;
})();
