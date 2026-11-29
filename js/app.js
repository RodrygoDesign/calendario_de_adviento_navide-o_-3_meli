/* ==========================================================================
   APLICACIÓN
   --------------------------------------------------------------------------
   Orquesta la bienvenida, la transición al calendario, la apertura de
   casillas, la música y (solo con DEMO_MODE) las herramientas de pruebas.
   ========================================================================== */
(function () {
  'use strict';

  var C = window.ADVENT_CONFIG;
  var S = window.AdventStore;
  var UI = window.AdventUI;
  var FX = window.AdventFX;
  var Music = window.AdventMusic;
  var Cal = window.AdventCalendar;
  var Views = window.AdventViews;
  var SFX = window.AdventSFX;

  var welcome, calendar;
  var opening = false;

  function fillNames() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-her-name]'), function (el) {
      el.textContent = C.HER_NAME;
    });
  }

  function mountGiftbox() {
    var tpl = document.getElementById('tpl-giftbox');
    var host = document.getElementById('welcome-gift');
    if (tpl && host) host.insertAdjacentHTML('beforeend', tpl.innerHTML);
  }

  /* ------------------------------ Pantallas ------------------------------ */
  function showWelcome() {
    welcome.hidden = false;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { welcome.classList.add('is-ready'); });
    });
  }

  function showCalendar() {
    calendar.hidden = false;
    Cal.render();
    /* Va cargando el motor 3D de los regalos mientras ella mira el calendario. */
    if (window.AdventModels) window.AdventModels.preload();
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { calendar.classList.add('is-ready'); });
    });
  }

  function startExperience() {
    var btn = document.getElementById('welcome-btn');
    if (btn.disabled) return;
    btn.disabled = true;
    Music.autostart();
    SFX.play('jingle');
    SFX.play('reveal', 350);
    S.setWelcomed();

    if (UI.reducedMotion()) {
      welcome.hidden = true;
      showCalendar();
      return;
    }
    welcome.classList.add('is-opening');
    setTimeout(function () {
      FX.burstFrom(document.querySelector('#welcome-gift .giftbox'), { count: 22, spread: 130 });
    }, 350);
    setTimeout(function () { welcome.classList.add('is-leaving'); }, 950);
    setTimeout(function () {
      welcome.hidden = true;
      welcome.classList.remove('is-opening', 'is-leaving');
      window.scrollTo(0, 0);
      showCalendar();
    }, 1650);
  }

  /* ------------------------------- Casillas ------------------------------ */
  function openDay(day) {
    var g = Cal.giftFor(day);
    if (!g || opening) return;
    var st = Cal.status(day);
    if (st === 'locked') {
      SFX.play('locked');
      Cal.shake(day);
      UI.Toast.show(Cal.lockedMessage(day));
      return;
    }
    if (st === 'available') {
      /* La ventana se abre, se ve el icono iluminado y después la sorpresa.
         El nombre aparece en la ventana al cerrar la sorpresa. */
      opening = true;
      SFX.play('door');
      Cal.animateOpen(day).then(function () {
        S.markOpened(day);
        Views.open(g, { fresh: true });
        opening = false;
      });
    } else {
      Views.open(g, { fresh: false });
    }
  }

  /* -------------------------------- Música ------------------------------- */
  /** La música arranca con la primera interacción (nunca antes). */
  function armMusic() {
    function handler(e) {
      document.removeEventListener('click', handler, true);
      document.removeEventListener('keydown', handler, true);
      var player = document.getElementById('player');
      if (player && e.target && player.contains(e.target)) return;
      Music.autostart();
    }
    document.addEventListener('click', handler, true);
    document.addEventListener('keydown', handler, true);
  }

  /* --------------------------- Modo demostración -------------------------- */
  function isoDate(d) {
    var m = d.getMonth() + 1;
    var day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
  }

  function setupDemo() {
    if (!C.DEMO_MODE) return;

    /* Si la URL trae ?fecha=AAAA-MM-DD, tiene prioridad sobre lo guardado. */
    try {
      var urlDate = new URLSearchParams(window.location.search).get('fecha');
      if (urlDate && Cal.parseDate(urlDate)) window.sessionStorage.setItem(Cal.DEMO_KEY, urlDate);
    } catch (e) { /* nada */ }

    function setDate(str) {
      if (!Cal.parseDate(str)) return;
      try { window.sessionStorage.setItem(Cal.DEMO_KEY, str); } catch (e) { /* nada */ }
      try {
        var url = new URL(window.location.href);
        if (url.searchParams.has('fecha')) {
          url.searchParams.delete('fecha');
          history.replaceState(history.state, '', url.toString());
        }
      } catch (e) { /* nada */ }
      input.value = isoDate(Cal.now());
      Cal.render();
    }
    function shift(n) {
      var d = Cal.now();
      d.setDate(d.getDate() + n);
      setDate(isoDate(d));
    }
    function reset() {
      if (!window.confirm('¿Borrar todo el progreso guardado en este navegador?')) return;
      S.reset();
      try { window.sessionStorage.removeItem(Cal.DEMO_KEY); } catch (e) { /* nada */ }
      window.location.reload();
    }

    var bar = document.createElement('div');
    bar.className = 'devbar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Herramientas de prueba');
    bar.innerHTML =
      '<span class="devbar__tag">Modo demo</span>' +
      '<button type="button" data-dev="prev" aria-label="Día anterior">−1</button>' +
      '<input type="date" aria-label="Fecha simulada" min="' + C.YEAR + '-11-01" max="' + C.YEAR + '-12-31">' +
      '<button type="button" data-dev="next" aria-label="Día siguiente">+1</button>' +
      '<button type="button" data-dev="reset">Reiniciar progreso</button>';
    document.body.appendChild(bar);
    document.body.classList.add('has-devbar');
    var input = bar.querySelector('input');
    input.value = isoDate(Cal.now());
    input.addEventListener('change', function () { setDate(input.value); });
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('[data-dev]');
      if (!b) return;
      var a = b.getAttribute('data-dev');
      if (a === 'prev') shift(-1);
      else if (a === 'next') shift(1);
      else if (a === 'reset') reset();
    });

    /* Funciones de consola para desarrollo */
    window.AdventDev = {
      setDate: setDate,
      reset: function () { S.reset(); window.location.reload(); },
      unlockAll: function () { setDate(C.YEAR + '-12-31'); },
      state: function () { return S.snapshot(); },
    };
    if (window.console && console.info) {
      console.info('%c24 días contigo · modo demo', 'color:#E8D4AA', '→ AdventDev.setDate("2026-12-07"), AdventDev.unlockAll(), AdventDev.reset()');
    }
  }

  /* --------------------------------- Init -------------------------------- */
  function init() {
    welcome = document.getElementById('welcome');
    calendar = document.getElementById('calendar');

    /* Si se vuelve a cargar con un #hash o estado de capa antiguo, lo limpiamos. */
    try {
      if (history.state && history.state.advLayer) history.replaceState(null, '');
    } catch (e) { /* nada */ }

    fillNames();
    mountGiftbox();
    setupDemo();
    FX.Snow.init(document.getElementById('snow'), C.SNOW);
    Music.init();
    SFX.init();
    Views.init();
    Cal.init({ onSelect: openDay });
    armMusic();

    document.getElementById('welcome-btn').addEventListener('click', startExperience);
    document.getElementById('today-btn').addEventListener('click', function () {
      var d = Cal.todayDay();
      if (d) openDay(d);
    });

    /* Un toque en el fondo suelta unos destellos. */
    document.addEventListener('pointerdown', function (e) {
      if (e.button > 0 || UI.reducedMotion()) return;
      if (e.target.closest('button, a, input, label, .cell, .today, .player, .devbar, .detail, .modal, .lightbox')) return;
      FX.burst(e.clientX, e.clientY, { count: 7, spread: 38 });
      SFX.play('sparkle');
    }, { passive: true });

    document.addEventListener('advent:changed', function () { Cal.render(); });
    /* Al cerrar una sorpresa recién abierta, su ventana muestra ya el nombre. */
    document.addEventListener('advent:closed', function (e) {
      Cal.finishReveal(e.detail && e.detail.day);
    });
    document.addEventListener('advent:sync', function () { Cal.render(); });

    if (S.welcomed) showCalendar();
    else showWelcome();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
