/* ==========================================================================
   CALENDARIO
   --------------------------------------------------------------------------
   - Fechas: cada día N se desbloquea el N de diciembre de ADVENT_CONFIG.YEAR
     a las 00:00, según la hora local del dispositivo.
   - Modo demostración (config.js → DEMO_MODE) para simular cualquier fecha.
   - Estados de cada casilla: locked · available · opened · claimed
   ========================================================================== */
(function () {
  'use strict';

  var C = window.ADVENT_CONFIG;
  var S = window.AdventStore;
  var I = window.AdventIcons;
  var UI = window.AdventUI;
  var FX = window.AdventFX;
  var GIFTS = window.ADVENT_GIFTS;

  var DECEMBER = 11;
  var DEMO_KEY = 'adviento-demo-fecha';
  /* Adornos a color de las puertecitas (js/icons.js → ORN) */
  var ORNAMENTS = ['ornStar', 'ornBauble', 'ornHolly', 'ornBell', 'ornGift', 'ornCandy', 'ornSnow', 'ornSock', 'ornCandle', 'ornGinger', 'ornTree'];

  var grid = null;
  var onSelect = null;
  var lastDayKey = '';

  /* ------------------------------- Fechas -------------------------------- */
  function parseDate(str) {
    var m = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T ](\d{1,2}):(\d{2}))?$/.exec(String(str || '').trim());
    if (!m) return null;
    return new Date(+m[1], +m[2] - 1, +m[3], m[4] ? +m[4] : 12, m[5] ? +m[5] : 0, 0, 0);
  }

  function demoDate() {
    if (!C.DEMO_MODE) return null;
    var str = null;
    try { str = window.sessionStorage.getItem(DEMO_KEY); } catch (e) { /* nada */ }
    if (!str) {
      try { str = new URLSearchParams(window.location.search).get('fecha'); } catch (e) { /* nada */ }
    }
    return parseDate(str) || parseDate(C.DEMO_DATE);
  }

  function now() {
    var d = demoDate();
    if (d) return d;
    // UNLOCK_ALL: se comporta como si fuera Nochebuena → las 24 casillas abiertas.
    if (C.UNLOCK_ALL) return new Date(C.YEAR, DECEMBER, 24, 12, 0, 0, 0);
    return new Date();
  }

  function unlockDate(day) { return new Date(C.YEAR, DECEMBER, day, 0, 0, 0, 0); }

  function isUnlocked(day) { return now() >= unlockDate(day); }

  /** Día del calendario que corresponde a hoy (1-24) o null. */
  function todayDay() {
    var n = now();
    if (n.getFullYear() === C.YEAR && n.getMonth() === DECEMBER && n.getDate() <= 24) return n.getDate();
    return null;
  }

  function startOfDay(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }

  function daysBetween(a, b) {
    return Math.round((startOfDay(b) - startOfDay(a)) / 86400000);
  }

  /** 'before' (antes del 1 dic), 'during' (1-24 dic) o 'after' (desde el 25). */
  function phase() {
    var n = now();
    if (n < unlockDate(1)) return 'before';
    if (n < unlockDate(25)) return 'during';
    return 'after';
  }

  function giftFor(day) {
    for (var i = 0; i < GIFTS.length; i++) if (GIFTS[i].day === day) return GIFTS[i];
    return null;
  }

  function status(day) {
    if (!isUnlocked(day)) return 'locked';
    var g = giftFor(day);
    if (g && g.claim && S.isClaimed(day)) return 'claimed';
    if (S.isOpened(day)) return 'opened';
    return 'available';
  }

  function discoveredCount() {
    var n = 0;
    for (var d = 1; d <= 24; d++) if (S.isOpened(d) && isUnlocked(d)) n++;
    return n;
  }

  /* ------------------------------- Render -------------------------------- */
  function ariaLabel(g, st) {
    var d = g.day;
    if (st === 'locked') return 'Día ' + d + '. Bloqueada: se abre el ' + d + ' de diciembre.';
    if (st === 'available') return 'Día ' + d + '. Disponible: toca para descubrir tu sorpresa.';
    if (st === 'claimed') return 'Día ' + d + ': ' + g.title + '. Abierta y reclamada.';
    return 'Día ' + d + ': ' + g.title + '. Abierta, toca para volver a verla.';
  }

  /**
   * DISTRIBUCIÓN DE LAS VENTANITAS
   * Cada día ocupa [columnas, filas] según lo «tocho» que sea el regalo.
   * Hay una distribución pensada para cada ancho de pantalla, de forma que los
   * números se leen en orden (fila a fila, de izquierda a derecha) sin huecos.
   * El día 7 es siempre la ventana más grande.
   */
  var LAYOUTS = {
    /* Móvil: 3 columnas */
    3: {
      1: [1, 2], 2: [2, 1], 3: [2, 1], 4: [2, 1], 5: [1, 2], 6: [2, 1],
      7: [3, 3],
      8: [2, 1], 9: [1, 2], 10: [2, 1], 11: [2, 1], 12: [1, 1],
      13: [1, 2], 14: [2, 1], 15: [2, 1], 16: [2, 1], 17: [1, 2], 18: [2, 1],
      19: [1, 2], 20: [2, 1], 21: [2, 1],
      22: [2, 2], 23: [1, 2], 24: [3, 2],
    },
    /* Tablet: 4 columnas */
    4: {
      1: [1, 2], 2: [2, 1], 3: [1, 2], 4: [2, 1], 5: [2, 1], 6: [2, 1],
      7: [4, 3],
      8: [2, 1], 9: [1, 2], 10: [1, 1], 11: [2, 1], 12: [1, 1],
      13: [1, 2], 14: [2, 1], 15: [1, 2], 16: [2, 1],
      17: [1, 2], 18: [2, 1], 19: [1, 2], 20: [2, 1],
      21: [2, 1], 22: [2, 2], 23: [2, 1], 24: [4, 2],
    },
    /* Ordenador: 6 columnas */
    6: {
      1: [1, 2], 2: [2, 1], 3: [2, 1], 4: [1, 2], 5: [4, 1],
      6: [1, 2], 7: [4, 2], 8: [1, 2],
      9: [1, 2], 10: [1, 1], 11: [2, 1], 12: [1, 1], 13: [1, 2], 14: [2, 1], 15: [2, 1],
      16: [2, 1], 17: [1, 2], 18: [2, 1], 19: [1, 2], 20: [2, 1], 21: [2, 1],
      22: [2, 2], 23: [1, 2], 24: [3, 2],
    },
  };
  /* Tamaños manuales (campo «size» en js/gifts.js) */
  var MANUAL = { xl: [3, 2], l: [2, 2], f: [3, 1], w: [2, 1], h: [1, 2], s: [1, 1] };

  function spanFor(g, cols) {
    var sp;
    if (g.size && MANUAL[g.size]) sp = MANUAL[g.size].slice();
    else {
      var key = cols >= 6 ? 6 : cols >= 4 ? 4 : 3;
      sp = (LAYOUTS[key][g.day] || [1, 1]).slice();
    }
    sp[0] = Math.min(sp[0], cols);
    return sp;
  }
  /** Nombre del tamaño (para el estilo): xl, l, f, w, h o s. */
  function sizeName(g, sp) {
    if (g.day === 7) return 'xl';
    if (sp[0] >= 2 && sp[1] >= 2) return sp[0] >= 3 ? 'f' : 'l';
    if (sp[0] >= 3) return 'f';
    if (sp[0] === 2) return 'w';
    if (sp[1] === 2) return 'h';
    return 's';
  }

  var CAPTIONS = { 7: 'Un día especial', 22: 'Algo grande', 23: 'Muy especial', 24: 'Nochebuena' };

  /** Casilla decorativa para rellenar huecos (solo si alguna vez sobra uno). */
  var DECOS = ['tree', 'star', 'bell', 'candle', 'bauble', 'snowflake', 'sprig'];
  function decoEl(i, area) {
    var li = document.createElement('li');
    li.className = 'cell cell--s cell--deco is-shown';
    li.setAttribute('aria-hidden', 'true');
    li.style.gridArea = area;
    li.innerHTML = '<span class="cell__deco">' + I.get(DECOS[i % DECOS.length]) + '</span>';
    return li;
  }

  /**
   * Coloca las ventanitas en orden: cada una va en el primer hueco libre a
   * partir de la anterior (nunca vuelve atrás), así los números siguen el orden
   * de lectura. Si quedara algún hueco, se rellena con una casilla decorativa.
   */
  var lastCols = 0;
  function layout() {
    if (!grid) return;
    var tpl = getComputedStyle(grid).gridTemplateColumns;
    if (!tpl || tpl === 'none') { lastCols = 0; return; } /* calendario oculto todavía */
    var cols = tpl.split(' ').filter(Boolean).length || 3;
    lastCols = cols;
    Array.prototype.forEach.call(grid.querySelectorAll('.cell--deco'), function (d) { d.parentNode.removeChild(d); });
    var occ = [];
    function free(r, c) { return !(occ[r] && occ[r][c]); }
    function fits(r, c, w, h) {
      if (c + w > cols) return false;
      for (var y = r; y < r + h; y++) for (var x = c; x < c + w; x++) if (!free(y, x)) return false;
      return true;
    }
    function mark(r, c, w, h) {
      for (var y = r; y < r + h; y++) { occ[y] = occ[y] || []; for (var x = c; x < c + w; x++) occ[y][x] = true; }
    }
    var cr = 0;
    var cc = 0;
    var maxRow = 0;
    Array.prototype.forEach.call(grid.querySelectorAll('.cell[data-day]'), function (li) {
      var g = giftFor(Number(li.getAttribute('data-day')));
      if (!g) return;
      var sp = spanFor(g, cols);
      var w = sp[0];
      var h = sp[1];
      var r = cr;
      var c = cc;
      while (!fits(r, c, w, h)) {
        c++;
        if (c > cols - w) { c = 0; r++; }
      }
      mark(r, c, w, h);
      li.style.gridArea = (r + 1) + ' / ' + (c + 1) + ' / span ' + h + ' / span ' + w;
      var size = sizeName(g, sp);
      li.className = li.className.replace(/\bcell--(xl|l|f|w|h|s)\b/g, '').replace(/\s+/g, ' ').trim() + ' cell--' + size;
      maxRow = Math.max(maxRow, r + h);
      cr = r;
      cc = c + w;
      if (cc >= cols) { cc = 0; cr++; }
    });
    var n = 0;
    for (var r = 0; r < maxRow; r++) {
      for (var c = 0; c < cols; c++) {
        if (free(r, c)) grid.appendChild(decoEl(n++, (r + 1) + ' / ' + (c + 1)));
      }
    }
  }

  /*
   * Cada casilla es una ventana de un edificio navideño:
   *   marco + alféizar con nieve + placa con el número + dos contraventanas.
   * Al abrirla, las contraventanas se abren, se enciende la luz y se ve solo
   * el icono; el nombre aparece cuando se cierra la sorpresa.
   */
  /*
   * CATEGORÍA DE CADA VENTANA (cuanto mejor el regalo, más detallada la ventana)
   *   1 · sencilla: marco de madera y contraventanas.
   *   2 · con jardinera de acebo y clave de piedra encima.
   *   3 · con frontón, guirnalda y marco dorado.
   *   4 · de lujo: balcón de forja, luces alrededor, corona y estrella.
   * Se puede cambiar por día con «tier» en js/gifts.js.
   */
  var TIERS = {
    7: 4, 22: 4, 24: 4,
    3: 3, 6: 3, 9: 3, 11: 3, 16: 3, 23: 3,
    4: 2, 5: 2, 14: 2, 15: 2, 17: 2, 18: 2, 19: 2, 20: 2, 21: 2,
  };
  /* Color de las contraventanas (también se puede poner «paint» en gifts.js) */
  var PAINTS = {
    1: 'green', 2: 'wine', 3: 'navy', 4: 'ivory', 5: 'green', 6: 'navy', 7: 'wine', 8: 'choco',
    9: 'navy', 10: 'green', 11: 'ivory', 12: 'wine', 13: 'choco', 14: 'navy', 15: 'green', 16: 'wine',
    17: 'ivory', 18: 'navy', 19: 'choco', 20: 'green', 21: 'ivory', 22: 'navy', 23: 'green', 24: 'wine',
  };
  function tierOf(g) { return g.tier || TIERS[g.day] || 1; }
  function paintOf(g) { return g.paint || PAINTS[g.day] || 'wine'; }

  /** Adornos de la fachada alrededor de la ventana según su categoría. */
  function decorHTML(tier) {
    var h = '';
    if (tier >= 2) h += '<span class="cell__lintel" aria-hidden="true"></span><span class="cell__planter" aria-hidden="true"><i></i></span>';
    if (tier >= 3) h += '<span class="cell__pediment" aria-hidden="true"></span><span class="cell__garland" aria-hidden="true"></span>';
    if (tier >= 4) h += '<span class="cell__balcony" aria-hidden="true"></span><span class="cell__bulbs" aria-hidden="true"></span><span class="cell__crown" aria-hidden="true">' + I.get('ornStar') + '</span>';
    return h;
  }

  var revealingDay = null; /* ventana recién abierta: solo icono hasta cerrar */
  var justOpenedDay = null;

  function shuttersHTML(g, st) {
    var d = g.day;
    if (st === 'opened' || st === 'claimed') {
      return '<span class="cell__shutters is-open" aria-hidden="true"><i class="cell__shutter cell__shutter--l"></i><i class="cell__shutter cell__shutter--r"></i></span>';
    }
    var ornament = d === 7 ? 'ornHeart' : d === 24 ? 'ornTree' : ORNAMENTS[(d - 1) % ORNAMENTS.length];
    return '<span class="cell__shutters" aria-hidden="true">' +
      '<i class="cell__shutter cell__shutter--l"></i><i class="cell__shutter cell__shutter--r"></i>' +
      '<span class="cell__ribbon"><i></i><i></i><b></b></span>' +
      '<span class="cell__ornament">' + I.get(ornament, 'i--orn') + '</span>' +
      '<span class="cell__paint">' + d + '</span>' +
      '<span class="cell__lock">' + I.get('lock') + '</span>' +
      '</span>';
  }

  function insideHTML(g, st) {
    return '<span class="cell__inside">' +
      '<span class="cell__curtain cell__curtain--l" aria-hidden="true"></span><span class="cell__curtain cell__curtain--r" aria-hidden="true"></span>' +
      '<span class="cell__icon">' + I.get(g.icon) + '</span>' +
      '<span class="cell__name">' + UI.esc(g.short || g.title) + '</span>' +
      (st === 'claimed' ? '<span class="cell__seal" aria-hidden="true">' + I.get('check') + '</span>' : '') +
      '</span>';
  }

  function cellHTML(g) {
    var st = status(g.day);
    var today = todayDay() === g.day;
    var closed = st === 'locked' || st === 'available';
    var cls = 'cell is-' + st + (today ? ' is-today' : '') + (!io || revealed[g.day] ? ' is-shown' : '') +
      (revealingDay === g.day ? ' is-revealing' : '') + (justOpenedDay === g.day ? ' is-just-opened' : '');
    var tone = ((g.day * 5) % 3) + 1;
    var caption = closed && CAPTIONS[g.day] ? '<span class="cell__caption">' + CAPTIONS[g.day] + '</span>' : '';
    var inner = '';
    if (st !== 'locked') inner += insideHTML(g, st);
    if (st === 'available') inner += '<span class="cell__light" aria-hidden="true"></span>';
    inner += '<span class="cell__frame" aria-hidden="true"></span>';
    inner += shuttersHTML(g, st);
    inner += '<span class="cell__num">' + g.day + '</span>' + caption;
    inner += '<span class="cell__sill" aria-hidden="true"></span>';
    inner += decorHTML(tierOf(g));
    if (today && st !== 'locked') inner += '<span class="cell__today">Hoy</span>';
    return '<li class="' + cls + '" data-day="' + g.day + '" data-type="' + g.type + '" data-tone="' + tone + '" data-status="' + st +
      '" data-tier="' + tierOf(g) + '" data-paint="' + paintOf(g) + '" style="--i:' + (g.day - 1) + '">' +
      '<button class="cell__btn" type="button" aria-label="' + UI.esc(ariaLabel(g, st)) + '">' + inner + '</button>' +
      '</li>';
  }

  /** Mientras la sorpresa está abierta, la ventana muestra solo el icono. */
  function setRevealing(day) { revealingDay = day; }
  /** Al cerrar la sorpresa: aparece el nombre con una pequeña animación. */
  function finishReveal(day) {
    if (revealingDay !== day) return;
    revealingDay = null;
    justOpenedDay = day;
    render();
    setTimeout(function () {
      if (justOpenedDay === day) justOpenedDay = null;
      var li = cellEl(day);
      if (li) li.classList.remove('is-just-opened');
    }, 1600);
  }
  function render() {
    if (!grid) return;
    var focusedDay = null;
    var active = document.activeElement;
    if (active && grid.contains(active)) {
      var li = active.closest('.cell');
      if (li) focusedDay = li.getAttribute('data-day');
    }
    grid.innerHTML = GIFTS.map(cellHTML).join('');
    layout();
    if (io) Array.prototype.forEach.call(grid.querySelectorAll('.cell:not(.is-shown)'), function (li) { io.observe(li); });
    if (focusedDay) {
      var btn = grid.querySelector('.cell[data-day="' + focusedDay + '"] .cell__btn');
      if (btn) btn.focus({ preventScroll: true });
    }
    renderHeader();
    lastDayKey = dayKey();
  }

  function renderHeader() {
    var n = now();
    var count = discoveredCount();
    var countEl = document.getElementById('progress-count');
    var fill = document.getElementById('progress-fill');
    var bar = document.getElementById('progress-bar');
    if (countEl) countEl.textContent = String(count);
    if (fill) fill.style.width = (count / 24 * 100).toFixed(2) + '%';
    if (bar) {
      bar.setAttribute('aria-valuenow', String(count));
      if (bar.classList.contains('lights')) {
        if (!bar.firstChild) buildLights(bar);
        Array.prototype.forEach.call(bar.querySelectorAll('.lights__bulb'), function (b, i) {
          b.classList.toggle('is-on', i < count);
        });
      }
    }

    var weekday = document.getElementById('today-weekday');
    var dayEl = document.getElementById('today-day');
    var month = document.getElementById('today-month');
    var text = document.getElementById('today-text');
    var btn = document.getElementById('today-btn');
    var xmas = document.getElementById('progress-xmas');

    if (weekday) weekday.textContent = UI.formatDate(n, { weekday: 'long' });
    if (dayEl) dayEl.textContent = String(n.getDate());
    if (month) month.textContent = UI.formatDate(n, { month: 'long' });

    var ph = phase();
    var td = todayDay();
    var msg = '';
    var showBtn = false;

    if (ph === 'before') {
      var left = daysBetween(n, unlockDate(1));
      msg = left === 1
        ? 'Mañana se abre la primera casilla. Ya casi está aquí.'
        : 'Faltan ' + left + ' días para la primera sorpresa. Las casillas se abrirán una a una a partir del 1 de diciembre.';
    } else if (ph === 'during' && td) {
      if (!S.isOpened(td)) {
        msg = td === 24 ? 'Hoy es Nochebuena. Tu última sorpresa te está esperando.'
          : td === 7 ? 'Hoy es un día muy especial. Tu sorpresa te está esperando.'
            : 'Tu sorpresa de hoy te está esperando.';
        showBtn = true;
      } else {
        msg = td === 24 ? 'Ya has abierto todas las casillas. Feliz Navidad.'
          : 'Ya has descubierto la sorpresa de hoy. Mañana, otra más.';
      }
    } else {
      msg = 'Feliz Navidad, ' + C.HER_NAME + '. Todas las sorpresas son tuyas para volver a ellas cuando quieras.';
    }

    var pendingPast = 0;
    if (ph !== 'before') {
      for (var d = 1; d <= 24; d++) if (status(d) === 'available' && d !== td) pendingPast++;
    }
    if (pendingPast > 0) {
      msg += pendingPast === 1 ? ' Además, tienes una casilla anterior sin abrir.'
        : ' Además, tienes ' + pendingPast + ' casillas anteriores sin abrir.';
    }

    if (text) text.textContent = msg;
    if (btn) btn.hidden = !showBtn;

    if (xmas) {
      var toXmas = daysBetween(n, new Date(C.YEAR, DECEMBER, 25));
      xmas.textContent = toXmas > 1 ? 'Faltan ' + toXmas + ' días para Navidad'
        : toXmas === 1 ? 'Mañana es Navidad' : toXmas === 0 ? 'Hoy es Navidad' : '';
    }
  }

  function dayKey() {
    var n = now();
    return n.getFullYear() + '-' + n.getMonth() + '-' + n.getDate();
  }

  /* ----------------------------- Interacción ----------------------------- */
  function cellEl(day) { return grid ? grid.querySelector('.cell[data-day="' + day + '"]') : null; }

  function shake(day) {
    var li = cellEl(day);
    if (!li) return;
    li.classList.remove('is-shake');
    void li.offsetWidth;
    li.classList.add('is-shake');
    setTimeout(function () { li.classList.remove('is-shake'); }, 600);
  }

  /** Animación de apertura de la puertecita. Devuelve una promesa. */
  /**
   * Apertura de la puertecita: tiembla un instante, se abre como una
   * ventana con luz dorada saliendo de dentro y suelta destellos.
   */
  function animateOpen(day) {
    var li = cellEl(day);
    revealingDay = day;
    if (li) li.classList.add('is-revealing');
    if (!li || UI.reducedMotion()) return Promise.resolve();
    /* Las contraventanas se abren hacia dentro y se enciende la luz;
       se deja ver un momento el icono antes de abrir la sorpresa. */
    li.classList.add('is-opening');
    return UI.wait(1250);
  }

  /** Tira de 24 bombillas (una por sorpresa) colgando de un cable. */
  function buildLights(el) {
    var colors = ['#F2C46B', '#E2536F', '#FFF1D6', '#7FB98F', '#F59AB0', '#F2C46B'];
    var swags = [[6, 180], [180, 354]];
    var wire = '';
    var bulbs = '';
    var n = 0;
    swags.forEach(function (s) {
      var x0 = s[0];
      var x2 = s[1];
      var cx = (x0 + x2) / 2;
      var y0 = 8;
      var cy = 44;
      wire += 'M' + x0 + ' ' + y0 + 'Q' + cx + ' ' + cy + ' ' + x2 + ' ' + y0;
      for (var i = 0; i < 12; i++) {
        var t = (i + 0.5) / 12;
        var x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x2;
        var y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y0;
        var dx = 2 * (1 - t) * (cx - x0) + 2 * t * (x2 - cx);
        var dy = 2 * (1 - t) * (cy - y0) + 2 * t * (y0 - cy);
        var ang = Math.atan2(dy, dx) * 180 / Math.PI;
        bulbs += '<g class="lights__bulb" style="--c:' + colors[n % colors.length] + ';--d:' + ((n * 0.37) % 3).toFixed(2) + 's" transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + (ang * 0.6).toFixed(1) + ')">' +
          '<rect x="-2.4" y="-1" width="4.8" height="4.6" rx="1" class="lights__cap"/>' +
          '<ellipse cx="0" cy="9" rx="3.8" ry="5.8" class="lights__glass"/>' +
          '<ellipse cx="-1.2" cy="7.2" rx="1" ry="2" class="lights__shine"/></g>';
        n++;
      }
    });
    el.innerHTML = '<svg viewBox="0 0 360 52" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">' +
      '<path d="' + wire + '" class="lights__wire"/>' + bulbs + '</svg>';
  }

  function lockedMessage(day) {
    var n = now();
    var left = daysBetween(n, unlockDate(day));
    if (left <= 1) return 'Paciencia… esta casilla se abre mañana.';
    return 'Todavía no, mi amor. Esta casilla se abre el ' + day + ' de diciembre (faltan ' + left + ' días).';
  }

  /* Las casillas aparecen con una animación a medida que entran en pantalla. */
  var io = null;
  var revealed = {};
  function setupReveal() {
    if (UI.reducedMotion() || !('IntersectionObserver' in window)) return;
    grid.classList.add('is-reveal');
    io = new IntersectionObserver(function (entries) {
      var n = 0;
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var li = en.target;
        revealed[li.getAttribute('data-day')] = true;
        li.style.setProperty('--rd', (n++ * 75) + 'ms');
        li.classList.add('is-in');
        io.unobserve(li);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.15 });
  }

  function init(opts) {
    grid = document.getElementById('grid');
    setupReveal();
    onSelect = opts && opts.onSelect;
    /* Si cambia el número de columnas (girar el móvil, ventana), se recoloca. */
    var rt = 0;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () {
        var tpl = getComputedStyle(grid).gridTemplateColumns;
        var cols = tpl && tpl !== 'none' ? tpl.split(' ').filter(Boolean).length : 0;
        if (cols && cols !== lastCols) layout();
      }, 150);
    });
    grid.addEventListener('click', function (e) {
      var btn = e.target.closest('.cell__btn');
      if (!btn) return;
      var day = Number(btn.parentNode.getAttribute('data-day'));
      if (onSelect) onSelect(day, btn);
    });
    /* Si la web se queda abierta y cambia el día, se actualiza sola. */
    setInterval(function () {
      if (dayKey() !== lastDayKey) render();
    }, 30000);
    render();
  }

  window.AdventCalendar = {
    init: init,
    render: render,
    now: now,
    parseDate: parseDate,
    isUnlocked: isUnlocked,
    unlockDate: unlockDate,
    todayDay: todayDay,
    daysBetween: daysBetween,
    phase: phase,
    status: status,
    giftFor: giftFor,
    discoveredCount: discoveredCount,
    shake: shake,
    animateOpen: animateOpen,
    setRevealing: setRevealing,
    finishReveal: finishReveal,
    lockedMessage: lockedMessage,
    DEMO_KEY: DEMO_KEY,
  };
})();
