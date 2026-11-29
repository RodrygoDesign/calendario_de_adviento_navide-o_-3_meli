/* ==========================================================================
   MODELOS 3D DE LOS REGALOS
   --------------------------------------------------------------------------
   Cada regalo tiene un modelo 3D construido en código con three.js
   (js/vendor/three.min.js, licencia MIT): sin archivos externos, sin
   derechos de terceros y funcionando igual en GitHub Pages.

   - Se muestra al abrir la sorpresa, en lugar de la ilustración dorada,
     siempre que no haya una foto real del regalo.
   - Se puede girar arrastrando con el dedo; si no, gira solo.
   - three.js se carga solo cuando hace falta.
   - Si el móvil no soporta WebGL, se queda la ilustración de siempre.
   ========================================================================== */
(function () {
  'use strict';

  var UI = window.AdventUI;
  var LIB = 'js/vendor/three.min.js';

  var T = null;
  var loading = null;
  var glOK = null;

  /* ------------------------------ Soporte ------------------------------ */
  function supported() {
    if (glOK !== null) return glOK;
    try {
      var c = document.createElement('canvas');
      var gl = window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'));
      glOK = !!gl;
      if (gl) {
        var lose = gl.getExtension('WEBGL_lose_context');
        if (lose) lose.loseContext();
      }
    } catch (e) {
      glOK = false;
    }
    return glOK;
  }

  /** Los colores hexadecimales están en sRGB (como en CSS). */
  function setup(three) {
    if (three.ColorManagement && 'legacyMode' in three.ColorManagement) three.ColorManagement.legacyMode = false;
    return three;
  }

  function load() {
    if (window.THREE) { T = setup(window.THREE); return Promise.resolve(T); }
    if (loading) return loading;
    loading = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = LIB;
      s.async = true;
      s.onload = function () {
        if (window.THREE) { T = setup(window.THREE); resolve(T); } else reject(new Error('three'));
      };
      s.onerror = function () { loading = null; reject(new Error('three')); };
      document.head.appendChild(s);
    });
    return loading;
  }

  /** Descarga la librería con antelación (en un momento tranquilo). */
  function preload() {
    if (!supported()) return;
    var go = function () { load().catch(function () { /* nada */ }); };
    if (window.requestIdleCallback) window.requestIdleCallback(go, { timeout: 4000 });
    else setTimeout(go, 1500);
  }

  /* ============================ UTILIDADES ============================ */
  function add(parent, geo, mat, p, r, s) {
    var m = new T.Mesh(geo, mat);
    if (p) m.position.set(p[0], p[1], p[2]);
    if (r) m.rotation.set(r[0], r[1], r[2]);
    if (s !== undefined && s !== null) {
      if (typeof s === 'number') m.scale.setScalar(s);
      else m.scale.set(s[0], s[1], s[2]);
    }
    parent.add(m);
    return m;
  }

  function std(color, rough, metal, extra) {
    var o = { color: color, roughness: rough, metalness: metal || 0 };
    if (extra) for (var k in extra) o[k] = extra[k];
    return new T.MeshStandardMaterial(o);
  }
  function phys(o) { return new T.MeshPhysicalMaterial(o); }

  var MAT = {
    gold: function () { return std(0xE6C27A, 0.24, 1); },
    goldSoft: function () { return std(0xD8B06A, 0.42, 1); },
    silver: function () { return std(0xF1F1F6, 0.13, 1); },
    wine: function () { return phys({ color: 0x8C2442, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12 }); },
    wineDeep: function () { return phys({ color: 0x5E1A2E, roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.2 }); },
    rose: function () { return phys({ color: 0xE7A1B0, roughness: 0.35, clearcoat: 0.6 }); },
    paper: function () { return std(0xF7EBD8, 0.82); },
    paperWhite: function () { return std(0xFFFBF4, 0.78); },
    ink: function () { return std(0x6B3343, 0.6); },
    blackGloss: function () { return phys({ color: 0x140C0B, roughness: 0.12, clearcoat: 1 }); },
    crystal: function () {
      return phys({ color: 0xFFFFFF, roughness: 0.04, metalness: 0, transmission: 0.35, thickness: 0.4, ior: 2.1, clearcoat: 1, iridescence: 0.5, flatShading: true });
    },
  };

  function lathe(pts, seg) {
    return new T.LatheGeometry(pts.map(function (p) { return new T.Vector2(p[0], p[1]); }), seg || 64);
  }

  function rrectShape(w, h, r) {
    var s = new T.Shape();
    var x = -w / 2;
    var y = -h / 2;
    r = Math.max(0.0001, Math.min(r, w / 2, h / 2));
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }

  /** Caja con cantos redondeados (ancho, alto, fondo, radio). */
  function rbox(w, h, d, r) {
    r = Math.min(r, w / 2 - 0.002, h / 2 - 0.002, d / 2 - 0.002);
    var g = new T.ExtrudeGeometry(rrectShape(w - 2 * r, h - 2 * r, r), {
      depth: Math.max(0.001, d - 2 * r),
      bevelEnabled: true,
      bevelThickness: r,
      bevelSize: r,
      bevelSegments: 4,
      curveSegments: 8,
    });
    g.center();
    return g;
  }

  function extrude(shape, depth, bevel, center) {
    var g = new T.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: !!bevel,
      bevelThickness: bevel || 0,
      bevelSize: bevel || 0,
      bevelSegments: 4,
      curveSegments: 24,
    });
    if (center !== false) g.center();
    return g;
  }

  function heartShape(size) {
    var s = new T.Shape();
    for (var i = 0; i <= 72; i++) {
      var t = (i / 72) * Math.PI * 2;
      var x = 16 * Math.pow(Math.sin(t), 3);
      var y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      x *= size / 32;
      y *= size / 32;
      if (i === 0) s.moveTo(x, y); else s.lineTo(x, y);
    }
    return s;
  }
  function heart(size, depth, bevel) { return extrude(heartShape(size), depth, bevel); }

  function starShape(r1, r2, n) {
    var s = new T.Shape();
    for (var i = 0; i <= n * 2; i++) {
      var a = (i / (n * 2)) * Math.PI * 2 + Math.PI / 2;
      var r = i % 2 ? r2 : r1;
      if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    return s;
  }

  /** Lazo de cinta en forma de lágrima (para lazos y regalos). */
  function wingShape(len, wid) {
    var s = new T.Shape();
    s.moveTo(0, 0);
    s.bezierCurveTo(len * 0.3, wid * 0.95, len, wid * 1.05, len, 0);
    s.bezierCurveTo(len, -wid * 1.05, len * 0.3, -wid * 0.95, 0, 0);
    return s;
  }

  function canvasTex(w, h, draw, color) {
    var c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    draw(c.getContext('2d'), w, h);
    var t = new T.CanvasTexture(c);
    if (color !== false) t.encoding = T.sRGBEncoding;
    t.anisotropy = 4;
    return t;
  }

  function noiseTex(size, repeat) {
    var t = canvasTex(size, size, function (x, w, h) {
      var img = x.createImageData(w, h);
      for (var i = 0; i < img.data.length; i += 4) {
        var v = 110 + Math.random() * 145;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
        img.data[i + 3] = 255;
      }
      x.putImageData(img, 0, 0);
    }, false);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(repeat, repeat);
    return t;
  }

  /* ============================== MODELOS ============================== */
  /* Cada modelo devuelve un THREE.Group. Tamaño libre: luego se encaja.
     spin: 'full' gira 360°, 'sway' se balancea (para objetos «de frente»). */
  var MODELS = {};

  /* ----------------------------- Sobres ------------------------------ */
  function envelopeModel(o) {
    var g = new T.Group();
    var W = 1.9;
    var H = 1.25;
    /* Trasera */
    add(g, rbox(W, H, 0.04, 0.015), o.back, [0, 0, -0.04]);
    /* Solapa abierta hacia arriba */
    var flap = new T.Shape();
    flap.moveTo(-W / 2, 0);
    flap.lineTo(W / 2, 0);
    flap.quadraticCurveTo(0.12, 0.62, 0, 0.66);
    flap.quadraticCurveTo(-0.12, 0.62, -W / 2, 0);
    add(g, extrude(flap, 0.02, 0.006, false), o.flap, [0, H / 2 - 0.01, -0.06], [-0.18, 0, 0]);
    /* Carta asomando */
    var card = new T.Group();
    add(card, rbox(1.66, 1.12, 0.02, 0.008), MAT.paperWhite());
    for (var i = 0; i < 3; i++) {
      add(card, new T.BoxGeometry(i === 2 ? 0.7 : 1.15, 0.022, 0.005), MAT.ink(), [i === 2 ? -0.22 : 0, 0.42 - i * 0.12, 0.013]);
    }
    add(card, heart(0.16, 0.02, 0.006), MAT.wine(), [0.6, 0.42, 0.02]);
    card.position.set(0, 0.36, -0.01);
    card.rotation.z = 0.035;
    g.add(card);
    /* Bolsillo delantero en «V» */
    var p = new T.Shape();
    p.moveTo(-W / 2, -H / 2);
    p.lineTo(W / 2, -H / 2);
    p.lineTo(W / 2, H / 2 - 0.12);
    p.quadraticCurveTo(0.2, -0.02, 0, -0.08);
    p.quadraticCurveTo(-0.2, -0.02, -W / 2, H / 2 - 0.12);
    p.lineTo(-W / 2, -H / 2);
    add(g, extrude(p, 0.025, 0.008, false), o.front, [0, 0, 0.01]);
    /* Sello de lacre */
    var seal = new T.Group();
    add(seal, new T.CylinderGeometry(0.2, 0.21, 0.06, 40), o.seal, null, [Math.PI / 2, 0, 0]);
    add(seal, new T.TorusGeometry(0.2, 0.03, 10, 40), o.seal);
    add(seal, heart(0.19, 0.03, 0.012), o.sealHeart, [0, 0.005, 0.04]);
    seal.position.set(0, -0.12, 0.07);
    g.add(seal);
    g.userData.spin = 'sway';
    return g;
  }

  MODELS.envelope = function () {
    return envelopeModel({ back: MAT.paper(), flap: std(0xEFDCC2, 0.85), front: std(0xF9EEDD, 0.8), seal: MAT.wine(), sealHeart: MAT.wineDeep() });
  };
  MODELS.letterSeal = function () {
    return envelopeModel({ back: MAT.wineDeep(), flap: MAT.wine(), front: phys({ color: 0x9C3050, roughness: 0.45, clearcoat: 0.4 }), seal: MAT.gold(), sealHeart: MAT.goldSoft() });
  };

  /* ---------------------------- Nota (12) ---------------------------- */
  MODELS.note = function () {
    var g = new T.Group();
    var paper = MAT.paperWhite();
    var cover = MAT.wine();
    var side = std(0xEADBC4, 0.8);
    function panel(dir) {
      var pivot = new T.Group();
      var box = add(pivot, new T.BoxGeometry(1, 1.4, 0.03), [side, side, side, side, paper, cover], [dir * 0.5, 0, 0]);
      pivot.rotation.y = dir * -0.42;
      g.add(pivot);
      return box;
    }
    var left = panel(-1);
    var right = panel(1);
    /* Líneas de «escritura» en la derecha */
    for (var i = 0; i < 6; i++) {
      add(right, new T.BoxGeometry(i === 5 ? 0.35 : 0.68, 0.018, 0.004), MAT.ink(), [i === 5 ? -0.17 : 0, 0.38 - i * 0.13, 0.018]);
    }
    add(right, heart(0.2, 0.025, 0.008), MAT.wine(), [0.25, -0.46, 0.025]);
    /* Corazón grande en la izquierda */
    add(left, heart(0.48, 0.05, 0.02), MAT.wine(), [0, 0.05, 0.04]);
    add(left, new T.TorusGeometry(0.36, 0.012, 8, 60), MAT.gold(), [0, 0.04, 0.02]);
    g.userData.spin = 'sway';
    return g;
  };

  /* ------------------------ Charm pulpo (6) ---------------------------- */
  /* Pulpito de esmalte azul metalizado con purpurina, ojos negros con
     aro de plata y tentáculos rizados alrededor del alma de plata. */
  function taperTube(curve, seg, r, rseg, end) {
    var geo = new T.TubeGeometry(curve, seg, r, rseg, false);
    var p = geo.attributes.position;
    var v = new T.Vector3();
    for (var i = 0; i < p.count; i++) {
      var t = Math.floor(i / (rseg + 1)) / seg;
      var c = curve.getPointAt(Math.min(1, t));
      var k = 1 - (1 - end) * t;
      v.set(p.getX(i), p.getY(i), p.getZ(i)).sub(c).multiplyScalar(k).add(c);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    return geo;
  }

  MODELS.octopus = function () {
    var g = new T.Group();
    var glitter = canvasTex(256, 256, function (x, w, h) {
      var gr = x.createLinearGradient(0, 0, w, h);
      gr.addColorStop(0, '#2F5FD0');
      gr.addColorStop(0.5, '#1C3F9F');
      gr.addColorStop(1, '#13296E');
      x.fillStyle = gr;
      x.fillRect(0, 0, w, h);
      for (var i = 0; i < 900; i++) {
        var b = Math.random();
        x.fillStyle = b > 0.85 ? 'rgba(235,245,255,.95)' : (b > 0.5 ? 'rgba(120,170,255,.8)' : 'rgba(10,25,80,.6)');
        x.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2);
      }
    });
    glitter.wrapS = glitter.wrapT = T.RepeatWrapping;
    glitter.repeat.set(2, 2);
    var blue = phys({ map: glitter, roughness: 0.28, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.06 });
    var silver = MAT.silver();
    var black = MAT.blackGloss();
    var S = new T.SphereGeometry(1, 48, 32);

    /* Cabeza (manto) inclinada hacia atrás y la «cara» */
    add(g, S, blue, [-0.04, 0.42, -0.12], [-0.45, 0, 0.22], [0.46, 0.56, 0.44]);
    add(g, S, blue, [0, 0.06, 0.06], null, [0.4, 0.3, 0.36]);
    /* Ojos con aro de plata */
    [-1, 1].forEach(function (s) {
      add(g, S, black, [s * 0.15, 0.1, 0.36], null, [0.085, 0.095, 0.05]);
      add(g, new T.TorusGeometry(0.095, 0.017, 10, 32), silver, [s * 0.15, 0.1, 0.375], [0, s * 0.35, 0]);
      add(g, S, MAT.paperWhite(), [s * 0.15 + 0.025, 0.135, 0.405], null, 0.014);
    });

    /* Alma de plata (el agujero del charm) */
    var core = lathe([[0.11, -0.3], [0.17, -0.3], [0.18, -0.28], [0.18, 0.28], [0.17, 0.3], [0.11, 0.3], [0.11, -0.3]], 48);
    add(g, core, std(0xF1F1F6, 0.13, 1, { side: T.DoubleSide }), [0, -0.38, 0], [0, 0, Math.PI / 2]);

    /* Ocho tentáculos que bajan y se rizan */
    var up = new T.Vector3(0, 1, 0);
    var sucker = new T.SphereGeometry(0.022, 12, 8);
    for (var i = 0; i < 8; i++) {
      var phi = (i / 8) * Math.PI * 2 + 0.2;
      var rad = new T.Vector3(Math.sin(phi), 0, Math.cos(phi));
      var curl = 0.12 + (i % 3) * 0.025;
      var reach = 0.62 + ((i * 37) % 5) * 0.04;
      var cy = -0.36 - (i % 2) * 0.08;
      var c = rad.clone().multiplyScalar(reach).add(new T.Vector3(0, cy, 0));
      var pts = [
        rad.clone().multiplyScalar(0.18).add(new T.Vector3(0, -0.08, 0)),
        rad.clone().multiplyScalar(0.36).add(new T.Vector3(0, -0.3, 0)),
        rad.clone().multiplyScalar(reach - curl * 0.6).add(new T.Vector3(0, cy - curl, 0)),
      ];
      /* Rizo: vuelta hacia fuera y arriba, cerrándose */
      for (var k = 0; k <= 6; k++) {
        var b = (k / 6) * Math.PI * 1.6;
        var rr = curl * (1 - k * 0.09);
        pts.push(c.clone().add(rad.clone().multiplyScalar(Math.sin(b) * rr)).add(up.clone().multiplyScalar(-Math.cos(b) * rr)));
      }
      var curve = new T.CatmullRomCurve3(pts);
      add(g, taperTube(curve, 90, 0.085, 14, 0.3), blue);
      /* Ventosas de plata por debajo */
      for (var t = 0.18; t < 0.62; t += 0.09) {
        var p = curve.getPointAt(t);
        var tan = curve.getTangentAt(t);
        var side = new T.Vector3().crossVectors(tan, up).normalize();
        var under = new T.Vector3().crossVectors(side, tan).normalize().multiplyScalar(-0.085 * (1 - 0.7 * t));
        add(g, sucker, silver, [p.x + under.x, p.y + under.y, p.z + under.z], null, 1 - 0.6 * t);
      }
    }
    g.rotation.x = 0.12;
    return g;
  };

  /* ------------------------ Charm «love» (7) --------------------------- */
  /* La palabra «love» escrita a mano en plata, con un corazón como «o». */
  MODELS.loveCharm = function () {
    var g = new T.Group();
    var silver = MAT.silver();
    var R = 0.075;
    var cap = new T.SphereGeometry(R, 24, 16);
    function stroke(pts, closed) {
      var curve = new T.CatmullRomCurve3(pts.map(function (p) { return new T.Vector3(p[0], p[1], p[2] || 0); }), !!closed, 'centripetal');
      add(g, new T.TubeGeometry(curve, 220, R, 18, !!closed), silver);
      if (!closed) {
        var a = curve.getPoint(0);
        var b = curve.getPoint(1);
        add(g, cap, silver, [a.x, a.y, a.z]);
        add(g, cap, silver, [b.x, b.y, b.z]);
      }
    }
    /* l + enlace hasta el corazón */
    stroke([
      [-1.18, -0.4], [-1.02, -0.3], [-0.84, -0.06], [-0.7, 0.24], [-0.65, 0.5], [-0.72, 0.64, 0.02],
      [-0.84, 0.58, 0.04], [-0.88, 0.32, 0.06], [-0.84, 0.0, 0.06], [-0.77, -0.3, 0.04], [-0.66, -0.42],
      [-0.52, -0.4], [-0.44, -0.28],
    ]);
    /* «o» en forma de corazón */
    var hp = [];
    for (var i = 0; i < 28; i++) {
      var t = (i / 28) * Math.PI * 2;
      var hx = 16 * Math.pow(Math.sin(t), 3);
      var hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      hp.push([-0.17 + hx * (0.56 / 32), -0.02 + hy * (0.56 / 32), 0.02 * Math.sin(t * 2)]);
    }
    stroke(hp, true);
    /* v + e con su coletilla */
    stroke([
      [0.1, -0.08], [0.16, 0.1], [0.22, 0.16], [0.27, 0.04], [0.32, -0.22], [0.38, -0.38],
      [0.45, -0.24], [0.52, 0.04], [0.6, 0.16], [0.66, 0.06], [0.7, -0.02],
      [0.84, 0.06], [0.93, 0.2], [0.88, 0.32, 0.03], [0.77, 0.28, 0.05], [0.71, 0.08, 0.07],
      [0.75, -0.22, 0.05], [0.88, -0.38, 0.02], [1.04, -0.34], [1.18, -0.16],
    ]);
    g.scale.z = 1.25;
    g.userData.spin = 'sway';
    return g;
  };

  /* ---------------------------- Pulsera (7) --------------------------- */
  /* Brazalete rígido abierto (tipo «bypass») de baño de rodio: un aro
     plano con bisagra detrás, una fila de cristales en cada brazo y un
     cristal tallado en corazón en cada extremo, uno frente al otro. */

  /** Cristal tallado en corazón: tabla, corona, filetín y pabellón. */
  function heartGem(size, crownH, pavD) {
    var N = 32;
    var raw = [];
    var minY = Infinity;
    var maxY = -Infinity;
    for (var i = 0; i < N; i++) {
      var t = (i / N) * Math.PI * 2;
      var y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      raw.push([16 * Math.pow(Math.sin(t), 3), y]);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    }
    var cy = (minY + maxY) / 2;
    var k = size / 32;
    var base = raw.map(function (p) { return [p[0] * k, (p[1] - cy) * k]; });
    function ring(s, z, half) {
      var out = [];
      for (var j = 0; j < N; j++) {
        var a = base[j];
        var b = base[(j + 1) % N];
        var p = half ? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] : a;
        out.push([p[0] * s, p[1] * s, z]);
      }
      return out;
    }
    var pos = [];
    function tri(a, b, c) { pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); }
    /* El contorno va en sentido horario visto desde +Z. */
    function zipUp(P, Q) { /* Q por encima de P */
      for (var j = 0; j < N; j++) {
        var n = (j + 1) % N;
        tri(P[j], Q[j], P[n]);
        tri(Q[j], Q[n], P[n]);
      }
    }
    function zipDown(P, Q) { /* Q por debajo de P */
      for (var j = 0; j < N; j++) {
        var n = (j + 1) % N;
        tri(P[j], P[n], Q[j]);
        tri(Q[j], P[n], Q[n]);
      }
    }
    var gird = crownH * 0.08;
    var gTop = ring(1, gird, false);
    var gBot = ring(1, -gird, false);
    var c1 = ring(0.8, crownH * 0.5, true);
    var c2 = ring(0.56, crownH, false);
    /* c2 desplazado medio paso respecto a c1 */
    var c2s = c2.slice(1).concat([c2[0]]);
    var p1 = ring(0.52, -pavD * 0.55, true);
    zipUp(gBot, gTop);
    zipUp(gTop, c1);
    zipUp(c1, c2s);
    for (var j = 0; j < N; j++) tri([0, 0, crownH], c2[(j + 1) % N], c2[j]);
    zipDown(gBot, p1);
    for (var m = 0; m < N; m++) tri([0, 0, -pavD], p1[m], p1[(m + 1) % N]);
    var geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.computeVertexNormals();
    geo.userData.outline = base;
    return geo;
  }

  /** Banda barrida a lo largo de un aro (perfil rectangular redondeado). */
  function bandGeo(R, a0, a1, yAt, Tk, H, cr, segs) {
    var prof = [];
    var corners = [[Tk / 2 - cr, H / 2 - cr, 0], [-Tk / 2 + cr, H / 2 - cr, 1], [-Tk / 2 + cr, -H / 2 + cr, 2], [Tk / 2 - cr, -H / 2 + cr, 3]];
    corners.forEach(function (c) {
      for (var i = 0; i <= 5; i++) {
        var a = (c[2] + i / 5) * (Math.PI / 2);
        prof.push([c[0] + Math.cos(a) * cr, c[1] + Math.sin(a) * cr]);
      }
    });
    var M = prof.length;
    var pos = [];
    var idx = [];
    for (var s = 0; s <= segs; s++) {
      var a = a0 + ((a1 - a0) * s) / segs;
      var nx = Math.sin(a);
      var nz = Math.cos(a);
      var y = yAt(a);
      for (var k = 0; k < M; k++) pos.push(nx * (R + prof[k][0]), y + prof[k][1], nz * (R + prof[k][0]));
    }
    for (s = 0; s < segs; s++) {
      for (k = 0; k < M; k++) {
        var i0 = s * M + k;
        var i1 = s * M + ((k + 1) % M);
        var i2 = (s + 1) * M + k;
        var i3 = (s + 1) * M + ((k + 1) % M);
        idx.push(i0, i2, i1, i1, i2, i3);
      }
    }
    /* Tapas de los extremos */
    [0, segs].forEach(function (s0) {
      var a = a0 + ((a1 - a0) * s0) / segs;
      var c = pos.length / 3;
      pos.push(Math.sin(a) * R, yAt(a), Math.cos(a) * R);
      var first = pos.length / 3;
      for (var k2 = 0; k2 < M; k2++) {
        var src = (s0 * M + k2) * 3;
        pos.push(pos[src], pos[src + 1], pos[src + 2]);
      }
      for (k2 = 0; k2 < M; k2++) idx.push(c, first + k2, first + ((k2 + 1) % M));
    });
    var geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return geo;
  }

  MODELS.bracelet = function () {
    var g = new T.Group();
    var R = 0.85;
    var TK = 0.06;          /* grosor (radial) */
    var H = 0.1;            /* alto de la banda */
    var gap = 0.26;         /* medio hueco delantero (radianes) */
    var a0 = gap;
    var a1 = Math.PI * 2 - gap;
    var lift = 0.22;        /* desnivel entre los dos extremos (efecto «bypass») */
    function yAt(a) { return lift * (0.5 - (a - a0) / (a1 - a0)); }

    var metal = std(0xF2F2F6, 0.11, 1, { side: T.DoubleSide });
    add(g, bandGeo(R, a0, a1, yAt, TK, H, 0.016, 260), metal);

    /* Bisagra detrás */
    var hinge = new T.Group();
    add(hinge, rbox(0.15, H + 0.012, 0.03, 0.008), metal);
    add(hinge, new T.BoxGeometry(0.006, H + 0.014, 0.034), std(0x8E8C96, 0.4, 1), [0.025, 0, 0]);
    add(hinge, new T.BoxGeometry(0.006, H + 0.014, 0.034), std(0x8E8C96, 0.4, 1), [-0.025, 0, 0]);
    hinge.position.set(Math.sin(Math.PI) * (R + TK / 2 + 0.01), yAt(Math.PI), Math.cos(Math.PI) * (R + TK / 2 + 0.01));
    hinge.rotation.y = Math.PI;
    g.add(hinge);

    /* Fila de cristales redondos en la cara exterior de cada brazo */
    /* Cristal «de joyero»: facetas planas muy reflectantes (más fiable en
       móviles que la refracción real) con un toque iridiscente. */
    var crystal = phys({ color: 0xF4F8FF, roughness: 0.03, metalness: 0.85, clearcoat: 1, clearcoatRoughness: 0, iridescence: 0.5, iridescenceIOR: 1.8, envMapIntensity: 2.4, flatShading: true });
    var sr = 0.033;
    var stone = lathe([[0, -sr * 0.9], [sr, -sr * 0.05], [sr, sr * 0.08], [sr * 0.55, sr * 0.45], [0, sr * 0.45]], 8);
    var Y = new T.Vector3(0, 1, 0);
    var step = (sr * 2.15) / R;
    var span = 1.75;
    function pave(from, dir) {
      for (var a = from; Math.abs(a - from) < span; a += dir * step) {
        var n = new T.Vector3(Math.sin(a), 0, Math.cos(a));
        var m = add(g, stone, crystal, [n.x * (R + TK / 2 + 0.004), yAt(a) + 0.006, n.z * (R + TK / 2 + 0.004)]);
        m.quaternion.setFromUnitVectors(Y, n.clone().add(new T.Vector3(0, 0.35, 0)).normalize());
        m.rotateY(a * 3);
      }
    }
    pave(a0 + 0.16, 1);
    pave(a1 - 0.16, -1);

    /* Corazones tallados en los extremos, mirándose */
    var size = 0.3;
    var gemGeo = heartGem(size, size * 0.2, size * 0.42);
    var heartCrystal = phys({ color: 0xF6F9FF, roughness: 0.02, metalness: 0.8, clearcoat: 1, clearcoatRoughness: 0, iridescence: 0.7, iridescenceIOR: 1.8, envMapIntensity: 2.8, flatShading: true });
    var outline = gemGeo.userData.outline;
    var prongGeo = new T.SphereGeometry(0.017, 14, 10);
    function heartAtEnd(a, towardGap) {
      var n = new T.Vector3(Math.sin(a), 0, Math.cos(a));
      var d = new T.Vector3(Math.cos(a), 0, -Math.sin(a)).multiplyScalar(towardGap);
      var z = n.clone().add(new T.Vector3(0, 0.7, 0)).normalize();
      var yAxis = d.clone().negate();
      var xAxis = new T.Vector3().crossVectors(yAxis, z).normalize();
      var set = new T.Group();
      /* Cesta de plata debajo del cristal */
      add(set, heart(size * 0.86, 0.05, 0.012), metal, [0, 0.004, -0.05]);
      add(set, gemGeo, heartCrystal);
      /* Garras: dos en los lóbulos y una en la punta */
      [5, 27, 16].forEach(function (j) {
        var p = outline[j];
        add(set, prongGeo, metal, [p[0] * 1.03, p[1] * 1.03, size * 0.035], null, [1, 1, 0.8]);
      });
      set.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(xAxis, yAxis, z));
      var end = new T.Vector3(n.x * (R + TK / 2), yAt(a), n.z * (R + TK / 2));
      set.position.copy(end).add(n.clone().multiplyScalar(0.035)).add(d.clone().multiplyScalar(size * 0.3));
      g.add(set);
      /* Puente de metal entre la banda y el corazón */
      add(g, new T.SphereGeometry(0.045, 20, 14), metal, [end.x + n.x * 0.005, end.y, end.z + n.z * 0.005], null, [1, 0.9, 1]);
    }
    heartAtEnd(a0 + 0.02, -1);
    heartAtEnd(a1 - 0.02, 1);

    /* Inclinado hacia la cámara, como en la foto */
    g.rotation.x = 0.5;
    g.userData.spin = 'sway';
    return g;
  };

  /* --------------------------- Bombones (8) --------------------------- */
  MODELS.chocolate = function () {
    var g = new T.Group();
    add(g, rbox(1.95, 0.24, 1.35, 0.06), MAT.wine(), [0, -0.3, 0]);
    add(g, rbox(1.8, 0.05, 1.2, 0.02), MAT.goldSoft(), [0, -0.17, 0]);
    var dark = std(0x3A1C10, 0.38);
    var milk = std(0x6E3D22, 0.42);
    var white = std(0xF1E4D0, 0.5);
    var cup = std(0x5E1A2E, 0.7);
    var dome = new T.SphereGeometry(0.21, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
    var ball = new T.SphereGeometry(0.19, 32, 24);
    var spots = [[-0.58, -0.3], [0, -0.3], [0.58, -0.3], [-0.58, 0.3], [0, 0.3], [0.58, 0.3]];
    spots.forEach(function (p, i) {
      add(g, new T.CylinderGeometry(0.25, 0.22, 0.07, 32), cup, [p[0], -0.11, p[1]]);
      var y = -0.07;
      var k = i % 4;
      if (k === 0) add(g, heart(0.38, 0.1, 0.04), dark, [p[0], y + 0.07, p[1]], [-Math.PI / 2, 0, 0]);
      else if (k === 1) {
        add(g, ball, milk, [p[0], y + 0.17, p[1]]);
      } else if (k === 2) {
        add(g, dome, white, [p[0], y, p[1]]);
        add(g, new T.TorusGeometry(0.1, 0.018, 8, 30), milk, [p[0], y + 0.18, p[1]], [Math.PI / 2, 0, 0]);
      } else {
        add(g, rbox(0.34, 0.15, 0.34, 0.04), dark, [p[0], y + 0.07, p[1]]);
        for (var j = 0; j < 3; j++) add(g, new T.BoxGeometry(0.3, 0.012, 0.02), white, [p[0], y + 0.152, p[1] - 0.09 + j * 0.09], [0, 0.4, 0]);
      }
    });
    /* Tapa apoyada detrás */
    var lid = new T.Group();
    add(lid, rbox(1.95, 0.12, 1.35, 0.05), MAT.wine());
    add(lid, new T.BoxGeometry(0.16, 0.13, 1.37), MAT.gold());
    add(lid, heart(0.4, 0.05, 0.02), MAT.gold(), [0.55, 0.08, 0.3], [-Math.PI / 2, 0, 0]);
    lid.position.set(0, 0.25, -0.85);
    lid.rotation.x = -1.2;
    g.add(lid);
    g.rotation.x = 0.25;
    return g;
  };

  /* ------------------------ Llavero patito (10) ------------------------ */
  /* Patito amarillo brillante con su anilla, cadenita y un corazón. */
  MODELS.duck = function () {
    var g = new T.Group();
    var S = new T.SphereGeometry(1, 48, 32);
    var yellow = phys({ color: 0xFFBE0F, roughness: 0.24, clearcoat: 1, clearcoatRoughness: 0.12 });
    var orange = phys({ color: 0xFF8A1F, roughness: 0.25, clearcoat: 0.9 });
    var black = MAT.blackGloss();
    var white = MAT.paperWhite();
    var blush = phys({ color: 0xFF9BA8, roughness: 0.6, transparent: true, opacity: 0.75 });
    var silver = MAT.silver();

    var duck = new T.Group();
    /* Cuerpo y colita levantada */
    add(duck, S, yellow, [0, -0.42, -0.05], null, [0.62, 0.46, 0.72]);
    var tail = lathe([[0, 0], [0.2, 0.02], [0.17, 0.16], [0.08, 0.3], [0, 0.36]], 32);
    add(duck, tail, yellow, [0, -0.26, -0.66], [-0.95, 0, 0]);
    /* Alas */
    [-1, 1].forEach(function (s) {
      add(duck, S, yellow, [s * 0.53, -0.36, -0.1], [0.25, s * 0.15, s * -0.3], [0.1, 0.22, 0.4]);
    });
    /* Cabeza */
    add(duck, S, yellow, [0, 0.2, 0.2], null, [0.42, 0.4, 0.4]);
    /* Pico: dos mitades aplanadas */
    add(duck, S, orange, [0, 0.12, 0.6], [0.12, 0, 0], [0.2, 0.06, 0.16]);
    add(duck, S, orange, [0, 0.06, 0.56], [0.2, 0, 0], [0.16, 0.05, 0.12]);
    /* Ojos con brillo y mofletes */
    [-1, 1].forEach(function (s) {
      add(duck, S, black, [s * 0.16, 0.3, 0.52], null, [0.065, 0.08, 0.04]);
      add(duck, S, white, [s * 0.16 + 0.02, 0.33, 0.555], null, 0.018);
      add(duck, S, blush, [s * 0.28, 0.14, 0.45], [0, s * 0.6, 0], [0.07, 0.04, 0.02]);
    });
    /* Mechoncito en la cabeza */
    var tuft = new T.CatmullRomCurve3([
      new T.Vector3(0, 0.56, 0.18), new T.Vector3(0.02, 0.68, 0.16), new T.Vector3(0.1, 0.72, 0.1), new T.Vector3(0.12, 0.66, 0.06),
    ]);
    add(duck, taperTube(tuft, 30, 0.035, 10, 0.4), yellow);
    g.add(duck);

    /* Argolla atornillada, cadenita y anilla grande */
    add(g, new T.CylinderGeometry(0.03, 0.03, 0.08, 16), silver, [0, 0.62, 0.2]);
    add(g, new T.TorusGeometry(0.06, 0.016, 10, 24), silver, [0, 0.72, 0.2], [0, Math.PI / 2, 0]);
    for (var i = 0; i < 4; i++) {
      add(g, new T.TorusGeometry(0.05, 0.014, 8, 20), silver, [0, 0.83 + i * 0.085, 0.2], [0, i % 2 ? 0 : Math.PI / 2, Math.PI / 2]);
    }
    add(g, new T.TorusGeometry(0.3, 0.028, 14, 64), silver, [0, 1.42, 0.2], [0, 0.5, 0]);
    /* Corazoncito colgando de la anilla */
    add(g, new T.TorusGeometry(0.04, 0.012, 8, 18), MAT.gold(), [0.28, 1.2, 0.3], [0, Math.PI / 2, 0]);
    add(g, heart(0.2, 0.05, 0.02), MAT.wine(), [0.3, 1.05, 0.31], [0, -0.2, -0.15]);
    return g;
  };

  /* ----------------------------- Sushi (11) ---------------------------- */
  MODELS.sushi = function () {
    var g = new T.Group();
    var bump = noiseTex(128, 3);
    var rice = std(0xFAF6EE, 0.9, 0, { bumpMap: bump, bumpScale: 0.04 });
    var salmonTex = canvasTex(256, 128, function (x, w, h) {
      x.fillStyle = '#F2773F';
      x.fillRect(0, 0, w, h);
      x.strokeStyle = 'rgba(255,236,220,.75)';
      x.lineWidth = 6;
      for (var i = -2; i < 10; i++) {
        x.beginPath();
        x.moveTo(i * 32, 0);
        x.quadraticCurveTo(i * 32 + 22, h / 2, i * 32 + 6, h);
        x.stroke();
      }
    });
    var salmon = phys({ map: salmonTex, roughness: 0.32, clearcoat: 0.6 });
    add(g, rbox(2.3, 0.08, 1.2, 0.035), std(0x221B1F, 0.45), [0, -0.36, 0]);
    [[-0.68, 0.05], [-0.12, -0.1]].forEach(function (p, i) {
      add(g, rbox(0.6, 0.22, 0.32, 0.1), rice, [p[0], -0.2, p[1]], [0, 0.2 - i * 0.3, 0]);
      add(g, rbox(0.7, 0.07, 0.38, 0.03), salmon, [p[0], -0.06, p[1]], [0, 0.2 - i * 0.3, 0.06]);
    });
    var nori = std(0x1C2A1F, 0.65);
    var center = phys({ color: 0xF06A3A, roughness: 0.3, clearcoat: 0.4 });
    [[0.5, -0.12], [0.88, 0.16]].forEach(function (p) {
      var m = new T.Group();
      add(m, new T.CylinderGeometry(0.2, 0.2, 0.26, 40, 1, true), nori);
      add(m, new T.CylinderGeometry(0.18, 0.18, 0.262, 40), rice);
      add(m, new T.CylinderGeometry(0.07, 0.07, 0.266, 20), center);
      add(m, new T.BoxGeometry(0.04, 0.267, 0.07), std(0x7FB75A, 0.5), [0.09, 0, 0.05]);
      m.position.set(p[0], -0.19, p[1]);
      g.add(m);
    });
    add(g, new T.SphereGeometry(0.08, 20, 14), std(0x9CC15A, 0.8), [0.2, -0.29, 0.35], null, [1.2, 0.6, 1]);
    var wood = std(0x9B6A45, 0.55);
    [0, 0.09].forEach(function (dz, i) {
      add(g, new T.CylinderGeometry(0.018, 0.028, 1.9, 12), wood, [0, -0.28, 0.48 + dz], [0, 0.08 * (i ? -1 : 1), Math.PI / 2]);
    });
    g.rotation.x = 0.2;
    return g;
  };

  /* ------------------------ Pack de braguitas (14) --------------------- */
  MODELS.panties = function () {
    var g = new T.Group();
    var shape = new T.Shape();
    shape.moveTo(-0.6, 0.4);
    shape.lineTo(0.6, 0.4);
    shape.lineTo(0.6, 0.18);
    shape.quadraticCurveTo(0.22, 0.02, 0.13, -0.5);
    shape.quadraticCurveTo(0, -0.54, -0.13, -0.5);
    shape.quadraticCurveTo(-0.22, 0.02, -0.6, 0.18);
    shape.lineTo(-0.6, 0.4);
    var bodyGeo = extrude(shape, 0.04, 0.03, false);
    var dot = new T.SphereGeometry(0.032, 12, 8);

    function fabric(color) {
      return phys({ color: color, roughness: 0.55, sheen: 1, sheenRoughness: 0.4, sheenColor: new T.Color(0xFFFFFF) });
    }

    function piece(color, laceColor) {
      var p = new T.Group();
      var cloth = fabric(color);
      var lace = std(laceColor, 0.6);
      add(p, bodyGeo, cloth);
      /* Cinturilla y puntilla de encaje */
      add(p, rbox(1.24, 0.08, 0.1, 0.035), cloth, [0, 0.4, 0.02]);
      for (var x = -0.57; x <= 0.58; x += 0.065) add(p, dot, lace, [x, 0.45, 0.04]);
      /* Ribete de las piernas */
      [-1, 1].forEach(function (s) {
        var c = new T.QuadraticBezierCurve3(
          new T.Vector3(s * 0.6, 0.18, 0.06), new T.Vector3(s * 0.22, 0.02, 0.06), new T.Vector3(s * 0.13, -0.5, 0.06));
        add(p, new T.TubeGeometry(c, 24, 0.022, 8), lace);
      });
      /* Lacito delante */
      var bow = new T.Group();
      [-1, 1].forEach(function (s) {
        add(bow, extrude(wingShape(0.1, 0.05), 0.02, 0.012), lace, [s * 0.012, 0, 0], [0, 0, s < 0 ? Math.PI : 0]);
      });
      add(bow, dot, lace, null, null, 0.8);
      bow.position.set(0, 0.3, 0.09);
      p.add(bow);
      return p;
    }

    var a = piece(0xE9A3B4, 0xFFF6EE);   /* rosa empolvado */
    var b = piece(0x8C2442, 0xF4C6D2);   /* granate */
    var c = piece(0xF7E8DA, 0xD98A9C);   /* marfil */
    a.position.set(-0.5, 0.06, -0.12); a.rotation.z = 0.3;
    c.position.set(0.5, 0.06, -0.12); c.rotation.z = -0.3;
    b.position.set(0, -0.02, 0.1);
    g.add(a, c, b);
    /* Etiqueta con corazón */
    var tag = new T.Group();
    add(tag, new T.CylinderGeometry(0.006, 0.006, 0.22, 6), MAT.gold(), [0, 0.11, 0]);
    add(tag, rbox(0.3, 0.2, 0.02, 0.01), MAT.paperWhite());
    add(tag, heart(0.11, 0.02, 0.006), MAT.wine(), [0, 0, 0.02]);
    tag.position.set(0.42, 0.14, 0.2);
    tag.rotation.z = -0.25;
    g.add(tag);
    g.userData.spin = 'sway';
    return g;
  };

  /* ---------------------------- Acertijo (15) -------------------------- */
  MODELS.puzzle = function () {
    function piece() {
      var s = new T.Shape();
      s.moveTo(-0.5, -0.5);
      s.lineTo(0.5, -0.5);
      s.lineTo(0.5, -0.12);
      s.bezierCurveTo(0.8, -0.32, 0.8, 0.32, 0.5, 0.12);
      s.lineTo(0.5, 0.5);
      s.lineTo(0.12, 0.5);
      s.bezierCurveTo(0.32, 0.8, -0.32, 0.8, -0.12, 0.5);
      s.lineTo(-0.5, 0.5);
      s.lineTo(-0.5, 0.12);
      s.bezierCurveTo(-0.22, 0.32, -0.22, -0.32, -0.5, -0.12);
      s.lineTo(-0.5, -0.5);
      return extrude(s, 0.12, 0.04);
    }
    var g = new T.Group();
    var a = add(g, piece(), MAT.gold(), [-0.5, 0.1, 0], [0.1, 0.25, 0.12]);
    var curve = new T.CatmullRomCurve3([
      new T.Vector3(-0.17, 0.17, 0), new T.Vector3(-0.12, 0.3, 0), new T.Vector3(0, 0.35, 0),
      new T.Vector3(0.14, 0.3, 0), new T.Vector3(0.16, 0.16, 0), new T.Vector3(0.05, 0.06, 0),
      new T.Vector3(0, -0.02, 0), new T.Vector3(0, -0.1, 0),
    ]);
    add(a, new T.TubeGeometry(curve, 48, 0.045, 12), MAT.wine(), [0, -0.02, 0.12]);
    add(a, new T.SphereGeometry(0.055, 20, 16), MAT.wine(), [0, -0.26, 0.12]);
    var b = add(g, piece(), MAT.wine(), [0.6, -0.25, 0.15], [-0.15, -0.3, -0.35]);
    add(b, heart(0.36, 0.05, 0.02), MAT.gold(), [0, 0, 0.11]);
    g.userData.spin = 'sway';
    return g;
  };

  /* ----------------------------- Cena (16) ----------------------------- */
  MODELS.cloche = function () {
    var g = new T.Group();
    var silver = MAT.silver();
    add(g, lathe([[0, -0.5], [0.95, -0.5], [1.08, -0.43], [1.1, -0.4], [1.05, -0.39], [0.5, -0.44], [0, -0.44]]), silver);
    var pts = [];
    for (var i = 0; i <= 20; i++) {
      var a = (i / 20) * (Math.PI / 2);
      pts.push([Math.cos(a) * 0.86, Math.sin(a) * 0.8 - 0.4]);
    }
    pts.unshift([0.9, -0.42]);
    add(g, lathe(pts), silver);
    add(g, new T.TorusGeometry(0.88, 0.03, 10, 80), silver, [0, -0.41, 0], [Math.PI / 2, 0, 0]);
    add(g, new T.CylinderGeometry(0.05, 0.08, 0.1, 20), MAT.gold(), [0, 0.43, 0]);
    add(g, new T.SphereGeometry(0.1, 24, 16), MAT.gold(), [0, 0.53, 0]);
    add(g, heart(0.3, 0.05, 0.02), MAT.wine(), [0.35, 0.05, 0.71], [-0.35, 0.45, 0]);
    return g;
  };

  /* --------------------------- Palomitas (18) -------------------------- */
  MODELS.popcorn = function () {
    var g = new T.Group();
    var stripes = canvasTex(512, 64, function (x, w, h) {
      for (var i = 0; i < 16; i++) {
        x.fillStyle = i % 2 ? '#FFF8F0' : '#A61F3E';
        x.fillRect((i * w) / 16, 0, w / 16 + 1, h);
      }
    });
    add(g, lathe([[0, -0.85], [0.46, -0.85], [0.62, 0.42], [0.66, 0.44], [0.64, 0.47], [0.6, 0.45]], 64),
      std(0xFFFFFF, 0.5, 0, { map: stripes, side: T.DoubleSide }));
    add(g, new T.TorusGeometry(0.63, 0.025, 8, 64), MAT.gold(), [0, 0.45, 0], [Math.PI / 2, 0, 0]);
    var kernelGeos = [];
    for (var v = 0; v < 6; v++) {
      var kg = new T.IcosahedronGeometry(0.1, 1);
      var p = kg.attributes.position;
      for (var i = 0; i < p.count; i++) {
        var f = 0.75 + Math.random() * 0.55;
        p.setXYZ(i, p.getX(i) * f, p.getY(i) * f, p.getZ(i) * f);
      }
      kg.computeVertexNormals();
      kernelGeos.push(kg);
    }
    var cream = std(0xFFF1CF, 0.9);
    var butter = std(0xF3D488, 0.75);
    for (var k = 0; k < 80; k++) {
      var r = Math.sqrt(Math.random()) * 0.6;
      var a = Math.random() * Math.PI * 2;
      var y = 0.42 + (1 - (r / 0.62) * (r / 0.62)) * 0.38 + Math.random() * 0.08;
      add(g, kernelGeos[k % 6], k % 5 ? cream : butter, [Math.cos(a) * r, y, Math.sin(a) * r], [Math.random() * 3, Math.random() * 3, 0]);
    }
    for (var j = 0; j < 4; j++) {
      add(g, kernelGeos[j], cream, [-0.75 - j * 0.12, -0.8, 0.35 - j * 0.15], [j, j * 2, 0]);
    }
    /* Dos entradas de cine */
    var ticket = canvasTex(256, 112, function (x, w, h) {
      x.fillStyle = '#8C2442';
      x.fillRect(0, 0, w, h);
      x.strokeStyle = '#F4DFAE';
      x.lineWidth = 3;
      x.setLineDash([6, 5]);
      x.strokeRect(8, 8, w - 16, h - 16);
      x.beginPath(); x.moveTo(188, 8); x.lineTo(188, h - 8); x.stroke();
      x.fillStyle = '#F4DFAE';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.font = '700 34px Georgia, serif';
      x.fillText('CINE', 98, h / 2 - 10);
      x.font = '16px Georgia, serif';
      x.fillText('ENTRADA · 1', 98, h / 2 + 22);
      x.font = '700 28px Georgia, serif';
      x.fillText('♥', 222, h / 2);
    });
    var tm = std(0xFFFFFF, 0.6, 0, { map: ticket });
    var edge = std(0x8C2442, 0.6);
    [[0.72, -0.82, 0.42, -0.35], [0.82, -0.79, 0.22, 0.2]].forEach(function (p) {
      add(g, new T.BoxGeometry(0.62, 0.012, 0.27), [edge, edge, tm, edge, edge, edge], [p[0], p[1], p[2]], [0, p[3], 0]);
    });
    return g;
  };

  /* ---------------------------- Desayuno (20) -------------------------- */
  MODELS.coffee = function () {
    var g = new T.Group();
    var ceramic = phys({ color: 0xFBF6EE, roughness: 0.22, clearcoat: 0.9 });
    add(g, lathe([[0, -0.45], [0.36, -0.45], [0.41, -0.41], [0.52, 0.05], [0.56, 0.3], [0.58, 0.34], [0.55, 0.35], [0.53, 0.31], [0.49, 0.05], [0.4, -0.36], [0, -0.36]]), ceramic);
    var latte = canvasTex(256, 256, function (x, w, h) {
      var gr = x.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2);
      gr.addColorStop(0, '#8A5634');
      gr.addColorStop(1, '#5A321C');
      x.fillStyle = gr;
      x.fillRect(0, 0, w, h);
      x.save();
      x.translate(w / 2, h / 2 + 10);
      x.scale(3.6, 3.6);
      x.beginPath();
      x.moveTo(0, 12);
      x.bezierCurveTo(-14, 2, -18, -8, -10, -13);
      x.bezierCurveTo(-5, -16, -1, -12, 0, -8);
      x.bezierCurveTo(1, -12, 5, -16, 10, -13);
      x.bezierCurveTo(18, -8, 14, 2, 0, 12);
      x.fillStyle = '#F4E2C8';
      x.fill();
      x.restore();
    });
    add(g, new T.CircleGeometry(0.535, 48), phys({ map: latte, roughness: 0.3, clearcoat: 0.5 }), [0, 0.28, 0], [-Math.PI / 2, 0, 0]);
    add(g, new T.TorusGeometry(0.565, 0.012, 8, 64), MAT.gold(), [0, 0.345, 0], [Math.PI / 2, 0, 0]);
    add(g, new T.TorusGeometry(0.17, 0.045, 14, 32, Math.PI * 1.3), ceramic, [0.55, -0.02, 0], [0, 0, -Math.PI * 0.65]);
    add(g, lathe([[0, -0.53], [0.82, -0.5], [0.88, -0.44], [0.85, -0.43], [0.3, -0.46], [0, -0.46]]), ceramic);
    add(g, new T.TorusGeometry(0.86, 0.01, 8, 80), MAT.gold(), [0, -0.44, 0], [Math.PI / 2, 0, 0]);
    var steam = new T.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.22, depthWrite: false });
    [-0.15, 0.12].forEach(function (x0, i) {
      var c = new T.CatmullRomCurve3([
        new T.Vector3(x0, 0.4, 0), new T.Vector3(x0 + 0.08, 0.6, 0.02),
        new T.Vector3(x0 - 0.06, 0.8, 0), new T.Vector3(x0 + 0.05, 1.0 - i * 0.08, 0),
      ]);
      add(g, new T.TubeGeometry(c, 32, 0.03, 8), steam);
    });
    g.rotation.x = 0.2;
    return g;
  };

  /* ------------------------------ Cita (22) ---------------------------- */
  MODELS.pin = function () {
    var g = new T.Group();
    add(g, lathe([[0, -1.0], [0.06, -0.8], [0.18, -0.5], [0.32, -0.15], [0.4, 0.1], [0.42, 0.3], [0.38, 0.5], [0.27, 0.66], [0.12, 0.74], [0, 0.76]]), MAT.wine());
    add(g, heart(0.36, 0.06, 0.03), MAT.gold(), [0, 0.3, 0.42]);
    var mapTex = canvasTex(512, 256, function (x, w, h) {
      x.fillStyle = '#F5EAD7';
      x.fillRect(0, 0, w, h);
      x.strokeStyle = '#E2CDB0';
      x.lineWidth = 10;
      [[0, 60, w, 90], [0, 200, w, 150], [140, 0, 180, h], [380, 0, 340, h]].forEach(function (l) {
        x.beginPath(); x.moveTo(l[0], l[1]); x.lineTo(l[2], l[3]); x.stroke();
      });
      x.fillStyle = '#CFE3D0';
      x.fillRect(200, 20, 110, 60);
      x.strokeStyle = '#A61F3E';
      x.lineWidth = 5;
      x.setLineDash([12, 10]);
      x.beginPath();
      x.moveTo(40, 220);
      x.bezierCurveTo(150, 120, 300, 230, 470, 70);
      x.stroke();
    });
    var mm = std(0xFFFFFF, 0.85, 0, { map: mapTex, side: T.DoubleSide });
    for (var i = 0; i < 3; i++) {
      var panel = add(g, new T.PlaneGeometry(0.78, 1.25), mm, [(i - 1) * 0.75, -1.02 + (i === 1 ? 0.04 : 0), 0.05], [-Math.PI / 2, (i === 1 ? 0 : (i === 0 ? 0.12 : -0.12)), 0]);
      var uv = panel.geometry.attributes.uv;
      for (var k = 0; k < uv.count; k++) uv.setX(k, (uv.getX(k) + i) / 3);
    }
    return g;
  };

  /* ------------------------ Polvos sueltos (4) ------------------------- */
  MODELS.powder = function () {
    var g = new T.Group();
    var frosted = phys({ color: 0xF4CBD5, roughness: 0.38, clearcoat: 0.7, sheen: 0.5, sheenColor: new T.Color(0xFFFFFF) });
    var black = phys({ color: 0x1B1417, roughness: 0.2, clearcoat: 1 });
    add(g, lathe([[0, -0.62], [0.68, -0.62], [0.72, -0.58], [0.72, -0.12], [0.69, -0.1], [0, -0.1]]), frosted);
    add(g, new T.CylinderGeometry(0.62, 0.62, 0.02, 48), std(0xE9C6A2, 1), [0, -0.09, 0]);
    var sifter = MAT.paperWhite();
    for (var r = 0.12; r < 0.6; r += 0.12) add(g, new T.TorusGeometry(r, 0.008, 6, 48), sifter, [0, -0.075, 0], [Math.PI / 2, 0, 0]);
    add(g, new T.TorusGeometry(0.705, 0.025, 10, 64), MAT.gold(), [0, -0.11, 0], [Math.PI / 2, 0, 0]);
    /* Tapa abierta */
    var lid = new T.Group();
    add(lid, new T.CylinderGeometry(0.74, 0.74, 0.26, 64), black);
    add(lid, new T.TorusGeometry(0.745, 0.02, 8, 64), MAT.gold(), [0, -0.06, 0], [Math.PI / 2, 0, 0]);
    add(lid, heart(0.3, 0.03, 0.01), MAT.gold(), [0, 0.14, 0], [-Math.PI / 2, 0, 0]);
    lid.position.set(0, 0.42, -0.62);
    lid.rotation.x = 1.05;
    g.add(lid);
    /* Borla */
    var puff = new T.Group();
    add(puff, new T.SphereGeometry(1, 40, 24), phys({ color: 0xFBEFE6, roughness: 0.95, sheen: 1, sheenColor: new T.Color(0xFFFFFF) }), null, null, [0.36, 0.1, 0.36]);
    add(puff, new T.TorusGeometry(0.1, 0.025, 8, 24), MAT.wine(), [0, 0.1, 0], [0, 0, 0]);
    puff.position.set(0.72, -0.56, 0.62);
    puff.rotation.z = 0.12;
    g.add(puff);
    return g;
  };

  /* ------------------------ Hotel burbuja (22) ------------------------- */
  MODELS.bubble = function () {
    var g = new T.Group();
    var wood = std(0x9B6A45, 0.6);
    add(g, new T.CylinderGeometry(1.15, 1.18, 0.1, 64), wood, [0, -0.55, 0]);
    add(g, new T.CylinderGeometry(1.3, 1.3, 0.04, 64), std(0x3E5B3A, 0.95), [0, -0.62, 0]);
    /* Cama */
    add(g, rbox(0.95, 0.2, 0.7, 0.05), std(0x7A5236, 0.6), [0, -0.4, -0.05]);
    add(g, rbox(0.92, 0.12, 0.68, 0.05), MAT.paperWhite(), [0, -0.25, -0.05]);
    add(g, rbox(0.94, 0.06, 0.45, 0.03), MAT.wine(), [0, -0.18, 0.08]);
    add(g, new T.SphereGeometry(1, 24, 16), MAT.paperWhite(), [-0.22, -0.16, -0.28], null, [0.18, 0.06, 0.1]);
    add(g, new T.SphereGeometry(1, 24, 16), MAT.paperWhite(), [0.22, -0.16, -0.28], null, [0.18, 0.06, 0.1]);
    add(g, heart(0.16, 0.03, 0.01), MAT.gold(), [0, -0.14, 0.15], [-Math.PI / 2, 0, 0]);
    /* Lamparita */
    add(g, new T.CylinderGeometry(0.03, 0.05, 0.25, 12), MAT.gold(), [0.62, -0.38, -0.2]);
    add(g, new T.SphereGeometry(0.08, 20, 14), new T.MeshBasicMaterial({ color: 0xFFD99A }), [0.62, -0.2, -0.2]);
    var light = new T.PointLight(0xFFC27A, 0.9, 2.4);
    light.position.set(0.62, -0.15, -0.2);
    g.add(light);
    /* Burbuja */
    var dome = add(g, new T.SphereGeometry(1.08, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2),
      phys({ color: 0xFFFFFF, roughness: 0.03, clearcoat: 1, transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide, envMapIntensity: 1.8 }), [0, -0.5, 0]);
    dome.renderOrder = 3;
    add(g, new T.TorusGeometry(1.08, 0.025, 10, 96), MAT.paperWhite(), [0, -0.5, 0], [Math.PI / 2, 0, 0]);
    /* Lucecitas en la base y estrellas */
    var bulb = new T.MeshBasicMaterial({ color: 0xFFE2A8 });
    var bg = new T.SphereGeometry(0.022, 10, 8);
    for (var i = 0; i < 28; i++) {
      var a = (i / 28) * Math.PI * 2;
      add(g, bg, bulb, [Math.cos(a) * 1.12, -0.48, Math.sin(a) * 1.12]);
    }
    var starM = new T.MeshBasicMaterial({ color: 0xFFF4D6 });
    var sg = extrude(starShape(0.07, 0.03, 5), 0.015, 0.005);
    [[-0.7, 0.95, -0.3], [0.5, 1.1, -0.4], [0.05, 1.25, 0.1], [0.85, 0.75, 0.2], [-0.35, 1.15, 0.35]].forEach(function (p, k) {
      add(g, sg, starM, p, [0, 0, k], 0.6 + (k % 3) * 0.3);
    });
    add(g, new T.SphereGeometry(0.13, 24, 16), new T.MeshBasicMaterial({ color: 0xFFF1D6 }), [-0.95, 1.2, -0.6]);
    return g;
  };

  /* ----------------------- Tarro de razones (13) ----------------------- */
  MODELS.jar = function () {
    var g = new T.Group();
    var colors = [0xFFF4E2, 0xF7D6DE, 0xFBE7C6, 0xE8B4C3, 0xFFFFFF];
    var paperMats = colors.map(function (c) { return std(c, 0.85); });
    var slip = new T.BoxGeometry(0.2, 0.11, 0.03);
    for (var i = 0; i < 46; i++) {
      var r = Math.sqrt(Math.random()) * 0.42;
      var a = Math.random() * Math.PI * 2;
      add(g, slip, paperMats[i % paperMats.length], [Math.cos(a) * r, -0.82 + Math.random() * 1.0, Math.sin(a) * r], [Math.random() * 3, Math.random() * 3, Math.random() * 3]);
    }
    var hg = heart(0.14, 0.04, 0.015);
    var hm = [MAT.wine(), MAT.rose(), MAT.gold()];
    for (var j = 0; j < 9; j++) {
      var rr = Math.sqrt(Math.random()) * 0.38;
      var aa = Math.random() * Math.PI * 2;
      add(g, hg, hm[j % 3], [Math.cos(aa) * rr, -0.75 + Math.random() * 0.9, Math.sin(aa) * rr], [Math.random(), Math.random() * 3, Math.random()]);
    }
    var glass = phys({ color: 0xFFFFFF, roughness: 0.04, clearcoat: 1, transparent: true, opacity: 0.22, depthWrite: false, envMapIntensity: 1.8 });
    var jar = add(g, lathe([[0, -0.92], [0.52, -0.92], [0.56, -0.88], [0.56, 0.28], [0.5, 0.42], [0.42, 0.5], [0.42, 0.62], [0, 0.62]]), glass);
    jar.renderOrder = 2;
    add(g, new T.CylinderGeometry(0.46, 0.46, 0.14, 48), MAT.gold(), [0, 0.68, 0]);
    add(g, new T.TorusGeometry(0.46, 0.025, 8, 64), MAT.goldSoft(), [0, 0.62, 0], [Math.PI / 2, 0, 0]);
    add(g, new T.TorusGeometry(0.43, 0.03, 10, 64), MAT.wine(), [0, 0.53, 0], [Math.PI / 2, 0, 0]);
    var bow = bowOn(g, 0.53, MAT.wine(), 0.55);
    bow.position.z = 0.45;
    /* Un papelito enrollado asomando */
    add(g, new T.CylinderGeometry(0.05, 0.05, 0.42, 16), MAT.paperWhite(), [0.15, 0.9, 0.05], [0.2, 0, -0.35]);
    add(g, new T.TorusGeometry(0.055, 0.012, 6, 16), MAT.wine(), [0.15, 0.9, 0.05], [Math.PI / 2 + 0.2, 0, -0.35]);
    return g;
  };

  /* --------------------------- Álbum (5) ------------------------------ */
  MODELS.gallery = function () {
    var g = new T.Group();
    function photoTex(kind) {
      return canvasTex(128, 128, function (x, w, h) {
        var gr = x.createLinearGradient(0, 0, 0, h);
        if (kind === 0) { gr.addColorStop(0, '#F6B38A'); gr.addColorStop(0.55, '#E57B8C'); gr.addColorStop(0.56, '#3F6F96'); gr.addColorStop(1, '#2B4D6E'); }
        else if (kind === 1) { gr.addColorStop(0, '#1C2342'); gr.addColorStop(1, '#4A2B4F'); }
        else if (kind === 2) { gr.addColorStop(0, '#9FD0EA'); gr.addColorStop(0.6, '#E9D9B8'); gr.addColorStop(1, '#D9C29A'); }
        else { gr.addColorStop(0, '#F7D6DE'); gr.addColorStop(1, '#E8A3B4'); }
        x.fillStyle = gr;
        x.fillRect(0, 0, w, h);
        x.fillStyle = kind === 1 ? '#FFF4D6' : '#FFF1C9';
        x.beginPath();
        x.arc(kind === 1 ? 92 : 64, kind === 1 ? 34 : 62, kind === 1 ? 12 : 16, 0, Math.PI * 2);
        x.fill();
        if (kind === 3 || kind === 1) {
          x.fillStyle = '#A61F3E';
          x.font = '56px Georgia, serif';
          x.textAlign = 'center';
          x.fillText('♥', 50, 100);
        }
      });
    }
    var cover = phys({ color: 0x6E1F35, roughness: 0.55, clearcoat: 0.3, sheen: 0.4, sheenColor: new T.Color(0xFFB3C4) });
    var pageM = MAT.paperWhite();
    var white = std(0xFFFFFF, 0.6);
    function side(dir, photos) {
      var pivot = new T.Group();
      var s = new T.Group();
      add(s, rbox(1.02, 1.32, 0.05, 0.02), cover, [0, 0, -0.04]);
      add(s, rbox(0.96, 1.26, 0.05, 0.005), pageM, [0, 0, 0.01]);
      photos.forEach(function (p) {
        var pol = new T.Group();
        add(pol, new T.BoxGeometry(0.42, 0.5, 0.008), white);
        add(pol, new T.PlaneGeometry(0.36, 0.36), std(0xFFFFFF, 0.5, 0, { map: photoTex(p[3]) }), [0, 0.04, 0.005]);
        pol.position.set(p[0], p[1], 0.045);
        pol.rotation.z = p[2];
        s.add(pol);
      });
      s.position.x = dir * 0.51;
      pivot.add(s);
      pivot.rotation.y = dir * -0.38;
      g.add(pivot);
    }
    side(-1, [[-0.18, 0.26, 0.08, 0], [0.17, -0.3, -0.06, 1]]);
    side(1, [[0.16, 0.28, -0.05, 2], [-0.15, -0.28, 0.07, 3]]);
    /* Esquineras doradas, lomo y cinta */
    add(g, new T.CylinderGeometry(0.05, 0.05, 1.32, 16), cover, [0, 0, -0.06]);
    add(g, new T.BoxGeometry(0.05, 0.5, 0.005), MAT.wine(), [0.02, -0.85, 0.02], [0, 0, 0.1]);
    /* Una foto volando */
    var fly = new T.Group();
    add(fly, new T.BoxGeometry(0.42, 0.5, 0.008), white);
    add(fly, new T.PlaneGeometry(0.36, 0.36), std(0xFFFFFF, 0.5, 0, { map: photoTex(0) }), [0, 0.04, 0.005]);
    fly.position.set(0.55, 0.8, 0.35);
    fly.rotation.set(-0.2, -0.3, -0.25);
    g.add(fly);
    g.userData.spin = 'sway';
    return g;
  };

  /* -------------------------- Regalo genérico -------------------------- */
  function bowOn(parent, y, mat, scale) {
    var b = new T.Group();
    [-1, 1].forEach(function (s) {
      add(b, extrude(wingShape(0.45, 0.22), 0.06, 0.05), mat, [s * 0.04, 0, 0], [0, 0, s < 0 ? Math.PI - 0.5 : 0.5]);
    });
    add(b, new T.SphereGeometry(0.09, 20, 16), mat);
    b.position.y = y;
    b.scale.setScalar(scale || 1);
    parent.add(b);
    return b;
  }

  MODELS.gift = function () {
    var g = new T.Group();
    var gold = MAT.gold();
    add(g, rbox(1.3, 1.0, 1.3, 0.05), MAT.wine(), [0, -0.3, 0]);
    add(g, rbox(1.42, 0.26, 1.42, 0.05), MAT.wine(), [0, 0.3, 0]);
    add(g, new T.BoxGeometry(0.16, 1.02, 1.32), gold, [0, -0.3, 0]);
    add(g, new T.BoxGeometry(1.32, 1.02, 0.16), gold, [0, -0.3, 0]);
    add(g, new T.BoxGeometry(0.16, 0.28, 1.44), gold, [0, 0.3, 0]);
    add(g, new T.BoxGeometry(1.44, 0.28, 0.16), gold, [0, 0.3, 0]);
    bowOn(g, 0.48, gold, 1.2);
    return g;
  };

  /* ------------------- Calendario de adviento (24) -------------------- */
  MODELS.adventCal = function () {
    var g = new T.Group();
    var W = 1.6;
    var H = 1.95;
    var D = 0.32;
    var cols = 4;
    var rows = 6;
    var gx0 = -0.68;
    var gx1 = 0.68;
    var gy0 = -0.88;
    var gy1 = 0.52;
    var cw = (gx1 - gx0) / cols;
    var ch = (gy1 - gy0) / rows;
    var openCell = { c: 3, r: 0 }; /* abajo a la derecha */
    var order = [7, 19, 3, 12, 22, 9, 15, 1, 18, 5, 24, 11, 2, 14, 21, 8, 16, 4, 23, 10, 6, 20, 13, 17];

    var front = canvasTex(800, 975, function (x, w, h) {
      var sx = w / W;
      var sy = h / H;
      function px(X) { return (X + W / 2) * sx; }
      function py(Y) { return (H / 2 - Y) * sy; }
      var gr = x.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#9C2B48');
      gr.addColorStop(1, '#5E1A2E');
      x.fillStyle = gr;
      x.fillRect(0, 0, w, h);
      x.strokeStyle = '#E8C77A';
      x.lineWidth = 6;
      x.strokeRect(14, 14, w - 28, h - 28);
      x.fillStyle = '#F4DFAE';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.font = 'italic 600 92px "Cormorant Garamond", Georgia, serif';
      x.fillText('Feliz Navidad', w / 2, py(0.74));
      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          var X = gx0 + c * cw + 0.02;
          var Y = gy0 + r * ch + 0.02;
          var isOpen = c === openCell.c && r === openCell.r;
          x.fillStyle = isOpen ? '#2A0F18' : 'rgba(255,248,240,.06)';
          x.fillRect(px(X), py(Y + ch - 0.04), (cw - 0.04) * sx, (ch - 0.04) * sy);
          x.strokeStyle = '#E8C77A';
          x.lineWidth = 3;
          x.strokeRect(px(X), py(Y + ch - 0.04), (cw - 0.04) * sx, (ch - 0.04) * sy);
          if (!isOpen) {
            x.fillStyle = '#FFF4E2';
            x.font = '600 56px "Cormorant Garamond", Georgia, serif';
            x.fillText(String(order[r * cols + c]), px(X + (cw - 0.04) / 2), py(Y + (ch - 0.04) / 2));
          }
        }
      }
    });
    var side = MAT.wineDeep();
    add(g, new T.BoxGeometry(W, H, D), [side, side, side, side, phys({ map: front, roughness: 0.45, clearcoat: 0.3 }), side]);
    /* Puertecita abierta con su chocolatina */
    var X = gx0 + openCell.c * cw + 0.02;
    var Y = gy0 + openCell.r * ch + 0.02;
    var dw = cw - 0.04;
    var dh = ch - 0.04;
    var hinge = new T.Group();
    hinge.position.set(X, Y + dh / 2, D / 2);
    var doorTex = canvasTex(128, 96, function (x, w, h) {
      x.fillStyle = '#7A2139';
      x.fillRect(0, 0, w, h);
      x.strokeStyle = '#E8C77A';
      x.lineWidth = 4;
      x.strokeRect(3, 3, w - 6, h - 6);
      x.fillStyle = '#FFF4E2';
      x.font = '600 54px Georgia, serif';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillText('24', w / 2, h / 2 + 2);
    });
    var doorFront = phys({ map: doorTex, roughness: 0.45 });
    var gold = MAT.goldSoft();
    add(hinge, new T.BoxGeometry(dw, dh, 0.015), [gold, gold, gold, gold, doorFront, gold], [dw / 2, 0, 0.008]);
    hinge.rotation.y = -1.9;
    g.add(hinge);
    add(g, extrude(starShape(0.08, 0.035, 5), 0.03, 0.01), MAT.gold(), [X + dw / 2, Y + dh / 2, D / 2 + 0.02]);
    /* Lazo dorado arriba */
    var bow = bowOn(g, H / 2 + 0.06, MAT.gold(), 0.9);
    bow.position.z = 0.02;
    add(g, new T.BoxGeometry(0.12, 0.04, D + 0.02), MAT.gold(), [0, H / 2 + 0.01, 0]);
    g.userData.spin = 'sway';
    return g;
  };

  /* ============================== ESCENA ============================== */
  function makeEnv(renderer) {
    var pm = new T.PMREMGenerator(renderer);
    var sc = new T.Scene();
    sc.add(new T.Mesh(new T.BoxGeometry(20, 20, 20), new T.MeshBasicMaterial({ color: 0x5A2D38, side: T.BackSide })));
    function panel(x, y, z, w, h, color, k) {
      var m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(k), side: T.DoubleSide }));
      m.position.set(x, y, z);
      m.lookAt(0, 0, 0);
      sc.add(m);
    }
    panel(0, 9, 2, 12, 8, 0xFFF3E4, 4);
    panel(-9, 3, 5, 6, 10, 0xFFD9AE, 3);
    panel(9, 2, -2, 5, 9, 0xF6B7C8, 2.4);
    panel(0, 2, 9.5, 16, 9, 0xFFF1E0, 2.2);
    panel(0, -9, 0, 14, 14, 0x5A2337, 1);
    var rt = pm.fromScene(sc, 0.03);
    pm.dispose();
    sc.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
    return rt;
  }

  function shadowTex() {
    return canvasTex(128, 128, function (x, w, h) {
      var gr = x.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
      gr.addColorStop(0, 'rgba(0,0,0,.55)');
      gr.addColorStop(0.5, 'rgba(0,0,0,.22)');
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = gr;
      x.fillRect(0, 0, w, h);
    }, false);
  }

  function easeOutBack(t) {
    var c1 = 1.5;
    var c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  /** Crea el visor 3D dentro de `host`. Devuelve { destroy }. */
  function createViewer(host, name, opts) {
    var reduced = UI.reducedMotion();
    var wrap = document.createElement('div');
    wrap.className = 'm3d';
    host.appendChild(wrap);

    var renderer;
    try {
      renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch (e) {
      wrap.parentNode.removeChild(wrap);
      return null;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setClearColor(0x000000, 0);
    var canvas = renderer.domElement;
    canvas.setAttribute('aria-hidden', 'true');
    wrap.appendChild(canvas);

    var scene = new T.Scene();
    var env = makeEnv(renderer);
    scene.environment = env.texture;
    scene.add(new T.HemisphereLight(0xFFF4EA, 0x40202A, 0.55));
    var key = new T.DirectionalLight(0xFFFFFF, 1.5);
    key.position.set(3, 4, 5);
    scene.add(key);
    var rim = new T.DirectionalLight(0xFFC4D2, 1.1);
    rim.position.set(-4, 2, -3);
    scene.add(rim);

    var camera = new T.PerspectiveCamera(30, 1, 0.1, 50);
    camera.position.set(0, 0.85, 4.7);
    camera.lookAt(0, 0, 0);

    var stage = new T.Group();
    var spin = new T.Group();
    stage.add(spin);
    scene.add(stage);

    var model = MODELS[name]();
    var spinMode = model.userData.spin || 'full';
    var box = new T.Box3().setFromObject(model);
    var sphere = box.getBoundingSphere(new T.Sphere());
    var k = 1.12 / (sphere.radius || 1);
    model.scale.multiplyScalar(k);
    model.position.set(-sphere.center.x * k, -sphere.center.y * k, -sphere.center.z * k);
    spin.add(model);

    var shadow = new T.Mesh(new T.PlaneGeometry(2.4, 2.4), new T.MeshBasicMaterial({ map: shadowTex(), transparent: true, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = (box.min.y - sphere.center.y) * k - 0.06;
    shadow.scale.set(1, 0.7, 1);
    stage.add(shadow);

    /* ---------- tamaño ---------- */
    function resize() {
      var w = wrap.clientWidth;
      var h = wrap.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    var ro = window.ResizeObserver ? new ResizeObserver(resize) : null;
    if (ro) ro.observe(wrap);

    /* ---------- interacción ---------- */
    var yaw = spinMode === 'full' ? -0.5 : 0;
    var pitch = 0;
    var vel = 0;
    var drag = null;
    var lastUser = -1e9;
    function down(e) {
      drag = { x: e.clientX, y: e.clientY, yaw: yaw, pitch: pitch, t: performance.now() };
      vel = 0;
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* nada */ }
      host.classList.add('is-grabbing');
    }
    function move(e) {
      if (!drag) return;
      var ny = drag.yaw + (e.clientX - drag.x) * 0.012;
      vel = (ny - yaw) * 0.5;
      yaw = ny;
      pitch = Math.max(-0.5, Math.min(0.6, drag.pitch + (e.clientY - drag.y) * 0.006));
      lastUser = performance.now();
    }
    function up() {
      if (!drag) return;
      drag = null;
      lastUser = performance.now();
      host.classList.remove('is-grabbing');
    }
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);

    /* ---------- bucle ---------- */
    var raf = 0;
    /* El montaje ya espera a que se vea; aquí arrancamos directamente y el
       observador solo pausa cuando sale de pantalla. */
    var visible = true;
    var started = 0;
    var startAt = performance.now() + (opts.delay || 0);
    var last = performance.now();
    var swayT = 0;
    var firstFrame = true;

    function frame(now) {
      raf = 0;
      var dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (now < startAt) {
        stage.scale.setScalar(0.0001);
      } else {
        if (!started) started = now;
        var p = reduced ? 1 : Math.min(1, (now - started) / 1000);
        var e = reduced ? 1 : easeOutBack(p);
        stage.scale.setScalar(Math.max(0.0001, e));
        var intro = reduced ? 0 : (1 - Math.min(1, p * 1.1)) * -2.4;
        var idle = now - lastUser > 2200 && !drag;
        if (!drag) {
          yaw += vel;
          vel *= 0.92;
          if (idle && !reduced) {
            if (spinMode === 'full') yaw += dt * 0.45;
            else {
              swayT += dt;
              yaw += (Math.sin(swayT * 0.8) * 0.45 - yaw) * Math.min(1, dt * 1.5);
            }
            pitch += (0 - pitch) * Math.min(1, dt * 2);
          }
        }
        spin.rotation.y = yaw + intro;
        spin.rotation.x = pitch;
        stage.position.y = reduced ? 0 : Math.sin(now / 900) * 0.04;
        shadow.scale.set(1 - stage.position.y * 0.8, 0.7 - stage.position.y * 0.6, 1);
      }
      renderer.render(scene, camera);
      if (firstFrame && now >= startAt) {
        firstFrame = false;
        host.classList.add('has-3d');
      }
      schedule();
    }
    function schedule() {
      if (raf || !visible || document.hidden) return;
      if (reduced && started && performance.now() - lastUser > 300 && !drag && Math.abs(vel) < 0.0005) {
        /* Sin animaciones: solo redibujamos cuando ella lo gira. */
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(frame);
    }
    if (reduced) {
      canvas.addEventListener('pointermove', function () { schedule(); });
    }

    function inView() {
      var r = wrap.getBoundingClientRect();
      return r.width > 0 && r.bottom > 0 && r.right > 0 && r.top < window.innerHeight && r.left < window.innerWidth;
    }
    function setVisible(v) {
      if (v === visible) return;
      visible = v;
      if (v) { last = performance.now(); schedule(); }
    }
    var io = new IntersectionObserver(function (entries) {
      setVisible(entries[0].isIntersecting || inView());
    }, { threshold: 0.01 });
    io.observe(wrap);
    /* Red de seguridad: el observador no siempre avisa durante animaciones CSS. */
    var poll = setInterval(function () { setVisible(inView()); }, 700);
    schedule();
    function onVis() { if (!document.hidden) { last = performance.now(); schedule(); } }
    document.addEventListener('visibilitychange', onVis);

    return {
      destroy: function () {
        cancelAnimationFrame(raf);
        raf = 0;
        visible = false;
        clearInterval(poll);
        io.disconnect();
        if (ro) ro.disconnect();
        document.removeEventListener('visibilitychange', onVis);
        scene.traverse(function (o) {
          if (o.geometry) o.geometry.dispose();
          if (o.material) {
            (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (m) {
              ['map', 'bumpMap'].forEach(function (t) { if (m[t]) m[t].dispose(); });
              m.dispose();
            });
          }
        });
        env.dispose();
        renderer.dispose();
        try { renderer.forceContextLoss(); } catch (e) { /* nada */ }
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
        host.classList.remove('has-3d', 'is-grabbing');
      },
    };
  }

  /* ============================== MONTAJE ============================== */
  /**
   * Busca en `scope` los elementos [data-model] y les pone su modelo 3D
   * cuando se ven en pantalla. Devuelve una función para limpiarlo todo.
   */
  function mount(scope, opts) {
    opts = opts || {};
    var viewers = [];
    var observers = [];
    var dead = false;
    if (!scope || !supported()) return function () {};

    function start(host) {
      if (dead || host.__m3d) return;
      host.__m3d = true;
      var name = host.getAttribute('data-model');
      load().then(function () {
        if (dead || !document.contains(host)) return;
        var v = null;
        try {
          v = createViewer(host, name, { delay: Math.max(0, (opts.delay || 0) - (performance.now() - t0)) });
        } catch (e) {
          v = null;
          var stray = host.querySelector('.m3d');
          if (stray) stray.parentNode.removeChild(stray);
          if (window.console && console.warn) console.warn('Modelo 3D «' + name + '» no disponible:', e && e.message);
        }
        if (v) viewers.push(v);
      }).catch(function () { /* se queda la ilustración */ });
    }

    function watch(host) {
      var io = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) {
          io.disconnect();
          start(host);
        }
      }, { rootMargin: '120px 0px' });
      io.observe(host);
      observers.push(io);
    }

    var t0 = performance.now();
    Array.prototype.forEach.call(scope.querySelectorAll('[data-model]'), function (host) {
      if (!MODELS[host.getAttribute('data-model')]) return;
      var box = host.closest('.media');
      if (!box || box.classList.contains('is-fallback')) { watch(host); return; }
      /* Hay foto: solo usamos el 3D si la foto no carga. */
      var img = box.querySelector('img');
      if (!img) return;
      if (img.complete && img.naturalWidth === 0) { watch(host); return; }
      img.addEventListener('error', function () { watch(host); }, { once: true });
    });

    return function () {
      dead = true;
      observers.forEach(function (o) { o.disconnect(); });
      viewers.forEach(function (v) { v.destroy(); });
      viewers = [];
    };
  }

  window.AdventModels = {
    has: function (name) { return !!MODELS[name]; },
    mount: mount,
    preload: preload,
    supported: supported,
  };
})();
