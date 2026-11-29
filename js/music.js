/* ==========================================================================
   MÚSICA DE FONDO
   --------------------------------------------------------------------------
   - Nunca suena hasta que hay una interacción (restricción de autoplay).
   - Volumen inicial 15 %, guardado en LocalStorage.
   - En iPhone, el volumen de <audio> no se puede cambiar por código, así que
     cuando la web está publicada (http/https) se usa Web Audio (GainNode)
     para que el 15 % sea real también en iOS.
   - Si el archivo no existe, el reproductor se oculta y todo sigue funcionando.
   - Se pausa sola mientras se reproduce un vídeo y vuelve después.
   ========================================================================== */
(function () {
  'use strict';

  var C = window.ADVENT_CONFIG;
  var S = window.AdventStore;
  var I = window.AdventIcons;

  var audio = null;
  var available = true;
  var graph = null;
  var graphTried = false;
  var fadeRaf = 0;
  var wantsPlaying = false;
  var suspendedBy = {};
  var resumeOnVisible = false;
  var el = {};

  var pref = S.getMusic();
  var volume = clamp(typeof pref.volume === 'number' ? pref.volume : C.MUSIC.DEFAULT_VOLUME);
  var muted = !!pref.muted;

  function clamp(v) { return Math.max(0, Math.min(1, Number(v) || 0)); }
  function target() { return muted ? 0 : volume; }

  /* ----------------------------- Audio graph ----------------------------- */
  function ensureGraph() {
    if (graphTried) return;
    graphTried = true;
    /* Con file:// Web Audio silenciaría el audio por seguridad: usamos <audio>. */
    if (location.protocol === 'file:') return;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      var ctx = new AC();
      var source = ctx.createMediaElementSource(audio);
      var gain = ctx.createGain();
      gain.gain.value = 0;
      source.connect(gain);
      gain.connect(ctx.destination);
      audio.volume = 1;
      graph = { ctx: ctx, gain: gain };
    } catch (e) {
      graph = null;
    }
  }

  function getLevel() {
    return graph ? graph.gain.gain.value : audio.volume;
  }
  function setLevel(v) {
    v = clamp(v);
    if (graph) graph.gain.gain.value = v;
    else audio.volume = v;
  }

  function fadeTo(to, ms, done) {
    cancelAnimationFrame(fadeRaf);
    var from = getLevel();
    var start = null;
    if (!ms) { setLevel(to); if (done) done(); return; }
    function step(t) {
      if (start === null) start = t;
      var p = Math.min(1, (t - start) / ms);
      setLevel(from + (to - from) * p);
      if (p < 1) fadeRaf = requestAnimationFrame(step);
      else if (done) done();
    }
    fadeRaf = requestAnimationFrame(step);
  }

  /* ------------------------------ Controles ------------------------------ */
  function play() {
    if (!available || !audio) return Promise.resolve(false);
    ensureGraph();
    if (graph && graph.ctx.state === 'suspended') {
      try { graph.ctx.resume(); } catch (e) { /* nada */ }
    }
    wantsPlaying = true;
    render();
    if (audio.paused) setLevel(0);
    var p;
    try { p = audio.play(); } catch (e) { p = Promise.reject(e); }
    return Promise.resolve(p).then(function () {
      fadeTo(target(), 1600);
      return true;
    }).catch(function () {
      wantsPlaying = false;
      render();
      if (audio.error) markMissing();
      return false;
    });
  }

  function pause(fast) {
    if (!audio) return;
    wantsPlaying = false;
    render();
    fadeTo(0, fast ? 150 : 450, function () {
      if (!wantsPlaying) audio.pause();
    });
  }

  function toggle() {
    if (wantsPlaying) {
      pause();
      S.setMusic({ enabled: false });
    } else {
      play().then(function (ok) { if (ok) S.setMusic({ enabled: true }); });
    }
  }

  function setVolume(v) {
    volume = clamp(v);
    if (volume > 0 && muted) muted = false;
    if (wantsPlaying) { cancelAnimationFrame(fadeRaf); setLevel(target()); }
    S.setMusic({ volume: volume, muted: muted });
    render();
  }

  function setMuted(m) {
    muted = !!m;
    if (wantsPlaying) fadeTo(target(), 200);
    S.setMusic({ muted: muted });
    render();
  }

  /** Pausa temporal (p. ej. mientras suena un vídeo). */
  function suspend(reason) {
    if (!wantsPlaying) return;
    suspendedBy[reason] = true;
    pause(true);
  }
  function resume(reason) {
    if (!suspendedBy[reason]) return;
    delete suspendedBy[reason];
    if (Object.keys(suspendedBy).length === 0) play();
  }

  /** Primera interacción del usuario: arranca si su preferencia es escuchar música. */
  function autostart() {
    if (!available || wantsPlaying) return;
    if (S.getMusic().enabled === false) return;
    play();
  }

  function markMissing() {
    available = false;
    wantsPlaying = false;
    if (el.root) el.root.hidden = true;
  }

  /* --------------------------------- UI --------------------------------- */
  function render() {
    if (!el.root) return;
    el.root.classList.toggle('is-playing', wantsPlaying);
    el.toggle.innerHTML = I.get(wantsPlaying ? 'pause' : 'play');
    el.toggle.setAttribute('aria-label', wantsPlaying ? 'Pausar música' : 'Reproducir música');
    el.toggle.setAttribute('aria-pressed', wantsPlaying ? 'true' : 'false');
    el.mute.innerHTML = I.get(muted || volume === 0 ? 'mute' : 'volume');
    el.mute.setAttribute('aria-pressed', muted ? 'true' : 'false');
    el.mute.setAttribute('aria-label', muted ? 'Activar sonido' : 'Silenciar música');
    var pct = Math.round(volume * 100);
    el.range.value = String(pct);
    el.range.style.setProperty('--p', pct + '%');
    el.value.textContent = muted ? 'Silencio' : pct + '%';
    el.root.classList.toggle('is-muted', muted);
  }

  function setPanel(open) {
    el.root.classList.toggle('is-expanded', open);
    el.more.setAttribute('aria-expanded', open ? 'true' : 'false');
    el.panel.setAttribute('aria-hidden', open ? 'false' : 'true');
  }

  function init() {
    el.root = document.getElementById('player');
    if (!el.root) return;
    el.toggle = document.getElementById('player-toggle');
    el.more = document.getElementById('player-more');
    el.panel = document.getElementById('player-panel');
    el.mute = document.getElementById('player-mute');
    el.range = document.getElementById('player-volume');
    el.value = document.getElementById('player-value');
    el.more.innerHTML = I.get('sliders');

    try {
      audio = new Audio();
    } catch (e) {
      markMissing();
      return;
    }
    audio.loop = true;
    audio.preload = 'metadata';
    audio.addEventListener('error', markMissing);
    audio.src = C.MUSIC.SRC;
    /* Si la carga se resolvió con error antes de enganchar el evento */
    if (audio.error) { markMissing(); return; }

    el.toggle.addEventListener('click', function (e) {
      e.stopPropagation();
      toggle();
    });
    el.more.addEventListener('click', function (e) {
      e.stopPropagation();
      setPanel(!el.root.classList.contains('is-expanded'));
    });
    el.mute.addEventListener('click', function () { setMuted(!muted); });
    el.range.addEventListener('input', function () { setVolume(Number(el.range.value) / 100); });
    document.addEventListener('click', function (e) {
      if (el.root.classList.contains('is-expanded') && !el.root.contains(e.target)) setPanel(false);
    });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        if (wantsPlaying) { resumeOnVisible = true; audio.pause(); }
      } else if (resumeOnVisible) {
        resumeOnVisible = false;
        if (wantsPlaying) play();
      }
    });

    el.root.hidden = false;
    render();
  }

  window.AdventMusic = {
    init: init,
    play: play,
    pause: pause,
    toggle: toggle,
    autostart: autostart,
    suspend: suspend,
    resume: resume,
    get available() { return available; },
    get playing() { return wantsPlaying; },
  };
})();
