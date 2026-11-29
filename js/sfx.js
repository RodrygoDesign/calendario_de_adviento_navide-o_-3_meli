/* ==========================================================================
   EFECTOS DE SONIDO
   --------------------------------------------------------------------------
   Todos los sonidos se generan en el momento con Web Audio: no hay archivos
   de audio, así que son 100 % originales y libres de derechos.
   - Timbre de celesta / caja de música (a juego con la música de fondo),
     arpa, madera y cascabeles, todo pasado por una reverb suave de sala.
   - No suenan hasta la primera interacción (restricción de los navegadores).
   - Se pueden apagar con el botón de la campanita (se recuerda la elección).
   - En iPhone respetan el modo silencio del móvil.
   ========================================================================== */
(function () {
  'use strict';

  var S = window.AdventStore;
  var I = window.AdventIcons;

  var ctx = null;
  var master = null;
  var noiseBuf = null;
  var enabled = S.getMusic().sfx !== false;
  var lastPlay = 0;
  var btn = null;

  var VOLUME = 0.42;
  var REVERB = 0.3;

  /* ------------------------------ Motor ------------------------------ */
  /** Respuesta de sala generada: ruido estéreo con caída exponencial. */
  function impulse(seconds, decay) {
    var len = Math.floor(ctx.sampleRate * seconds);
    var buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (var c = 0; c < 2; c++) {
      var d = buf.getChannelData(c);
      var lp = 0;
      for (var i = 0; i < len; i++) {
        var x = Math.random() * 2 - 1;
        lp += (x - lp) * (0.35 + 0.55 * (1 - i / len)); /* más oscuro al final */
        d[i] = lp * Math.pow(1 - i / len, decay);
      }
    }
    return buf;
  }

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) { /* nada */ } }
      return true;
    }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = VOLUME;
      /* Suaviza agudos ásperos y evita picos cuando se juntan varios sonidos. */
      var tone = ctx.createBiquadFilter();
      tone.type = 'lowpass';
      tone.frequency.value = 11000;
      var comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 12;
      comp.ratio.value = 4;
      comp.attack.value = 0.004;
      comp.release.value = 0.2;
      master.connect(tone);
      tone.connect(comp);
      /* Reverb de sala en paralelo */
      try {
        var verb = ctx.createConvolver();
        verb.buffer = impulse(2.4, 3.2);
        var wet = ctx.createGain();
        wet.gain.value = REVERB;
        master.connect(verb);
        verb.connect(wet);
        wet.connect(comp);
      } catch (e) { /* sin reverb */ }
      comp.connect(ctx.destination);
      var len = Math.floor(ctx.sampleRate * 1);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      var data = noiseBuf.getChannelData(0);
      for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    } catch (e) {
      ctx = null;
      return false;
    }
    return true;
  }

  /** Salida con panorama (si el navegador lo permite). */
  function out(pan) {
    if (!pan || !ctx.createStereoPanner) return master;
    var p = ctx.createStereoPanner();
    p.pan.value = Math.max(-1, Math.min(1, pan));
    p.connect(master);
    return p;
  }

  /** Envolvente: ataque y caída exponencial. */
  function env(t, attack, decay, peak, dest) {
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    g.connect(dest || master);
    return g;
  }

  function osc(type, freq, t, attack, decay, peak, glideTo, dest) {
    var o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t + attack + decay);
    o.connect(env(t, attack, decay, peak, dest));
    o.start(t);
    o.stop(t + attack + decay + 0.05);
  }

  /** Celesta / caja de música: fundamental cálida y parciales que se apagan antes. */
  function chime(freq, t, decay, peak, pan) {
    var dest = out(pan);
    osc('sine', freq, t, 0.002, decay, peak, null, dest);
    osc('sine', freq * 2, t, 0.002, decay * 0.55, peak * 0.3, null, dest);
    osc('sine', freq * 3, t, 0.002, decay * 0.32, peak * 0.09, null, dest);
    osc('sine', freq * 4.16, t, 0.001, decay * 0.2, peak * 0.05, null, dest);
    noise(t, 0.012, 'highpass', 6000, 0, peak * 0.12, 0.7, dest);
  }

  /** Arpa: cuerda pulsada con un filtro que se cierra. */
  function harp(freq, t, decay, peak, pan) {
    var dest = out(pan);
    var f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.Q.value = 0.8;
    f.frequency.setValueAtTime(freq * 7, t);
    f.frequency.exponentialRampToValueAtTime(freq * 1.6, t + decay);
    f.connect(dest);
    osc('triangle', freq, t, 0.003, decay, peak, null, f);
    osc('sine', freq * 2, t, 0.002, decay * 0.4, peak * 0.25, null, f);
  }

  /** Golpecito de madera (botones, aldabas). */
  function wood(freq, t, peak, pan) {
    var dest = out(pan);
    osc('sine', freq, t, 0.001, 0.07, peak, freq * 0.55, dest);
    osc('triangle', freq * 2.3, t, 0.001, 0.03, peak * 0.3, freq * 1.4, dest);
    noise(t, 0.025, 'bandpass', freq * 3, 0, peak * 0.35, 1.2, dest);
  }

  /** Ruido filtrado (papel, aire, cascabeles…). */
  function noise(t, dur, filterType, f1, f2, peak, q, dest) {
    var src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    var f = ctx.createBiquadFilter();
    f.type = filterType;
    f.Q.value = q || 1;
    f.frequency.setValueAtTime(f1, t);
    if (f2) f.frequency.exponentialRampToValueAtTime(f2, t + dur);
    src.connect(f);
    f.connect(env(t, Math.min(0.03, dur * 0.3), dur, peak, dest));
    src.start(t, Math.random() * 0.5);
    src.stop(t + dur + 0.1);
  }

  /** Soplo de aire que sube o baja. */
  function whoosh(t, dur, f1, f2, peak, pan) {
    var dest = out(pan);
    var src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    var f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 0.9;
    f.frequency.setValueAtTime(f1, t);
    f.frequency.exponentialRampToValueAtTime(f2, t + dur);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + dur * 0.45);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f);
    f.connect(g);
    g.connect(dest);
    src.start(t, Math.random() * 0.4);
    src.stop(t + dur + 0.05);
  }

  /** Acorde cálido de fondo (cuerdas suaves). */
  function warm(freqs, t, dur, peak) {
    freqs.forEach(function (fr, i) {
      var dest = out(i % 2 ? 0.3 : -0.3);
      var f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 1400;
      f.connect(dest);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + dur * 0.3);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      g.connect(f);
      [-6, 6].forEach(function (cents) {
        var o = ctx.createOscillator();
        o.type = 'sawtooth';
        o.frequency.value = fr;
        o.detune.value = cents;
        o.connect(g);
        o.start(t);
        o.stop(t + dur + 0.05);
      });
    });
  }

  /** Cascabeles: una «sacudida» de varios golpecitos metálicos. */
  function sleigh(t, peak, pan) {
    var dest = out(pan);
    for (var i = 0; i < 7; i++) {
      var tt = t + i * 0.022 + Math.random() * 0.012;
      var p = peak * (1 - i * 0.1);
      noise(tt, 0.07, 'highpass', 6500, 0, p * 0.6, 0.7, dest);
      osc('sine', 4200 + Math.random() * 3800, tt, 0.001, 0.09, p * 0.22, null, dest);
      osc('sine', 6800 + Math.random() * 2600, tt, 0.001, 0.05, p * 0.12, null, dest);
    }
  }

  /* Notas (Hz) */
  var N = {
    C4: 261.63, E4: 329.63, G4: 392, A4: 440, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880, B5: 987.77,
    C6: 1046.5, D6: 1174.66, E6: 1318.51, G6: 1567.98, A6: 1760, C7: 2093, E7: 2637.02,
  };
  var PENTA = [N.C6, N.D6, N.E6, N.G6, N.A6, N.C7];
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  /* ----------------------------- Sonidos ----------------------------- */
  var SOUNDS = {
    /* Toque suave para botones: un golpecito de madera con brillo */
    tap: function (t) {
      wood(760, t, 0.32);
      chime(N.E7, t + 0.01, 0.16, 0.025);
    },
    /* Cerrar una vista: aire que baja y dos notitas */
    close: function (t) {
      whoosh(t, 0.32, 2600, 500, 0.12);
      chime(N.G6, t + 0.02, 0.3, 0.05, 0.2);
      chime(N.C6, t + 0.11, 0.45, 0.05, -0.2);
    },
    /* Casilla todavía cerrada: dos toquecitos en la madera y el pestillo */
    locked: function (t) {
      wood(210, t, 0.6, -0.1);
      wood(190, t + 0.16, 0.5, 0.1);
      noise(t + 0.05, 0.04, 'bandpass', 3200, 0, 0.08, 4);
    },
    /* Las contraventanas se abren de par en par y entra la luz */
    door: function (t) {
      whoosh(t, 0.55, 320, 1700, 0.22);
      /* Crujido de bisagra: diente de sierra muy filtrado con vaivén */
      var f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = 1100;
      f.Q.value = 6;
      f.connect(master);
      var o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(95, t);
      o.frequency.linearRampToValueAtTime(140, t + 0.14);
      o.frequency.linearRampToValueAtTime(105, t + 0.3);
      o.connect(env(t, 0.03, 0.3, 0.05, f));
      o.start(t);
      o.stop(t + 0.4);
      wood(150, t + 0.3, 0.25);
      [N.C5, N.E5, N.G5, N.C6, N.E6].forEach(function (fr, i) {
        harp(fr, t + 0.22 + i * 0.06, 0.9, 0.12, (i - 2) * 0.2);
      });
    },
    /* La sorpresa se despliega desde la ventana */
    open: function (t) {
      whoosh(t, 0.5, 500, 3200, 0.1);
      [N.G5, N.C6, N.E6].forEach(function (fr, i) { chime(fr, t + 0.12 + i * 0.05, 0.6, 0.05, (i - 1) * 0.3); });
    },
    /* Papel de regalo arrugándose */
    unwrap: function (t) {
      for (var i = 0; i < 10; i++) {
        var tt = t + i * 0.05 + Math.random() * 0.05;
        noise(tt, 0.03 + Math.random() * 0.05, i % 3 ? 'highpass' : 'bandpass', 1500 + Math.random() * 3800, 0, 0.12 + Math.random() * 0.1, 1.4);
      }
      whoosh(t + 0.35, 0.3, 900, 2600, 0.08);
    },
    /* Pasar una página del álbum */
    page: function (t) {
      whoosh(t, 0.34, 700, 3600, 0.16);
      noise(t + 0.2, 0.12, 'highpass', 2800, 0, 0.08, 0.7);
      wood(240, t + 0.32, 0.12);
    },
    /* Ventanita abriéndose */
    swoosh: function (t) {
      whoosh(t, 0.45, 300, 2600, 0.18);
      chime(N.G6, t + 0.28, 0.6, 0.06);
    },
    /* Momento mágico: glissando de arpa, acorde de celesta y un colchón cálido */
    reveal: function (t) {
      var gl = [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, N.D6, N.E6, N.G6, N.A6, N.C7];
      gl.forEach(function (fr, i) { harp(fr, t + i * 0.035, 0.7, 0.07, -0.5 + i * 0.1); });
      [N.C6, N.E6, N.G6].forEach(function (fr, i) { chime(fr, t + 0.4 + i * 0.03, 1.6, 0.1, (i - 1) * 0.35); });
      chime(N.C7, t + 0.5, 1.4, 0.05, 0);
      warm([N.C4, N.E4, N.G4], t + 0.25, 2.2, 0.035);
      for (var i = 0; i < 5; i++) chime(pick(PENTA) * 2, t + 0.7 + i * 0.09 + Math.random() * 0.05, 0.4, 0.025, Math.random() - 0.5);
    },
    /* Cascabeles navideños */
    jingle: function (t) {
      sleigh(t, 0.3, -0.25);
      sleigh(t + 0.21, 0.24, 0.25);
      sleigh(t + 0.42, 0.3, -0.1);
      sleigh(t + 0.58, 0.18, 0.15);
    },
    /* Destellos al tocar el fondo */
    sparkle: function (t) {
      for (var i = 0; i < 3; i++) {
        chime(pick(PENTA) * (Math.random() < 0.4 ? 2 : 1), t + i * 0.07, 0.5, 0.05, Math.random() * 1.2 - 0.6);
      }
    },
    /* Respuesta correcta */
    right: function (t) {
      chime(N.E6, t, 0.6, 0.12, -0.2);
      chime(N.A6, t + 0.1, 0.9, 0.12, 0.2);
      chime(N.C7, t + 0.1, 0.9, 0.04, 0.2);
    },
    /* Respuesta incorrecta: un «oh» suave, sin ser desagradable */
    wrong: function (t) {
      var f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 1200;
      f.connect(master);
      osc('triangle', 330, t, 0.01, 0.18, 0.22, 300, f);
      osc('triangle', 262, t + 0.16, 0.01, 0.32, 0.22, 240, f);
    },
    /* Regalo reclamado / juego superado */
    success: function (t) {
      [N.C5, N.E5, N.G5, N.C6, N.E6, N.G6].forEach(function (fr, i) { chime(fr, t + i * 0.075, 1.2, 0.1, -0.5 + i * 0.2); });
      warm([N.C4, N.E4, N.G4, N.C5], t + 0.3, 2.4, 0.03);
      SOUNDS.jingle(t + 0.35);
    },
    /* Gran final (día 24): «We wish you a merry Christmas» en caja de música */
    finale: function (t) {
      var mel = [[N.G5, 0], [N.C6, 0.3], [N.C6, 0.6], [N.D6, 0.75], [N.C6, 0.9], [N.B5, 1.05], [N.A5, 1.2], [N.A5, 1.5], [N.A5, 1.8]];
      mel.forEach(function (n) { chime(n[0], t + 0.2 + n[1], 0.9, 0.13, 0); });
      warm([N.C4, N.E4, N.G4], t + 0.2, 1.1, 0.03);
      warm([N.C4, 349.23, N.A4], t + 1.2, 1.6, 0.03);
      SOUNDS.jingle(t);
      SOUNDS.jingle(t + 1.2);
    },
  };

  /* ------------------------------ API ------------------------------- */
  function play(name, delayMs) {
    if (!enabled || !SOUNDS[name]) return;
    if (!ensure() || ctx.state === 'closed') return;
    lastPlay = Date.now();
    var t = ctx.currentTime + 0.01 + (delayMs ? delayMs / 1000 : 0);
    try { SOUNDS[name](t); } catch (e) { /* nada */ }
  }

  /** ¿Ha sonado algo hace menos de `ms` milisegundos? */
  function recent(ms) { return Date.now() - lastPlay < (ms || 60); }

  function setEnabled(on) {
    enabled = !!on;
    S.setMusic({ sfx: enabled });
    render();
    if (enabled) play('sparkle');
  }

  function render() {
    if (!btn) return;
    btn.innerHTML = I.get(enabled ? 'bell' : 'bellOff');
    btn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
    btn.setAttribute('aria-label', enabled ? 'Desactivar efectos de sonido' : 'Activar efectos de sonido');
    btn.title = enabled ? 'Efectos de sonido: activados' : 'Efectos de sonido: desactivados';
    btn.classList.toggle('is-off', !enabled);
  }

  function init() {
    /* Desbloqueo del audio con la primera interacción. */
    function unlock() {
      document.removeEventListener('pointerdown', unlock, true);
      document.removeEventListener('keydown', unlock, true);
      if (enabled) ensure();
    }
    document.addEventListener('pointerdown', unlock, true);
    document.addEventListener('keydown', unlock, true);

    document.addEventListener('visibilitychange', function () {
      if (!ctx) return;
      try {
        if (document.hidden) ctx.suspend();
        else ctx.resume();
      } catch (e) { /* nada */ }
    });

    /* Toque genérico para cualquier botón que no tenga ya su propio sonido. */
    document.addEventListener('click', function (e) {
      var b = e.target.closest('button, [role="button"], a.btn');
      if (!b || b === btn || b.disabled || recent(80)) return;
      if (b.closest('.player, .devbar')) return;
      if (b.hasAttribute('data-close') || b.closest('[data-lb="close"]')) play('close');
      else play('tap');
    });

    btn = document.getElementById('sfx-toggle');
    if (btn) {
      btn.hidden = false;
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        setEnabled(!enabled);
      });
      render();
    }
  }

  window.AdventSFX = {
    init: init,
    play: play,
    recent: recent,
    get enabled() { return enabled; },
  };
})();
