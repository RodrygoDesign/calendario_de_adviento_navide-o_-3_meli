/* ==========================================================================
   ESCENARIO NAVIDEÑO
   - Paisaje nevado al pie de la pantalla: colinas, pinos con nieve, un árbol
     de Navidad iluminado y una casita con la chimenea encendida.
   - Guirnalda de luces que cuelga en lo alto de la página.
   - Bolas de Navidad colgantes que se balancean.
   Todo es SVG/HTML generado aquí; las animaciones viven en css/style.css
   (sección 35) y se detienen con prefers-reduced-motion.
   ========================================================================== */
(function () {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg';

  /* Pseudoaleatorio con semilla: el paisaje sale siempre igual. */
  function seeded(seed) {
    var s = seed;
    return function () {
      s = (s * 9301 + 49297) % 233280;
      return s / 233280;
    };
  }
  function f1(n) { return Math.round(n * 10) / 10; }

  /* ------------------------------- Paisaje ------------------------------- */
  /** Pino de tres pisos. Devuelve { tree, snow } como trazados SVG. */
  function pine(x, y, h) {
    var w = h * 0.62;
    var tree = '';
    var snow = '';
    for (var k = 0; k < 3; k++) {
      var top = y - h + k * h * 0.27;
      var bot = top + h * 0.42 + k * h * 0.04;
      var hw = w * (0.22 + k * 0.15);
      tree += 'M' + f1(x) + ' ' + f1(top) + 'L' + f1(x + hw) + ' ' + f1(bot) + 'L' + f1(x - hw) + ' ' + f1(bot) + 'Z';
      var sb = top + (bot - top) * 0.42;
      var sw = hw * 0.42;
      snow += 'M' + f1(x) + ' ' + f1(top) + 'L' + f1(x + sw) + ' ' + f1(sb) +
        'Q' + f1(x + sw * 0.45) + ' ' + f1(sb - 2.2) + ' ' + f1(x + sw * 0.15) + ' ' + f1(sb + 1.6) +
        'Q' + f1(x - sw * 0.2) + ' ' + f1(sb - 2.6) + ' ' + f1(x - sw) + ' ' + f1(sb) + 'Z';
    }
    var tw = Math.max(1.6, h * 0.045);
    tree += 'M' + f1(x - tw) + ' ' + f1(y - h * 0.08) + 'h' + f1(tw * 2) + 'v' + f1(h * 0.09) + 'h' + f1(-tw * 2) + 'Z';
    return { tree: tree, snow: snow };
  }

  function forest(list) {
    var t = '';
    var s = '';
    list.forEach(function (p) {
      var r = pine(p[0], p[1], p[2]);
      t += r.tree;
      s += r.snow;
    });
    return { tree: t, snow: s };
  }

  function buildLand(el) {
    if (!el) return;
    var rnd = seeded(7);

    // Pinos lejanos sobre la colina
    var far = [];
    for (var x = 8; x < 1200; x += 15 + rnd() * 22) far.push([x, 178 + rnd() * 14, 18 + rnd() * 24]);
    // Pinos intermedios
    var mid = [];
    for (var x2 = 20; x2 < 1200; x2 += 34 + rnd() * 50) {
      if (x2 > 425 && x2 < 515) continue;   // hueco para el árbol iluminado
      if (x2 > 690 && x2 < 800) continue;   // hueco para la casita
      mid.push([x2, 214 + rnd() * 8, 40 + rnd() * 34]);
    }
    // Pinos cercanos que enmarcan la escena
    var near = [[22, 262, 150], [92, 258, 112], [352, 252, 92], [905, 254, 118], [1010, 262, 96], [1118, 260, 148], [1180, 262, 120]];

    var F = forest(far);
    var M = forest(mid);
    var N = forest(near);
    var X = pine(470, 240, 118);

    // Luces del árbol de Navidad: guirnaldas en diagonal
    var lights = '';
    var colors = ['#E8D4AA', '#D9A6B0', '#FFF8F0', '#F0B9C4', '#F3C77A'];
    var n = 0;
    for (var row = 0; row < 5; row++) {
      var yy = 150 + row * 16;
      var half = 8 + row * 7.5;
      for (var c = 0; c <= row + 2; c++) {
        var t = c / (row + 2);
        var lx = 470 - half + t * half * 2;
        var ly = yy + (t - 0.5) * 6;
        lights += '<circle class="land__light" cx="' + f1(lx) + '" cy="' + f1(ly) + '" r="1.9" fill="' + colors[n % colors.length] + '" style="--d:' + ((n * 0.37) % 2.4).toFixed(2) + 's"/>';
        n++;
      }
    }

    var svg =
      '<svg class="land" viewBox="0 0 1200 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">' +
      '<defs>' +
      '<linearGradient id="land-snow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF8F0" stop-opacity=".24"/><stop offset="1" stop-color="#E8D4D8" stop-opacity=".07"/></linearGradient>' +
      '<linearGradient id="land-snow-far" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF8F0" stop-opacity=".13"/><stop offset="1" stop-color="#FFF8F0" stop-opacity=".03"/></linearGradient>' +
      '<radialGradient id="land-warm" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#F3C77A" stop-opacity=".55"/><stop offset="1" stop-color="#F3C77A" stop-opacity="0"/></radialGradient>' +
      '</defs>' +
      // Colinas lejanas
      '<path d="M0 260V176C140 150 280 182 430 166S740 136 900 162S1100 152 1200 144V260Z" fill="#3A1826" opacity=".9"/>' +
      '<path d="' + F.tree + '" fill="#311522"/>' +
      '<path d="' + F.snow + '" fill="#FFF8F0" opacity=".16"/>' +
      // Banco de nieve intermedio
      '<path d="M0 260V204C200 190 350 214 550 200S900 186 1200 202V260Z" fill="url(#land-snow-far)"/>' +
      '<path d="' + M.tree + '" fill="#26111B"/>' +
      '<path d="' + M.snow + '" fill="#FFF8F0" opacity=".34"/>' +
      // Árbol de Navidad iluminado
      '<circle cx="470" cy="190" r="70" fill="url(#land-warm)" opacity=".45" class="land__glow"/>' +
      '<path d="' + X.tree + '" fill="#1E0D15"/>' +
      '<path d="' + X.snow + '" fill="#FFF8F0" opacity=".5"/>' +
      lights +
      '<g class="land__star"><path d="M470 112l3 7.2 7.6.6-5.8 5 1.8 7.4-6.6-4-6.6 4 1.8-7.4-5.8-5 7.6-.6z" fill="#E8D4AA"/></g>' +
      // Casita con chimenea
      '<g class="land__house">' +
      '<circle cx="745" cy="222" r="46" fill="url(#land-warm)" class="land__glow"/>' +
      '<rect x="752" y="176" width="9" height="20" fill="#1C0B13"/>' +
      '<rect x="750" y="173" width="13" height="5" rx="1.5" fill="#FFF8F0" opacity=".7"/>' +
      '<path d="M712 206h66v34h-66z" fill="#1C0B13"/>' +
      '<path d="M704 208L745 178L786 208Z" fill="#24101A"/>' +
      '<path d="M702 209L745 176L788 209L784 212L745 182L706 212Z" fill="#FFF8F0" opacity=".78"/>' +
      '<rect class="land__window" x="722" y="214" width="14" height="12" rx="1.5" fill="#F3C77A"/>' +
      '<path d="M729 214v12M722 220h14" stroke="#1C0B13" stroke-width="1.4"/>' +
      '<rect x="750" y="218" width="12" height="22" rx="1.5" fill="#3A1826"/>' +
      '<rect class="land__window" x="767" y="214" width="6" height="10" rx="1" fill="#F3C77A" opacity=".8"/>' +
      '<g class="land__smoke"><circle cx="757" cy="166" r="4"/><circle cx="757" cy="166" r="5"/><circle cx="757" cy="166" r="6"/></g>' +
      '</g>' +
      // Nieve en primer plano
      '<path d="M0 260V232C150 220 300 244 480 238S820 224 1000 234S1150 228 1200 232V260Z" fill="url(#land-snow)"/>' +
      '<path d="M0 232C150 220 300 244 480 238S820 224 1000 234S1150 228 1200 232" fill="none" stroke="#FFF8F0" stroke-opacity=".28" stroke-width="1.2"/>' +
      // Pinos cercanos
      '<path d="' + N.tree + '" fill="#160810"/>' +
      '<path d="' + N.snow + '" fill="#FFF8F0" opacity=".55"/>' +
      '</svg>';
    el.innerHTML = svg;
  }

  /* ------------------------------ Guirnalda ------------------------------ */
  var BULB_COLORS = ['#F3C77A', '#D9A6B0', '#FFF8F0', '#E0566F', '#E8D4AA'];
  var BAUBLES = [
    // x (fracción del ancho), largo del hilo (px), tamaño, estilo, solo en pantallas anchas
    { x: 0.045, len: 58, size: 30, kind: 'wine' },
    { x: 0.955, len: 92, size: 26, kind: 'gold' },
    { x: 0.2, len: 36, size: 22, kind: 'rose', wide: true },
    { x: 0.7, len: 46, size: 24, kind: 'wine', wide: true },
  ];

  function buildGarland(el) {
    if (!el) return;
    var w = document.documentElement.clientWidth || window.innerWidth;
    var swags = Math.max(2, Math.min(8, Math.round(w / 150)));
    var per = w < 420 ? 5 : 6;
    var sw = w / swags;
    var y0 = 4;
    var path = '';
    var bulbs = '';
    var knots = '';
    var idx = 0;
    for (var s = 0; s < swags; s++) {
      var x0 = s * sw;
      var sag = 24 + ((s * 7) % 3) * 3;
      path += 'M' + f1(x0) + ' ' + y0 + 'Q' + f1(x0 + sw / 2) + ' ' + f1(y0 + sag * 2) + ' ' + f1(x0 + sw) + ' ' + y0;
      for (var b = 0; b < per; b++) {
        var t = (b + 0.5) / per;
        var bx = x0 + t * sw;
        var by = y0 + 4 * sag * t * (1 - t);
        var slope = (4 * sag * (1 - 2 * t)) / sw;
        var ang = Math.atan(slope) * 180 / Math.PI;
        bulbs += '<i class="bulb" style="left:' + f1(bx) + 'px;top:' + f1(by) + 'px;--rot:' + f1(ang) + 'deg;--c:' +
          BULB_COLORS[idx % BULB_COLORS.length] + ';--d:' + ((idx % 4) * 0.55).toFixed(2) + 's"></i>';
        idx++;
      }
      if (s > 0) knots += '<i class="garland__knot" style="left:' + f1(x0) + 'px"></i>';
    }
    var baubles = BAUBLES.filter(function (b) { return !b.wide || w >= 700; }).map(function (b, i) {
      return '<span class="bauble bauble--' + b.kind + '" style="left:' + (b.x * 100) + '%;--len:' + b.len + 'px;--size:' + b.size + 'px;--sd:' + (-i * 1.3) + 's">' +
        '<i class="bauble__ball"></i></span>';
    }).join('');

    el.innerHTML =
      baubles +
      '<svg class="garland__wire" width="' + w + '" height="70" viewBox="0 0 ' + w + ' 70" aria-hidden="true" focusable="false">' +
      '<path d="' + path + '" fill="none" stroke="#1A0B12" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="' + path + '" fill="none" stroke="#E8D4AA" stroke-opacity=".35" stroke-width=".8" stroke-linecap="round"/>' +
      '</svg>' + bulbs + knots;
    el.setAttribute('data-w', String(w));
  }

  function init() {
    buildLand(document.getElementById('bg-land'));
    var g = document.getElementById('garland');
    buildGarland(g);
    var t;
    window.addEventListener('resize', function () {
      clearTimeout(t);
      t = setTimeout(function () {
        var w = document.documentElement.clientWidth || window.innerWidth;
        if (g && String(w) !== g.getAttribute('data-w')) buildGarland(g);
      }, 200);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.AdventScenery = { buildLand: buildLand, buildGarland: buildGarland };
})();
