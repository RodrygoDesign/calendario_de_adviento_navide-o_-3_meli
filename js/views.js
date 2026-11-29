/* ==========================================================================
   VISTAS DE CADA SORPRESA
   --------------------------------------------------------------------------
   Cada tipo de regalo tiene:
     - un "renderer" que genera su HTML
     - un "binder" opcional que añade la interacción (vídeo, juego, etc.)
   Además aquí vive el flujo de reclamación por WhatsApp, el visor de fotos
   y la animación de apertura (caja de regalo / sobre).
   ========================================================================== */
(function () {
  'use strict';

  var C = window.ADVENT_CONFIG;
  var S = window.AdventStore;
  var I = window.AdventIcons;
  var UI = window.AdventUI;
  var FX = window.AdventFX;
  var Music = window.AdventMusic;
  var Cal = window.AdventCalendar;
  var SFX = window.AdventSFX;
  var Models = window.AdventModels;
  var TYPES = window.ADVENT_TYPES;
  var esc = UI.esc;

  var root, sheet, content, dayLabel, unwrapEl;
  var current = null;
  var openToken = 0;
  var cleanups = [];
  var actions = {};
  var lastFocusDay = null;

  /* ============================== HELPERS ============================== */
  function list(text) { return Array.isArray(text) ? text : (text ? [text] : []); }
  function paras(text) {
    return list(text).map(function (p) { return '<p class="rv">' + esc(p) + '</p>'; }).join('');
  }
  function multiline(s) { return esc(s).replace(/\n/g, '<br>'); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function emitChange() { document.dispatchEvent(new CustomEvent('advent:changed')); }
  function smoothScroll(el, block) {
    if (!el) return;
    try {
      el.scrollIntoView({ behavior: UI.reducedMotion() ? 'auto' : 'smooth', block: block || 'start' });
    } catch (e) {
      el.scrollIntoView();
    }
  }
  /** Envuelve la última palabra del título en <em> para darle un toque dorado. */
  function titleEm(title) {
    var words = String(title || '').split(' ');
    if (words.length < 2) return '<em>' + esc(title) + '</em>';
    var last = words.pop();
    return esc(words.join(' ')) + ' <em>' + esc(last) + '</em>';
  }

  var SPARKS = '<span class="spark spark--1">' + I.get('sparkle') + '</span>' +
    '<span class="spark spark--2">' + I.get('sparkle') + '</span>' +
    '<span class="spark spark--3">' + I.get('sparkle') + '</span>';

  /** Ilustración en medallón (se usa cuando no hay imagen). */
  function illus(icon) {
    var model = Models && Models.has(icon) ? ' data-model="' + esc(icon) + '"' : '';
    return '<div class="illus"' + model + '>' +
      '<span class="illus__ring"></span><span class="illus__ring illus__ring--dash"></span>' +
      SPARKS + '<span class="illus__icon">' + I.get(icon) + '</span></div>';
  }

  /** Ilustración detallada del brazalete (si falta la foto del día 7). */
  var BRACELET_ART =
    '<svg class="bracelet-art" viewBox="0 0 200 200" aria-hidden="true" focusable="false">' +
    '<ellipse cx="100" cy="84" rx="70" ry="40" fill="none" stroke="url(#g-silver)" stroke-width="6"/>' +
    '<ellipse cx="100" cy="84" rx="70" ry="40" fill="none" stroke="#FFFFFF" stroke-opacity=".55" stroke-width="1.2" stroke-dasharray="1.5 7"/>' +
    '<ellipse cx="100" cy="84" rx="64" ry="35" fill="none" stroke="#9C98A3" stroke-opacity=".35" stroke-width="1"/>' +
    '<path d="M100 124v12" stroke="url(#g-silver)" stroke-width="3" stroke-linecap="round"/>' +
    '<circle cx="100" cy="137" r="3.2" fill="none" stroke="url(#g-silver)" stroke-width="2"/>' +
    '<g transform="translate(77 136) scale(1.9)">' +
    '<path d="M12 20.5s-7.4-4.5-9.4-9C1.2 8.2 3 4.5 6.6 4.5c2.2 0 3.9 1.3 5.4 3.3 1.5-2 3.2-3.3 5.4-3.3 3.6 0 5.4 3.7 4 7-2 4.5-9.4 9-9.4 9z" fill="#FFFFFF" stroke="#BDB9C4" stroke-width=".5"/>' +
    '<path d="M12 7.8L6.6 4.6M12 7.8l5.4-3.2M12 7.8v12.6M2.7 11.4L12 7.8l9.3 3.6M5.6 15.6L12 7.8l6.4 7.8" fill="none" stroke="#D6D2DC" stroke-width=".35"/>' +
    '<path d="M7 7.2c.8-.9 1.8-1.2 2.8-.8" fill="none" stroke="#FFFFFF" stroke-width=".8" stroke-linecap="round"/>' +
    '</g>' +
    '<path d="M150 40l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#FFF8F0"/>' +
    '<path d="M46 118l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z" fill="#FFF8F0" opacity=".8"/>' +
    '<path d="M132 150l1.2 2.8 2.8 1.2-2.8 1.2-1.2 2.8-1.2-2.8-2.8-1.2 2.8-1.2z" fill="#E8D4AA"/>' +
    '</svg>';

  /** Ilustración del charm «love» (si falta la foto y no hay 3D). */
  var LOVE_ART =
    '<svg class="bracelet-art" viewBox="0 0 200 200" aria-hidden="true" focusable="false">' +
    '<text x="100" y="118" text-anchor="middle" font-family="\'Pinyon Script\', \'Snell Roundhand\', cursive" font-size="84" fill="url(#g-silver)" stroke="#FFFFFF" stroke-opacity=".5" stroke-width=".8">love</text>' +
    '<path d="M150 50l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#FFF8F0"/>' +
    '<path d="M50 140l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z" fill="#FFF8F0" opacity=".8"/>' +
    '</svg>';

  function photoPlaceholder(src, icon) {
    return '<div class="ph"><span class="ph__icon">' + I.get(icon || 'polaroid') + '</span>' +
      '<span class="ph__text">Aquí vivirá una foto nuestra</span>' +
      (C.DEMO_MODE && src ? '<code class="ph__path">' + esc(src) + '</code>' : '') + '</div>';
  }

  /**
   * Imagen con alternativa elegante si no existe.
   * kind: product (ilustración en medallón) · photo (marco de foto) ·
   *       cover (ocupa todo el contenedor) · jewel (brazalete del día 7)
   */
  function media(src, o) {
    o = o || {};
    var kind = o.kind || 'product';
    var fb;
    if (kind === 'photo') fb = photoPlaceholder(src, o.icon);
    else if (kind === 'jewel') {
      var jm = o.model || 'bracelet';
      fb = '<div class="m3d-host" data-model="' + esc(jm) + '">' + (jm === 'loveCharm' ? LOVE_ART : BRACELET_ART) + '</div>';
    }
    else fb = illus(o.icon || 'gift') + (C.DEMO_MODE && src ? '<code class="media__path">' + esc(src) + '</code>' : '');
    var style = o.ratio ? ' style="--ar:' + o.ratio + '"' : '';
    var cls = 'media media--' + kind + (o.cls ? ' ' + o.cls : '');
    if (!src) return '<div class="' + cls + ' is-fallback"' + style + '><div class="media__fallback">' + fb + '</div></div>';
    return '<div class="' + cls + '" data-media' + style + '>' +
      '<img src="' + esc(src) + '" alt="' + esc(o.alt || '') + '"' + (o.lazy ? ' loading="lazy"' : '') + ' decoding="async">' +
      '<div class="media__fallback">' + fb + '</div></div>';
  }

  function hydrateMedia(scope) {
    var imgs = scope.querySelectorAll('[data-media] > img');
    Array.prototype.forEach.call(imgs, function (img) {
      var box = img.parentNode;
      function ok() { box.classList.add('is-loaded'); }
      function fail() { box.classList.add('is-fallback'); }
      if (img.complete) {
        if (img.naturalWidth > 0) ok(); else fail();
      } else {
        img.addEventListener('load', ok, { once: true });
        img.addEventListener('error', fail, { once: true });
      }
    });
  }

  function hero(inner, cls) {
    return '<header class="d-hero ' + (cls || '') + '">' +
      '<span class="d-hero__glow" aria-hidden="true"></span>' +
      '<div class="d-hero__inner rv rv--pop">' + inner + '</div></header>';
  }

  function divider() {
    return '<div class="divider rv" aria-hidden="true"><span></span>' + I.get('sparkle') + '<span></span></div>';
  }

  function head(g) {
    var t = TYPES[g.type] || {};
    return '<p class="chip rv">' + I.get(g.icon) + '<span>' + esc(g.typeLabel || t.label || '') + '</span></p>' +
      '<h2 class="d-title rv" id="detail-title">' + esc(g.title) + '</h2>' +
      (g.subtitle ? '<p class="d-sub rv">' + esc(g.subtitle) + '</p>' : '') +
      divider();
  }

  function textBlock(text) { return '<div class="d-text">' + paras(text) + '</div>'; }

  function details(rows) {
    var html = rows.filter(function (r) { return r[1]; }).map(function (r) {
      return '<div class="details__row"><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>';
    }).join('');
    return html ? '<dl class="details rv">' + html + '</dl>' : '';
  }

  function stagger(scope, base) {
    var els = scope.querySelectorAll('.rv');
    var i = 0;
    Array.prototype.forEach.call(els, function (el) {
      if (el.closest('[hidden]')) return;
      el.style.setProperty('--d', Math.min(base + i * 70, base + 1400) + 'ms');
      i++;
    });
  }

  /* ============================ RECLAMACIÓN ============================ */
  function claimBlock(g) {
    if (!g.claim) return '';
    return '<section class="claim-wrap rv" data-claim aria-live="polite">' + claimInner(g) + '</section>';
  }

  function claimInner(g) {
    var c = g.claim;
    var msg = UI.WhatsApp.messageFor(g);

    if (S.isClaimed(g.day)) {
      var at = S.claimedAt(g.day);
      var date = at ? UI.formatDate(new Date(at)) : '';
      return '<div class="claim claim--done">' +
        '<div class="claim__seal">' + I.get('check') + '</div>' +
        '<p class="claim__title">Sorpresa reclamada</p>' +
        '<p class="claim__text">' + (date ? 'La reclamaste el ' + esc(date) + '. ' : '') +
        esc(c.doneText || 'Muy pronto la tendrás contigo.') + '</p>' +
        '</div>';
    }

    if (S.isPending(g.day)) {
      return '<div class="claim claim--pending">' +
        '<p class="claim__eyebrow">' + I.get('chat') + 'Mensaje preparado</p>' +
        '<p class="claim__title">Solo falta que pulses «enviar»</p>' +
        '<p class="claim__text">WhatsApp se ha abierto con tu mensaje listo, pero no se envía solo. Cuando lo hayas enviado, vuelve aquí y confírmalo.</p>' +
        '<blockquote class="claim__msg">' + multiline(msg) + '</blockquote>' +
        '<button class="btn btn--primary btn--block" type="button" data-act="sent">' + I.get('check') + 'Ya he enviado mi mensaje</button>' +
        '<div class="claim__row">' +
        '<button class="btn btn--outline btn--sm" type="button" data-act="wa">' + I.get('chat') + 'Abrir WhatsApp</button>' +
        '<button class="btn btn--outline btn--sm" type="button" data-act="copy">' + I.get('copy') + 'Copiar mensaje</button>' +
        '</div>' +
        '<button class="link-btn" type="button" data-act="cancel">Todavía no lo he enviado, lo dejo para más tarde</button>' +
        '</div>';
    }

    return '<div class="claim">' +
      '<button class="btn btn--primary btn--lg btn--block btn--shine" type="button" data-act="claim">' + I.get('gift') + esc(c.label || 'Reclamar mi regalo') + '</button>' +
      '</div>';
  }

  function refreshClaim(g) {
    var wraps = content.querySelectorAll('[data-claim]');
    Array.prototype.forEach.call(wraps, function (w) {
      w.innerHTML = claimInner(g);
      w.classList.remove('is-updated');
      void w.offsetWidth;
      w.classList.add('is-updated');
    });
    return wraps[0] || null;
  }

  function startClaim(g) {
    var msg = UI.WhatsApp.messageFor(g);
    UI.Modal.confirm({
      icon: g.claimIcon || g.icon,
      title: '¿Estás segura de que quieres reclamar esta sorpresa?',
      text: 'Si prefieres guardarla para otro momento, puedes cerrar esta ventana y volver cuando quieras.',
      cancelLabel: 'Todavía no ❤️',
      okLabel: '¡Quiero reclamarlo!',
      onConfirm: function () {
        UI.WhatsApp.open(msg);
        S.setPending(g.day);
        var w = refreshClaim(g);
        setTimeout(function () { smoothScroll(w, 'center'); }, 350);
        emitChange();
      },
    });
  }

  function confirmSent(g, btn) {
    var rect = btn ? btn.getBoundingClientRect() : null;
    S.markClaimed(g.day);
    SFX.play('success');
    var w = refreshClaim(g);
    if (rect) FX.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, { count: 20, spread: 110 });
    UI.Toast.show('¡Sorpresa reclamada! Nos vemos muy pronto ❤️');
    smoothScroll(w, 'center');
    emitChange();
  }

  function copyMessage(g, btn) {
    var msg = UI.WhatsApp.messageFor(g);
    var box = btn && btn.closest('.claim') ? btn.closest('.claim').querySelector('[data-msg]') : null;
    if (box) box.hidden = false;
    UI.copyText(msg).then(function (ok) {
      UI.Toast.show(ok ? 'Mensaje copiado. Pégalo en nuestro chat ❤️' : 'No se ha podido copiar. Mantén pulsado el mensaje para copiarlo.');
    });
  }

  /* ============================ REPRODUCTOR ============================ */
  function videoPlayer(v) {
    v = v || {};
    return '<div class="vplayer' + (v.vertical ? ' vplayer--vertical' : '') + '" data-vplayer>' +
      '<video playsinline webkit-playsinline preload="metadata"' +
      (v.poster ? ' poster="' + esc(v.poster) + '"' : '') +
      (v.src ? ' src="' + esc(v.src) + '"' : '') + '></video>' +
      '<button class="vplayer__big" type="button" data-v="toggle" aria-label="Reproducir vídeo">' + I.get('play') + '</button>' +
      '<div class="vplayer__bar">' +
      '<button class="vplayer__btn" type="button" data-v="toggle" aria-label="Reproducir vídeo">' + I.get('play') + '</button>' +
      '<span class="vplayer__time" data-v="cur">0:00</span>' +
      '<input class="range vplayer__seek" type="range" min="0" max="1000" step="1" value="0" data-v="seek" aria-label="Avance del vídeo">' +
      '<span class="vplayer__time" data-v="dur">0:00</span>' +
      '<button class="vplayer__btn" type="button" data-v="mute" aria-label="Silenciar vídeo">' + I.get('volume') + '</button>' +
      '<button class="vplayer__btn" type="button" data-v="fs" aria-label="Pantalla completa">' + I.get('expand') + '</button>' +
      '</div>' +
      '<div class="vplayer__missing">' + I.get('film') +
      '<p>El vídeo se está terminando de preparar con mucho cariño.</p>' +
      (C.DEMO_MODE ? '<code>' + esc(v.src || '(sin ruta)') + '</code>' : '') +
      '</div>' +
      '</div>';
  }

  function bindVideo(wrap, hooks) {
    hooks = hooks || {};
    var noop = { pause: function () {}, destroy: function () {} };
    if (!wrap) return noop;
    var v = wrap.querySelector('video');
    var seek = wrap.querySelector('[data-v="seek"]');
    var cur = wrap.querySelector('[data-v="cur"]');
    var dur = wrap.querySelector('[data-v="dur"]');
    var toggles = wrap.querySelectorAll('[data-v="toggle"]');
    var smallToggle = toggles[1];
    var muteBtn = wrap.querySelector('[data-v="mute"]');
    var fsBtn = wrap.querySelector('[data-v="fs"]');
    var idleT = 0;
    var seeking = false;
    var failed = false;

    function fmt(s) {
      if (!isFinite(s) || s < 0) return '0:00';
      var m = Math.floor(s / 60);
      var r = Math.floor(s % 60);
      return m + ':' + pad(r);
    }
    function fail() {
      if (failed) return;
      failed = true;
      wrap.classList.add('is-missing');
      if (hooks.onError) hooks.onError();
    }
    function sync() {
      var playing = !v.paused && !v.ended;
      wrap.classList.toggle('is-playing', playing);
      smallToggle.innerHTML = I.get(playing ? 'pause' : 'play');
      smallToggle.setAttribute('aria-label', playing ? 'Pausar vídeo' : 'Reproducir vídeo');
    }
    function poke() {
      wrap.classList.remove('is-idle');
      clearTimeout(idleT);
      if (!v.paused) idleT = setTimeout(function () { wrap.classList.add('is-idle'); }, 2600);
    }
    function toggle() {
      if (failed) return;
      if (v.paused || v.ended) {
        var p = v.play();
        if (p && p.catch) {
          p.catch(function (err) {
            if (v.error || (err && err.name === 'NotSupportedError')) fail();
          });
        }
      } else {
        v.pause();
      }
    }

    Array.prototype.forEach.call(toggles, function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); toggle(); poke(); });
    });
    v.addEventListener('click', function () { toggle(); poke(); });
    wrap.addEventListener('pointermove', poke);
    wrap.addEventListener('touchstart', poke, { passive: true });

    v.addEventListener('play', function () {
      wrap.classList.add('has-started');
      Music.suspend('video');
      sync();
      poke();
    });
    v.addEventListener('pause', function () { sync(); poke(); Music.resume('video'); });
    v.addEventListener('ended', function () {
      sync();
      Music.resume('video');
      if (hooks.onEnded) hooks.onEnded();
    });
    v.addEventListener('loadedmetadata', function () { dur.textContent = fmt(v.duration); });
    v.addEventListener('timeupdate', function () {
      if (!seeking && v.duration) {
        var p = v.currentTime / v.duration;
        seek.value = String(Math.round(p * 1000));
        seek.style.setProperty('--p', (p * 100).toFixed(2) + '%');
      }
      cur.textContent = fmt(v.currentTime);
      if (hooks.onTime) hooks.onTime(v.currentTime);
    });
    v.addEventListener('error', fail);

    seek.addEventListener('input', function () {
      seeking = true;
      seek.style.setProperty('--p', (Number(seek.value) / 10) + '%');
      if (v.duration) v.currentTime = (Number(seek.value) / 1000) * v.duration;
    });
    seek.addEventListener('change', function () { seeking = false; });

    muteBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      v.muted = !v.muted;
      muteBtn.innerHTML = I.get(v.muted ? 'mute' : 'volume');
      muteBtn.setAttribute('aria-label', v.muted ? 'Activar sonido del vídeo' : 'Silenciar vídeo');
    });

    fsBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      var doc = document;
      if (doc.fullscreenElement || doc.webkitFullscreenElement) {
        (doc.exitFullscreen || doc.webkitExitFullscreen).call(doc);
      } else if (wrap.requestFullscreen) {
        var r = wrap.requestFullscreen();
        if (r && r.catch) r.catch(function () {});
      } else if (wrap.webkitRequestFullscreen) {
        wrap.webkitRequestFullscreen();
      } else if (v.webkitEnterFullscreen) {
        v.webkitEnterFullscreen();
      }
    });

    if (!v.getAttribute('src') || v.error) fail();

    return {
      pause: function () { if (!v.paused) v.pause(); },
      destroy: function () {
        clearTimeout(idleT);
        try { v.pause(); } catch (e) { /* nada */ }
        v.removeAttribute('src');
        try { v.load(); } catch (e) { /* nada */ }
      },
    };
  }

  /* ============================= RENDERERS ============================= */
  var R = {};

  /* ----------------------------- Carta -------------------------------- */
  R.letter = function (g) {
    var L = g.letter || {};
    /* Si la carta va con un regalo (día 23), arriba se ve el sobre y abajo el regalo. */
    return hero(illus(g.heroIcon || (g.extraGift ? 'envelope' : g.icon))) +
      '<div class="d-body">' + head(g) + letterHTML(L) +
      (L.note ? '<p class="d-note rv">' + I.get('heart') + esc(L.note) + '</p>' : '') +
      extraGiftHTML(g.extraGift) +
      (g.extraGift ? claimBlock(g) : '') +
      '</div>';
  };

  /** Regalo que acompaña a una carta (p. ej. el osito del día 23). */
  function extraGiftHTML(x) {
    if (!x) return '';
    return '<section class="xgift">' +
      (x.eyebrow ? '<p class="xgift__eyebrow rv">' + esc(x.eyebrow) + '</p>' : '') +
      '<div class="xgift__media rv rv--pop">' + media(x.image, { kind: 'product', icon: x.icon || 'gift', alt: x.imageAlt }) + '</div>' +
      '<p class="chip rv">' + I.get('gift') + '<span>Regalo sorpresa</span></p>' +
      (x.title ? '<h3 class="xgift__title rv">' + esc(x.title) + '</h3>' : '') +
      list(x.text).map(function (p) { return '<p class="xgift__text rv">' + esc(p) + '</p>'; }).join('') +
      '</section>';
  }

  function letterHTML(L) {
    var note = L.style === 'note';
    return '<article class="letter' + (note ? ' letter--note' : '') + ' rv">' +
      (note ? '<span class="letter__tape" aria-hidden="true"></span>'
        : '<span class="letter__seal" aria-hidden="true">' + I.get('heartFill') + '</span>') +
      (L.photo && L.photo.src ? '<figure class="letter__photo">' +
        '<span class="letter__photo-tape" aria-hidden="true"></span>' +
        '<img src="' + esc(L.photo.src) + '" alt="' + esc(L.photo.caption || 'Una foto nuestra') + '" decoding="async">' +
        (L.photo.caption ? '<figcaption>' + esc(L.photo.caption) + '</figcaption>' : '') +
        '</figure>' : '') +
      (L.greeting ? '<p class="letter__greeting">' + esc(L.greeting) + '</p>' : '') +
      paras(L.paragraphs) +
      (L.closing ? '<p class="letter__closing rv">' + esc(L.closing) + '</p>' : '') +
      '<p class="letter__sign rv">' + esc(L.signature || C.SIGNATURE) + '</p>' +
      (L.ps ? '<p class="letter__ps rv"><span>P. D.</span> ' + esc(L.ps) + '</p>' : '') +
      '</article>';
  }

  /* ----------------------------- Foto --------------------------------- */
  R.photo = function (g) {
    return hero(
      '<figure class="polaroid">' +
      media(g.image, { kind: 'photo', alt: g.imageAlt, icon: 'polaroid', ratio: '4/5' }) +
      (g.caption ? '<figcaption class="polaroid__cap">' + esc(g.caption) + '</figcaption>' : '') +
      '</figure>', 'd-hero--photo') +
      '<div class="d-body">' + head(g) + textBlock(g.description) +
      claimBlock(g) + '</div>';
  };

  /* ----------------------------- Vale --------------------------------- */
  R.voucher = function (g) {
    var v = g.voucher || {};
    var cur = v.currency || '€';
    return hero(
      '<div class="gcard" data-tilt>' +
      '<span class="gcard__pattern" aria-hidden="true"></span>' +
      '<div class="gcard__top"><span class="gcard__brand">24 días contigo</span><span class="gcard__chip" aria-hidden="true"></span></div>' +
      '<p class="gcard__amount"><span class="gcard__num">' + esc(v.amount) + '</span><span class="gcard__cur">' + esc(cur) + '</span></p>' +
      '<div class="gcard__bottom"><span>Vale regalo<br><strong>Para ' + esc(C.HER_NAME) + '</strong></span><span class="gcard__no">N.º ' + pad(g.day) + ' · ' + C.YEAR + '</span></div>' +
      '<span class="gcard__shine" aria-hidden="true"></span>' +
      '</div>', 'd-hero--card') +
      '<div class="d-body">' + head(g) + textBlock(g.description) +
      details([['Importe', v.amount + ' ' + cur], ['Validez', v.validity], ['Condiciones', v.note]]) +
      claimBlock(g) + '</div>';
  };

  /* -------------------------- Regalo físico --------------------------- */
  R.physical = function (g) {
    return hero(media(g.image, { kind: 'product', icon: g.icon, alt: g.imageAlt }), 'd-hero--product') +
      '<div class="d-body">' + head(g) + textBlock(g.description) + claimBlock(g) + '</div>';
  };

  /* ----------------------------- Álbum -------------------------------- */
  /* Álbum 3D: un libro de verdad. Cada hoja tiene dos caras (anverso/reverso). */
  function bookFace(item, photos, pageNo) {
    if (item === 'cover') {
      return '<div class="book__cover">' +
        '<span class="book__cover-frame" aria-hidden="true"></span>' +
        '<span class="book__cover-heart" aria-hidden="true">' + I.get('heartFill') + '</span>' +
        '<span class="book__cover-title">Nuestro<br>álbum</span>' +
        '<span class="book__cover-sub">' + esc(C.HER_NAME) + ' &amp; yo · ' + C.YEAR + '</span>' +
        '</div>';
    }
    if (item === 'end') {
      return '<div class="book__paper book__end"><p>Y las páginas que nos quedan por llenar…</p>' +
        '<span class="book__end-heart">' + I.get('heartFill') + '</span><p class="book__end-sign">' + esc(C.SIGNATURE) + '</p></div>';
    }
    if (item === 'inside') {
      return '<div class="book__paper book__inside"><p class="book__dedic">Para ti, que llenas<br>de color todas mis fotos.</p></div>';
    }
    var p = photos[item];
    var tilt = ((item * 37) % 5) - 2;
    return '<div class="book__paper">' +
      '<figure class="book__photo" data-act="lightbox" data-index="' + item + '" role="button" tabindex="0" aria-label="Ampliar foto ' + (item + 1) + '" style="--tilt:' + tilt + 'deg">' +
      '<span class="book__corner book__corner--tl" aria-hidden="true"></span><span class="book__corner book__corner--br" aria-hidden="true"></span>' +
      '<img src="' + esc(p.src) + '" alt="' + esc(p.caption || ('Foto ' + (item + 1))) + '" decoding="async">' +
      (p.caption ? '<figcaption>' + esc(p.caption) + '</figcaption>' : '') +
      '</figure>' +
      (p.theme ? '<span class="book__theme">' + esc(p.theme) + '</span>' : '') +
      '<span class="book__pageno">' + pageNo + '</span></div>';
  }

  R.gallery = function (g) {
    var photos = g.photos || [];
    var faces = ['cover', 'inside'];
    photos.forEach(function (_, i) { faces.push(i); });
    if (faces.length % 2 === 0) faces.push('inside');
    faces.push('end');
    if (faces.length % 2) faces.splice(faces.length - 1, 0, 'inside');
    var leaves = [];
    for (var i = 0; i < faces.length; i += 2) leaves.push([faces[i], faces[i + 1]]);
    var n = leaves.length;
    var html = leaves.map(function (pair, i) {
      return '<div class="book__leaf" data-leaf="' + i + '" style="z-index:' + (n - i) + '">' +
        '<div class="book__face book__face--front">' + bookFace(pair[0], photos, i * 2) + '</div>' +
        '<div class="book__face book__face--back">' + bookFace(pair[1], photos, i * 2 + 1) + '</div>' +
        '</div>';
    }).join('');
    return '<header class="d-hero d-hero--book">' +
      '<span class="d-hero__glow" aria-hidden="true"></span>' +
      '<div class="d-hero__inner rv rv--pop">' +
      '<div class="book is-closed" data-book data-leaves="' + n + '">' + html + '</div>' +
      '</div>' +
      '<div class="book-nav rv">' +
      '<button class="book-nav__btn" type="button" data-act="book-prev" aria-label="Página anterior" disabled>' + I.get('chevronLeft') + '</button>' +
      '<span class="book-nav__label" data-book-label>Toca la flecha para abrirlo</span>' +
      '<button class="book-nav__btn book-nav__btn--next" type="button" data-act="book-next" aria-label="Página siguiente">' + I.get('chevronRight') + '</button>' +
      '</div></header>' +
      '<div class="d-body">' + head(g) + textBlock(g.description) +
      '<p class="d-note rv">' + I.get('sparkle') + 'Toca una foto para verla en grande.</p></div>';
  };

  function bindGallery(scope) {
    var book = scope.querySelector('[data-book]');
    if (!book) return;
    var leaves = book.querySelectorAll('.book__leaf');
    var n = leaves.length;
    var pos = 0; /* hojas pasadas */
    var label = scope.querySelector('[data-book-label]');
    var prev = scope.querySelector('[data-act="book-prev"]');
    var next = scope.querySelector('[data-act="book-next"]');
    var busy = false;
    var touchX = null;

    function update() {
      book.classList.toggle('is-closed', pos === 0);
      book.classList.toggle('is-end', pos === n);
      prev.disabled = pos === 0;
      next.disabled = pos === n;
      label.textContent = pos === 0 ? 'Toca la flecha para abrirlo'
        : pos === n ? 'Fin… por ahora' : 'Página ' + pos + ' de ' + (n - 1);
    }
    function turn(dir) {
      if (busy) return;
      if (dir > 0 && pos >= n) return;
      if (dir < 0 && pos <= 0) return;
      busy = true;
      var leaf = dir > 0 ? leaves[pos] : leaves[pos - 1];
      leaf.style.zIndex = String(n + 10);
      leaf.classList.add('is-turning');
      if (dir > 0) { leaf.classList.add('is-flipped'); pos++; } else { leaf.classList.remove('is-flipped'); pos--; }
      SFX.play('page');
      update();
      setTimeout(function () {
        leaf.classList.remove('is-turning');
        var i = Number(leaf.getAttribute('data-leaf'));
        leaf.style.zIndex = String(leaf.classList.contains('is-flipped') ? i + 1 : n - i);
        busy = false;
      }, UI.reducedMotion() ? 50 : 950);
    }
    actions['book-next'] = function () { turn(1); };
    actions['book-prev'] = function () { turn(-1); };
    book.addEventListener('touchstart', function (e) { touchX = e.touches[0].clientX; }, { passive: true });
    book.addEventListener('touchend', function (e) {
      if (touchX === null) return;
      var dx = e.changedTouches[0].clientX - touchX;
      touchX = null;
      if (Math.abs(dx) > 40) turn(dx < 0 ? 1 : -1);
    });
    function keys(e) {
      if (UI.Layers.has('lightbox')) return;
      if (e.key === 'ArrowRight') turn(1);
      else if (e.key === 'ArrowLeft') turn(-1);
    }
    document.addEventListener('keydown', keys);
    cleanups.push(function () { document.removeEventListener('keydown', keys); });
    update();
  }

  /* ---------------------------- Playlist ------------------------------ */
  function songLinks(s) {
    var q = encodeURIComponent(((s.title || '') + ' ' + (s.artist || '')).trim());
    return {
      sp: s.spotify || ('https://open.spotify.com/search/' + q),
      yt: s.youtube || ('https://www.youtube.com/results?search_query=' + q),
    };
  }

  /** Si s.spotify es el enlace de una canción, devuelve la URL del reproductor integrado. */
  function spotifyEmbed(url) {
    var m = /open\.spotify\.com\/(?:intl-[a-z-]+\/)?track\/([A-Za-z0-9]+)/.exec(url || '');
    return m ? 'https://open.spotify.com/embed/track/' + m[1] + '?utm_source=generator&theme=0' : '';
  }

  function featuredSong(f) {
    var l = songLinks(f);
    var embed = spotifyEmbed(f.spotify);
    var bars = '';
    for (var i = 0; i < 7; i++) bars += '<i style="--b:' + i + '"></i>';
    return '<section class="song rv" aria-label="Nuestra canción">' +
      '<span class="song__glow" aria-hidden="true"></span>' +
      '<p class="song__kicker">' + I.get('heartFill') + 'Nuestra canción</p>' +
      '<p class="song__title">' + esc(f.title) + '</p>' +
      '<p class="song__artist">' + esc(f.artist) + '</p>' +
      '<div class="song__eq" aria-hidden="true">' + bars + '</div>' +
      (f.note ? '<p class="song__note">' + esc(f.note) + '</p>' : '') +
      (f.audio ? audioPlayer(f) : '') +
      (embed ? '<iframe class="song__embed" src="' + esc(embed) + '" title="' + esc(f.title + ' · ' + f.artist) + ' en Spotify" loading="lazy" ' +
        'allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>' : '') +
      '<div class="song__links' + (f.audio ? ' song__links--small' : '') + '">' +
      '<a class="btn ' + (f.audio ? 'btn--outline btn--sm' : 'btn--gold') + '" href="' + esc(l.sp) + '" target="_blank" rel="noopener" data-act="ext">' + I.get('external') + 'Spotify</a>' +
      '<a class="btn btn--outline' + (f.audio ? ' btn--sm' : '') + '" href="' + esc(l.yt) + '" target="_blank" rel="noopener" data-act="ext">' + I.get('external') + 'YouTube</a>' +
      '</div></section>';
  }

  /** Reproductor propio para la canción (archivo de audio). */
  function audioPlayer(f) {
    return '<div class="aplayer" data-aplayer>' +
      '<button class="aplayer__btn" type="button" data-ap="toggle" aria-label="Reproducir «' + esc(f.title) + '»">' + I.get('play') + '</button>' +
      '<div class="aplayer__track">' +
      '<input class="range aplayer__seek" type="range" min="0" max="1000" step="1" value="0" data-ap="seek" aria-label="Avance de la canción">' +
      '<div class="aplayer__times"><span data-ap="cur">0:00</span><span data-ap="dur">0:00</span></div>' +
      '</div>' +
      '<audio preload="metadata" src="' + esc(f.audio) + '"></audio>' +
      '</div>';
  }

  /** Carrusel de fotos «Nuestros momentos». */
  function momentsCarousel(list) {
    if (!list || !list.length) return '';
    var slides = list.map(function (p, i) {
      return '<figure class="moments__slide' + (i === 0 ? ' is-active' : '') + '" data-slide="' + i + '">' +
        '<img src="' + esc(p.src) + '" alt="' + esc(p.caption || ('Momento ' + (i + 1))) + '" decoding="async"' + (i > 2 ? ' loading="lazy"' : '') + '>' +
        (p.caption ? '<figcaption>' + esc(p.caption) + '</figcaption>' : '') +
        '</figure>';
    }).join('');
    var dots = list.map(function (_, i) {
      return '<button class="moments__dot' + (i === 0 ? ' is-active' : '') + '" type="button" data-act="moment-go" data-to="' + i + '" aria-label="Foto ' + (i + 1) + '"></button>';
    }).join('');
    return '<section class="moments rv" aria-label="Nuestros momentos">' +
      '<p class="moments__head">' + I.get('heartFill') + 'Nuestros momentos</p>' +
      '<div class="moments__stage" data-moments>' + slides +
      '<button class="moments__nav moments__nav--prev" type="button" data-act="moment-prev" aria-label="Foto anterior">' + I.get('chevronLeft') + '</button>' +
      '<button class="moments__nav moments__nav--next" type="button" data-act="moment-next" aria-label="Foto siguiente">' + I.get('chevronRight') + '</button>' +
      '</div>' +
      '<div class="moments__dots">' + dots + '</div>' +
      '</section>';
  }

  R.playlist = function (g) {
    var p = g.playlist || {};
    var f = p.featured;
    var rows = (p.songs || []).map(function (s, i) {
      var l = songLinks(s);
      var sp = l.sp, yt = l.yt;
      return '<li class="track rv">' +
        '<span class="track__n">' + pad(i + 1) + '</span>' +
        '<div class="track__info">' +
        '<p class="track__title">' + esc(s.title) + '</p>' +
        '<p class="track__artist">' + esc(s.artist) + '</p>' +
        (s.note ? '<p class="track__note">' + esc(s.note) + '</p>' : '') +
        '<div class="track__links">' +
        '<a class="pill" href="' + esc(sp) + '" target="_blank" rel="noopener" data-act="ext" aria-label="Escuchar ' + esc(s.title) + ' en Spotify">' + I.get('play') + 'Spotify</a>' +
        '<a class="pill" href="' + esc(yt) + '" target="_blank" rel="noopener" data-act="ext" aria-label="Escuchar ' + esc(s.title) + ' en YouTube">' + I.get('play') + 'YouTube</a>' +
        '</div></div></li>';
    }).join('');
    return hero(
      '<div class="vinyl"><span class="vinyl__notes" aria-hidden="true"><i>♪</i><i>♫</i><i>♪</i><i>♬</i></span>' +
      '<div class="vinyl__disc"><span class="vinyl__label">' + esc(f ? f.title : C.HER_NAME) + '<small>' + (f ? esc(f.artist) : '&amp; yo') + '</small></span></div>' +
      '<span class="vinyl__arm" aria-hidden="true"></span></div>',
      'd-hero--vinyl') +
      '<div class="d-body">' + head(g) + textBlock(g.description) +
      (f ? featuredSong(f) : '') +
      momentsCarousel(p.moments) +
      (rows ? (f ? '<p class="tracks__head rv">Y más canciones que suenan a nosotros</p>' : '') + '<ol class="tracks">' + rows + '</ol>' : '') +
      (p.url ? '<div class="rv"><a class="btn btn--primary btn--block" href="' + esc(p.url) + '" target="_blank" rel="noopener" data-act="ext">' + I.get('note') + 'Escuchar la playlist completa</a></div>' : '') +
      '</div>';
  };

  /* --------------------------- Experiencia ---------------------------- */
  R.experience = function (g) {
    var e = g.experience || {};
    return hero(
      '<div class="ticket">' +
      '<div class="ticket__media">' + media(g.image, { kind: 'cover', icon: g.icon, alt: g.imageAlt }) +
      '<span class="ticket__badge">Vale por</span></div>' +
      '<div class="ticket__body">' +
      '<p class="ticket__title">' + esc(e.headline || g.title) + '</p>' +
      '<dl class="ticket__meta">' +
      '<div><dt>Para</dt><dd>' + esc(e.for || 'Los dos') + '</dd></div>' +
      '<div><dt>Cuándo</dt><dd>' + esc(e.when || 'Cuando quieras') + '</dd></div>' +
      '</dl>' +
      '<p class="ticket__code"><span>N.º</span> ' + esc(e.code || ('DIA-' + g.day)) + '</p>' +
      '</div></div>', 'd-hero--ticket') +
      '<div class="d-body">' + head(g) + textBlock(g.description) + claimBlock(g) + '</div>';
  };

  /* ----------------------------- Recuerdo ----------------------------- */
  R.memory = function (g) {
    var m = g.memory || {};
    var met = Cal.parseDate(C.FIRST_MET_DATE);
    var days = met ? Math.max(0, Cal.daysBetween(met, Cal.now())) : 0;
    return '<header class="d-hero d-hero--memory">' +
      media(g.image, { kind: 'cover', icon: g.icon, alt: g.imageAlt }) +
      '<div class="memory__overlay rv">' +
      '<p class="memory__place">' + esc(m.place) + '</p>' +
      '<p class="memory__date">' + esc(m.dateLabel) + '</p>' +
      (m.coords ? '<p class="memory__coords">' + esc(m.coords) + '</p>' : '') +
      '</div></header>' +
      '<div class="d-body">' + head(g) + textBlock(g.description) +
      (days > 0 ? '<div class="counter rv"><span class="counter__num" data-count="' + days + '">' + days + '</span>' +
        '<span class="counter__label">' + esc(m.counterLabel || 'días desde entonces') + '</span></div>' : '') +
      '</div>';
  };

  /* ------------------------- Tarro de razones ------------------------- */
  R.reasons = function (g) {
    var total = (g.reasons || []).length;
    return hero(illus(g.icon)) +
      '<div class="d-body">' + head(g) + textBlock(g.description) +
      '<section class="reasons rv" data-reasons>' +
      '<div class="reasons__paper" data-reason-paper>' +
      '<span class="reasons__fold" aria-hidden="true"></span>' +
      '<p class="reasons__num" data-reason-num>Toca el botón</p>' +
      '<p class="reasons__text" data-reason-text aria-live="polite">Saca tu primer papelito del tarro.</p>' +
      '</div>' +
      '<button class="btn btn--primary btn--lg btn--block" type="button" data-act="reason-next">' + I.get('heart') + '<span data-reason-label>Sacar un papelito</span></button>' +
      '<p class="reasons__count" data-reason-count>' + total + ' razones dentro del tarro</p>' +
      '</section></div>';
  };

  function bindReasons(scope, g) {
    var list2 = g.reasons || [];
    var key = 'reasons-' + g.day;
    var seen = S.getExtra(key);
    seen = Array.isArray(seen) ? seen.filter(function (i) { return i < list2.length; }) : [];
    var paper = scope.querySelector('[data-reason-paper]');
    var num = scope.querySelector('[data-reason-num]');
    var text = scope.querySelector('[data-reason-text]');
    var count = scope.querySelector('[data-reason-count]');
    var label = scope.querySelector('[data-reason-label]');

    function updateCount() {
      var left = list2.length - seen.length;
      count.textContent = left > 0
        ? 'Has leído ' + seen.length + ' de ' + list2.length + ' · quedan ' + left + ' en el tarro'
        : '¡Las has leído todas! Vuelven al tarro para que las releas cuando quieras.';
    }
    if (seen.length) updateCount();

    actions['reason-next'] = function (btn) {
      if (!list2.length) return;
      var pool = [];
      for (var i = 0; i < list2.length; i++) if (seen.indexOf(i) < 0) pool.push(i);
      if (!pool.length) { seen = []; pool = list2.map(function (_, k) { return k; }); }
      var pick = pool[Math.floor(Math.random() * pool.length)];
      seen.push(pick);
      S.setExtra(key, seen.slice());
      SFX.play('unwrap');
      SFX.play('sparkle', 250);
      paper.classList.remove('is-new');
      void paper.offsetWidth;
      paper.classList.add('is-new');
      num.textContent = 'Razón n.º ' + (pick + 1);
      text.textContent = list2[pick];
      label.textContent = 'Sacar otro papelito';
      FX.burstFrom(btn, { count: 10, spread: 60 });
      updateCount();
    };
  }

  /* ----------------------------- Acertijo ----------------------------- */
  R.riddle = function (g) {
    var r = g.riddle || { questions: [], reward: {} };
    var solved = !!S.getExtra('quiz-' + g.day);
    return hero(illus(g.icon)) +
      '<div class="d-body">' + head(g) + textBlock(g.description) +
      '<div class="quiz rv" data-quiz' + (solved ? ' hidden' : '') + '>' +
      '<div class="quiz__dots" aria-hidden="true">' +
      r.questions.map(function (q, i) { return '<span class="quiz__dot" data-dot="' + i + '"></span>'; }).join('') +
      '</div>' +
      '<div class="quiz__stage" data-quiz-stage></div>' +
      '</div>' +
      '<section class="quiz-reward" data-quiz-reward' + (solved ? '' : ' hidden') + '>' +
      '<div class="quiz-reward__badge">' + I.get('key') + '</div>' +
      '<p class="eyebrow">Premio desbloqueado</p>' +
      '<h3 class="quiz-reward__title">' + esc(r.reward.title) + '</h3>' +
      '<p class="quiz-reward__text">' + esc(r.reward.text) + '</p>' +
      '<p class="quiz-reward__trip" data-quiz-trip hidden></p>' +
      claimBlock(g) +
      '<button class="link-btn" type="button" data-act="quiz-replay">' + I.get('replay') + 'Volver a jugar</button>' +
      '</section>' +
      '</div>';
  };

  /* ------------------------------ Vídeo ------------------------------- */
  R.video = function (g) {
    return '<div class="d-body d-body--top">' + head(g) +
      '<div class="rv">' + videoPlayer(g.video) + '</div>' +
      textBlock(g.description) + '</div>';
  };

  /* ---------------------- Día 7 · Aniversario ------------------------- */
  /** Segundo regalo del aniversario (charm), debajo de la pulsera. */
  function annivCharm(c) {
    if (!c) return '';
    return '<div class="anniv__charm">' +
      (c.eyebrow ? '<p class="anniv__charm-eyebrow">' + esc(c.eyebrow) + '</p>' : '') +
      '<div class="jewel jewel--sm is-in">' +
      '<span class="jewel__halo" aria-hidden="true"></span>' +
      '<div class="jewel__cushion">' + media(c.image, { kind: 'jewel', model: c.model, alt: c.imageAlt }) + '</div>' +
      SPARKS +
      '</div>' +
      '<p class="anniv__product">' + esc(c.productName) + '</p>' +
      (c.productDetail ? '<p class="anniv__detail">' + esc(c.productDetail) + '</p>' : '') +
      (c.text ? '<p class="anniv__charm-text">' + esc(c.text) + '</p>' : '') +
      '</div>';
  }

  R.anniversary = function (g) {
    var r = g.reveal || {};
    var revealed = !!S.getExtra('anniv-' + g.day);
    var hearts = '';
    for (var i = 1; i <= 7; i++) hearts += '<span class="float-heart float-heart--' + i + '">' + I.get('heartFill') + '</span>';
    return '<div class="anniv">' +
      '<section class="anniv__intro">' +
      '<div class="anniv__hearts" aria-hidden="true">' + hearts + '</div>' +
      '<p class="eyebrow rv">' + esc(g.dates || '') + '</p>' +
      '<h2 class="anniv__title rv" id="detail-title">' + titleEm(g.title) + '</h2>' +
      '<svg class="anniv__beat rv" viewBox="0 0 320 56" aria-hidden="true" focusable="false">' +
      '<path class="anniv__line" d="M2 30h104l9-16 12 34 13-36 10 18h26"/>' +
      '<path class="anniv__heart" d="M188 44s-11-6.7-14-13.4C172 25.7 174.6 20 180 20c3.3 0 5.8 2 8 5 2.2-3 4.7-5 8-5 5.4 0 8 5.7 6 10.6C199 37.3 188 44 188 44z"/>' +
      '<path class="anniv__line anniv__line--2" d="M206 30h112"/>' +
      '</svg>' +
      '<p class="anniv__text rv">' + esc(g.intro) + '</p>' +
      '<div class="rv">' + videoPlayer(g.video) + '</div>' +
      '<button class="btn btn--gold btn--lg btn--block btn--shine anniv__skip" type="button" data-act="anniv-reveal"' + (revealed ? ' hidden' : '') + '>' +
      I.get('heartFill') + 'Continuar a la sorpresa' + I.get('arrowRight') + '</button>' +
      '<p class="anniv__skip-hint"' + (revealed ? ' hidden' : '') + '>Cuando termines el vídeo (o si no puedes esperar)</p>' +
      '</section>' +
      '<section class="anniv__reveal' + (revealed ? ' is-shown' : '') + '" data-anniv-reveal' + (revealed ? '' : ' hidden') + '>' +
      '<p class="anniv__whisper" data-whisper data-text="' + esc(r.whisper) + '">' + (revealed ? esc(r.whisper) : '') + '</p>' +
      '<div class="jewel' + (revealed ? ' is-in' : '') + '" data-jewel>' +
      '<span class="jewel__halo" aria-hidden="true"></span><span class="jewel__rays" aria-hidden="true"></span>' +
      '<div class="jewel__cushion">' + media(r.image, { kind: 'jewel', alt: r.imageAlt }) + '</div>' +
      SPARKS +
      '</div>' +
      '<div class="anniv__after' + (revealed ? ' is-in' : '') + '" data-anniv-after>' +
      '<p class="anniv__product">' + esc(r.productName) + '</p>' +
      '<p class="anniv__detail">' + esc(r.productDetail) + '</p>' +
      (r.quote ? '<blockquote class="anniv__quote">' + esc(r.quote) + '</blockquote>' : '') +
      '<p class="anniv__msg">' + esc(r.text) + '</p>' +
      annivCharm(r.charm) +
      claimBlock(g) +
      '</div>' +
      '</section>' +
      '</div>';
  };

  /* ------------------------ Día 24 · Navidad -------------------------- */
  R.christmas = function (g) {
    var f = g.final || {};
    var revealed = !!S.getExtra('xmas-' + g.day);
    var hiddenAttr = revealed ? '' : ' hidden';
    var count = Cal.discoveredCount();
    var minis = window.ADVENT_GIFTS.map(function (x) {
      var on = S.isOpened(x.day) && Cal.isUnlocked(x.day);
      return '<li class="mini' + (on ? ' is-on' : '') + '" title="Día ' + x.day + '">' + I.get(x.icon) + '<span>' + x.day + '</span></li>';
    }).join('');
    return '<div class="xmas">' +
      '<canvas class="xmas__rain" data-rain aria-hidden="true"></canvas>' +
      '<section class="xmas__intro">' +
      '<div class="xmas__star rv rv--pop" aria-hidden="true"><span class="xmas__rays"></span>' +
      '<svg viewBox="0 0 100 100" focusable="false"><path d="M50 4L62 35L95 37L69 58L78 91L50 73L22 91L31 58L5 37L38 35Z" fill="url(#g-gold)"/></svg></div>' +
      '<p class="eyebrow rv">24 de diciembre de ' + C.YEAR + '</p>' +
      '<h2 class="xmas__title rv" id="detail-title">' + esc(g.title) + ',<br><span class="script">' + esc(C.HER_NAME) + '</span></h2>' +
      '<p class="xmas__text rv">' + esc(g.intro) + '</p>' +
      (revealed ? '' : '<div class="rv" data-xmas-cta><button class="btn btn--gold btn--lg btn--shine" type="button" data-act="xmas-open">' + I.get('gift') + 'Abrir mi último regalo</button></div>') +
      '</section>' +
      '<section class="xmas__part xmas__gift" data-xmas-part' + hiddenAttr + '>' +
      '<div class="xmas__box rv rv--pop">' + media(f.image, { kind: 'product', icon: f.icon || 'gift', alt: f.imageAlt }) + '</div>' +
      '<p class="chip rv">' + I.get('gift') + '<span>Regalo final</span></p>' +
      '<h3 class="xmas__gift-title rv">' + esc(f.title) + '</h3>' +
      '<p class="xmas__gift-text rv">' + esc(f.description) + '</p>' +
      claimBlock(g) +
      '</section>' +
      '<section class="xmas__part xmas__letter" data-xmas-part' + hiddenAttr + '>' +
      letterHTML(g.letter || {}) +
      '</section>' +
      '<section class="xmas__part xmas__recap" data-xmas-part' + hiddenAttr + '>' +
      '<p class="eyebrow rv">Nuestro diciembre</p>' +
      '<p class="xmas__recap-title rv">Has descubierto <strong>' + count + '</strong> de 24 sorpresas</p>' +
      '<ol class="minis rv">' + minis + '</ol>' +
      '<p class="xmas__end rv">Gracias por dejarme quererte un poquito más cada día.</p>' +
      '<p class="xmas__sign rv">' + esc(C.SIGNATURE) + '</p>' +
      '</section>' +
      '</div>';
  };

  /* ============================== BINDERS ============================== */
  var B = {};
  B.reasons = bindReasons;
  B.gallery = bindGallery;

  B.voucher = function (scope) {
    var card = scope.querySelector('[data-tilt]');
    if (!card || UI.reducedMotion() || !window.matchMedia('(hover: hover)').matches) return;
    function move(e) {
      var r = card.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      card.style.setProperty('--ry', (x * 14).toFixed(2) + 'deg');
      card.style.setProperty('--rx', (-y * 14).toFixed(2) + 'deg');
    }
    function leave() { card.style.setProperty('--ry', '0deg'); card.style.setProperty('--rx', '0deg'); }
    card.addEventListener('pointermove', move);
    card.addEventListener('pointerleave', leave);
  };

  B.memory = function (scope) {
    var el = scope.querySelector('[data-count]');
    if (el) FX.countUp(el, Number(el.getAttribute('data-count')), 1600);
  };

  B.playlist = function (scope) {
    bindAudio(scope);
    bindMoments(scope);
    /* Reproductor de Spotify integrado: pausa la música de fondo al usarlo. */
    var frame = scope.querySelector('.song__embed');
    if (!frame) return;
    var used = false;
    function onBlur() {
      setTimeout(function () {
        if (document.activeElement === frame && !used) { used = true; Music.suspend('embed'); }
      }, 0);
    }
    window.addEventListener('blur', onBlur);
    cleanups.push(function () {
      window.removeEventListener('blur', onBlur);
      if (used) Music.resume('embed');
    });
  };

  function fmtTime(s) {
    if (!isFinite(s) || s < 0) return '0:00';
    return Math.floor(s / 60) + ':' + pad(Math.floor(s % 60));
  }

  /** Reproductor de la canción: pausa la música de fondo mientras suena. */
  function bindAudio(scope) {
    var wrap = scope.querySelector('[data-aplayer]');
    if (!wrap) return;
    var a = wrap.querySelector('audio');
    var btn = wrap.querySelector('[data-ap="toggle"]');
    var seek = wrap.querySelector('[data-ap="seek"]');
    var cur = wrap.querySelector('[data-ap="cur"]');
    var dur = wrap.querySelector('[data-ap="dur"]');
    var hero = scope.querySelector('.d-hero--vinyl');
    var song = scope.querySelector('.song');
    var seeking = false;

    function sync() {
      var playing = !a.paused && !a.ended;
      wrap.classList.toggle('is-playing', playing);
      if (hero) hero.classList.toggle('is-playing', playing);
      if (song) song.classList.toggle('is-playing', playing);
      btn.innerHTML = I.get(playing ? 'pause' : 'play');
      btn.setAttribute('aria-label', playing ? 'Pausar la canción' : 'Reproducir la canción');
    }
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (a.paused || a.ended) {
        var p = a.play();
        if (p && p.catch) p.catch(function () { UI.Toast.show('No se ha podido reproducir la canción.'); });
      } else {
        a.pause();
      }
    });
    a.addEventListener('play', function () { Music.suspend('song'); sync(); });
    a.addEventListener('pause', function () { sync(); Music.resume('song'); });
    a.addEventListener('ended', function () { sync(); Music.resume('song'); });
    a.addEventListener('loadedmetadata', function () { dur.textContent = fmtTime(a.duration); });
    a.addEventListener('timeupdate', function () {
      if (!seeking && a.duration) {
        var p = a.currentTime / a.duration;
        seek.value = String(Math.round(p * 1000));
        seek.style.setProperty('--p', (p * 100).toFixed(2) + '%');
      }
      cur.textContent = fmtTime(a.currentTime);
    });
    a.addEventListener('error', function () { wrap.classList.add('is-missing'); });
    seek.addEventListener('input', function () {
      seeking = true;
      seek.style.setProperty('--p', (Number(seek.value) / 10) + '%');
      if (a.duration) a.currentTime = (Number(seek.value) / 1000) * a.duration;
    });
    seek.addEventListener('change', function () { seeking = false; });
    cleanups.push(function () {
      try { a.pause(); } catch (e) { /* nada */ }
      a.removeAttribute('src');
      try { a.load(); } catch (e) { /* nada */ }
      Music.resume('song');
    });
  }

  /** Carrusel de fotos: pasa solo, con flechas, puntos y deslizando el dedo. */
  function bindMoments(scope) {
    var stage = scope.querySelector('[data-moments]');
    if (!stage) return;
    var slides = stage.querySelectorAll('.moments__slide');
    var dots = scope.querySelectorAll('.moments__dot');
    var n = slides.length;
    var idx = 0;
    var timer = 0;
    var touchX = null;
    var reduced = UI.reducedMotion();

    function go(i) {
      i = (i + n) % n;
      if (i === idx) return;
      slides[idx].classList.remove('is-active');
      dots[idx].classList.remove('is-active');
      idx = i;
      /* Reinicia el zoom lento de la foto que entra */
      void slides[idx].offsetWidth;
      slides[idx].classList.add('is-active');
      dots[idx].classList.add('is-active');
      var next = slides[(idx + 1) % n].querySelector('img');
      if (next) next.loading = 'eager';
    }
    function auto() {
      clearInterval(timer);
      if (!reduced) timer = setInterval(function () { go(idx + 1); }, 4200);
    }
    actions['moment-prev'] = function () { go(idx - 1); auto(); };
    actions['moment-next'] = function () { go(idx + 1); auto(); };
    actions['moment-go'] = function (btn) { go(Number(btn.getAttribute('data-to'))); auto(); };
    stage.addEventListener('touchstart', function (e) { touchX = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', function (e) {
      if (touchX === null) return;
      var dx = e.changedTouches[0].clientX - touchX;
      touchX = null;
      if (Math.abs(dx) > 40) { go(idx + (dx < 0 ? 1 : -1)); auto(); }
    });
    auto();
    cleanups.push(function () { clearInterval(timer); });
  }

  B.video = function (scope) {
    var player = bindVideo(scope.querySelector('[data-vplayer]'));
    cleanups.push(player.destroy);
  };

  B.riddle = function (scope, g) {
    var r = g.riddle || { questions: [] };
    var key = 'quiz-' + g.day;
    var quiz = scope.querySelector('[data-quiz]');
    var stage = scope.querySelector('[data-quiz-stage]');
    var reward = scope.querySelector('[data-quiz-reward]');
    var idx = 0;
    var busy = false;

    function normalize(s) {
      return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ ]/g, '').replace(/\s+/g, ' ').trim();
    }
    function dots() {
      Array.prototype.forEach.call(quiz.querySelectorAll('.quiz__dot'), function (d, i) {
        d.classList.toggle('is-done', i < idx);
        d.classList.toggle('is-current', i === idx);
      });
    }
    function draw() {
      var q = r.questions[idx];
      var body;
      if (q.options && q.options.length) {
        body = '<div class="quiz__opts">' + q.options.map(function (o, j) {
          return '<button class="quiz__opt" type="button" data-act="quiz-opt" data-opt="' + j + '">' +
            '<span class="quiz__letter">' + 'ABCDEF'.charAt(j) + '</span><span>' + esc(o) + '</span></button>';
        }).join('') + '</div>';
      } else {
        body = '<form class="quiz__form" data-quiz-form>' +
          '<input class="quiz__input" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Escribe tu respuesta" aria-label="Tu respuesta">' +
          '<button class="btn btn--primary btn--sm" type="submit">Comprobar</button></form>';
      }
      stage.innerHTML = '<div class="quiz__card">' +
        '<p class="quiz__count">Pregunta ' + (idx + 1) + ' de ' + r.questions.length + '</p>' +
        '<h3 class="quiz__q">' + esc(q.q) + '</h3>' + body +
        '<p class="quiz__hint" data-quiz-hint aria-live="polite"></p></div>';
      dots();
      var form = stage.querySelector('[data-quiz-form]');
      if (form) {
        form.addEventListener('submit', function (e) {
          e.preventDefault();
          var input = form.querySelector('input');
          var ok = (q.answers || []).some(function (a) { return normalize(a) === normalize(input.value); });
          answer(ok, form.querySelector('button'), input);
        });
      }
    }
    function answer(ok, el, input, feedback) {
      var q = r.questions[idx];
      var hint = stage.querySelector('[data-quiz-hint]');
      if (ok) {
        busy = true;
        SFX.play('right');
        el.classList.add('is-right');
        FX.burstFrom(el, { count: 8, spread: 45 });
        hint.textContent = feedback || '¡Correcto!';
        idx++;
        dots();
        setTimeout(function () {
          busy = false;
          if (idx >= r.questions.length) finish(); else draw();
        }, feedback ? 1600 : 850);
      } else {
        SFX.play('wrong');
        if (input) {
          input.classList.remove('is-wrong'); void input.offsetWidth; input.classList.add('is-wrong');
        } else {
          el.classList.add('is-wrong');
          el.disabled = true;
        }
        hint.textContent = 'Casi… Pista: ' + (q.hint || 'piénsalo otra vez.');
      }
    }
    function finish() {
      S.setExtra(key, true);
      quiz.hidden = true;
      showTrip();
      if (g.claim) refreshClaim(g); /* el mensaje puede incluir el viaje elegido */
      reward.hidden = false;
      stagger(reward, 0);
      setTimeout(function () {
        smoothScroll(reward, 'start');
        SFX.play('success');
        FX.burstFrom(reward.querySelector('.quiz-reward__badge'), { count: 22, spread: 120 });
      }, 60);
      emitChange();
    }

    /** Muestra en el premio el viaje elegido (pregunta con answer: 'any'). */
    function showTrip() {
      var box = reward.querySelector('[data-quiz-trip]');
      var trip = S.getExtra('trip-' + g.day);
      if (!box || !trip) return;
      box.innerHTML = I.get('pin') + '<span>Próximo destino: <strong>' + esc(trip) + '</strong></span>';
      box.hidden = false;
    }
    showTrip();

    actions['quiz-opt'] = function (btn) {
      if (busy || btn.disabled) return;
      var q = r.questions[idx];
      var j = Number(btn.getAttribute('data-opt'));
      if (q.answer === 'any') {
        var choice = q.options[j];
        S.setExtra('trip-' + g.day, choice);
        answer(true, btn, null, String(q.feedback || '¡Me encanta!').replace(/\{opcion\}/g, choice));
        return;
      }
      answer(j === q.answer, btn);
    };
    actions['quiz-replay'] = function () {
      idx = 0;
      reward.hidden = true;
      quiz.hidden = false;
      draw();
      smoothScroll(quiz, 'center');
    };

    if (!S.getExtra(key) && r.questions.length) draw();
  };

  B.anniversary = function (scope, g) {
    var key = 'anniv-' + g.day;
    var reveal = scope.querySelector('[data-anniv-reveal]');
    var skip = scope.querySelector('.anniv__skip');
    var whisper = scope.querySelector('[data-whisper]');
    var jewel = scope.querySelector('[data-jewel]');
    var after = scope.querySelector('[data-anniv-after]');
    var revealing = false;

    function showSkip() { if (!reveal.classList.contains('is-shown')) skip.hidden = false; }

    function doReveal() {
      if (reveal.classList.contains('is-shown') || revealing) {
        smoothScroll(reveal, 'start');
        return;
      }
      revealing = true;
      S.setExtra(key, true);
      skip.hidden = true;
      var skipHint = scope.querySelector('.anniv__skip-hint');
      if (skipHint) skipHint.hidden = true;
      reveal.hidden = false;
      void reveal.offsetWidth;
      reveal.classList.add('is-shown');
      setTimeout(function () { smoothScroll(reveal, 'start'); }, 120);
      var token = openToken;
      UI.wait(700)
        .then(function () { return FX.typewriter(whisper, whisper.getAttribute('data-text') || '', 65); })
        .then(function () { return UI.wait(450); })
        .then(function () {
          if (token !== openToken) return;
          jewel.classList.add('is-in');
          setTimeout(function () {
            FX.burstFrom(jewel, { count: 26, spread: 150 });
            SFX.play('reveal');
          }, 500);
          return UI.wait(1100);
        })
        .then(function () {
          if (token !== openToken) return;
          after.classList.add('is-in');
          emitChange();
        });
    }

    var player = bindVideo(scope.querySelector('[data-vplayer]'), {
      onEnded: doReveal,
      onError: showSkip,
      onTime: function (t) { if (t > 12) showSkip(); },
    });
    cleanups.push(player.destroy);

    actions['anniv-reveal'] = function () {
      player.pause();
      doReveal();
    };
  };

  B.christmas = function (scope, g) {
    var key = 'xmas-' + g.day;
    var rain = new FX.GoldRain(scope.querySelector('[data-rain]'));
    var t = setTimeout(function () { rain.start(); }, 350);
    cleanups.push(function () { clearTimeout(t); rain.stop(); });

    actions['xmas-open'] = function (btn) {
      S.setExtra(key, true);
      btn.disabled = true;
      SFX.play('finale');
      FX.burstFrom(btn, { count: 30, spread: 160 });
      rain.intensity = 2.4;
      setTimeout(function () { rain.intensity = 1; }, 2600);
      var cta = scope.querySelector('[data-xmas-cta]');
      if (cta) cta.classList.add('is-gone');
      var parts = scope.querySelectorAll('[data-xmas-part]');
      Array.prototype.forEach.call(parts, function (p, i) {
        setTimeout(function () {
          p.hidden = false;
          stagger(p, 0);
          if (i === 0) smoothScroll(p, 'start');
        }, 450 + i * 300);
      });
      setTimeout(function () { if (cta && cta.parentNode) cta.parentNode.removeChild(cta); }, 700);
      emitChange();
    };
  };

  /* ============================ VISOR DE FOTOS ============================ */
  var LB = { el: null, img: null, cap: null, count: null, items: [], idx: 0, touchX: null };

  function lbShow(i) {
    var n = LB.items.length;
    if (!n) return;
    LB.idx = (i + n) % n;
    var it = LB.items[LB.idx];
    LB.img.classList.remove('is-in');
    LB.img.src = it.src;
    LB.img.alt = it.caption || it.theme || ('Foto ' + (LB.idx + 1));
    LB.cap.textContent = it.caption || it.theme || '';
    LB.count.textContent = (LB.idx + 1) + ' / ' + n;
    var multi = n > 1;
    LB.el.querySelector('.lightbox__nav--prev').hidden = !multi;
    LB.el.querySelector('.lightbox__nav--next').hidden = !multi;
    requestAnimationFrame(function () { LB.img.classList.add('is-in'); });
  }

  function lbHide() {
    LB.el.classList.remove('is-open');
    setTimeout(function () {
      if (!LB.el.classList.contains('is-open')) { LB.el.hidden = true; LB.img.removeAttribute('src'); }
    }, 300);
    document.removeEventListener('keydown', lbKeys);
  }

  function lbKeys(e) {
    if (e.key === 'ArrowRight') lbShow(LB.idx + 1);
    else if (e.key === 'ArrowLeft') lbShow(LB.idx - 1);
  }

  function openLightbox(index) {
    if (!current || !current.photos) return;
    var items = [];
    var start = -1;
    if (content.querySelector('[data-book]')) {
      /* Álbum 3D: solo las fotos que han cargado */
      current.photos.forEach(function (p, i) {
        var img = content.querySelector('.book__photo[data-index="' + i + '"] img');
        if (img && img.complete && img.naturalWidth > 0) {
          if (i === index) start = items.length;
          items.push(p);
        }
      });
    } else {
      var figures = content.querySelectorAll('.gallery__item');
      Array.prototype.forEach.call(figures, function (f, i) {
        var m = f.querySelector('.media');
        if (m && m.classList.contains('is-loaded')) {
          if (i === index) start = items.length;
          items.push(current.photos[i]);
        }
      });
    }
    if (start < 0) {
      UI.Toast.show('Esta foto todavía no está disponible.');
      return;
    }
    LB.items = items;
    LB.el.hidden = false;
    void LB.el.offsetWidth;
    LB.el.classList.add('is-open');
    lbShow(start);
    document.addEventListener('keydown', lbKeys);
    UI.Layers.push('lightbox', lbHide);
  }

  function initLightbox() {
    LB.el = document.getElementById('lightbox');
    LB.img = document.getElementById('lightbox-img');
    LB.cap = document.getElementById('lightbox-caption');
    LB.count = document.getElementById('lightbox-count');
    LB.el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-lb]');
      if (b) {
        var a = b.getAttribute('data-lb');
        if (a === 'close') UI.Layers.close('lightbox');
        else if (a === 'prev') lbShow(LB.idx - 1);
        else if (a === 'next') lbShow(LB.idx + 1);
        return;
      }
      if (e.target === LB.el) UI.Layers.close('lightbox');
    });
    LB.el.addEventListener('touchstart', function (e) { LB.touchX = e.touches[0].clientX; }, { passive: true });
    LB.el.addEventListener('touchend', function (e) {
      if (LB.touchX === null || LB.items.length < 2) return;
      var dx = e.changedTouches[0].clientX - LB.touchX;
      LB.touchX = null;
      if (Math.abs(dx) > 50) lbShow(LB.idx + (dx < 0 ? 1 : -1));
    });
  }

  /* ========================= ANIMACIÓN DE APERTURA ========================= */
  function playUnwrap(g) {
    if (g.type === 'christmas') SFX.play('jingle', 150);
    if (UI.reducedMotion()) {
      if (g.type !== 'christmas') SFX.play('reveal');
      return 0;
    }
    if (g.type === 'anniversary') SFX.play('reveal', 150);
    if (g.type === 'anniversary' || g.type === 'christmas') return 250;
    /* La ventana del edificio ya hace de «apertura»: aquí solo suena la campanita
       y el contenido entra suave, sin otra animación encima. */
    SFX.play('reveal', 100);
    return 120;
  }

  /* ============================== ABRIR / CERRAR ============================== */
  function runCleanups() {
    var list2 = cleanups;
    cleanups = [];
    list2.forEach(function (fn) { try { fn(); } catch (e) { /* nada */ } });
  }

  function open(g, opts) {
    opts = opts || {};
    if (UI.Layers.has('detail')) return;
    var fresh = !!opts.fresh;
    openToken++;
    runCleanups();
    actions = {};
    current = g;
    lastFocusDay = g.day;

    var t = TYPES[g.type] || { theme: 'light' };
    sheet.className = 'detail__sheet theme-' + t.theme + ' type-' + g.type;
    dayLabel.innerHTML = '<span>Día</span><b>' + g.day + '</b><span>diciembre</span>';
    dayLabel.setAttribute('aria-label', 'Día ' + g.day + ' de diciembre');
    content.innerHTML = (R[g.type] || R.physical)(g);
    content.scrollTop = 0;
    hydrateMedia(content);

    unwrapEl.hidden = true;
    var base = fresh ? playUnwrap(g) : 60;
    if (!fresh) SFX.play('open');
    /* El contenido entra cuando la ventana ya casi se ha desplegado. */
    if (!UI.reducedMotion()) base += 260;
    stagger(content, base);
    if (B[g.type]) B[g.type](content, g, { fresh: fresh });
    /* Modelos 3D de los regalos (aparecen cuando termina la animación de apertura). */
    if (Models) cleanups.push(Models.mount(content, { delay: base + 150 }));

    root.hidden = false;
    void root.offsetWidth;
    /* Algunos navegadores recuerdan el scroll del contenedor oculto: lo reiniciamos. */
    content.scrollTop = 0;
    setOrigin(g.day);
    root.classList.add('is-open');
    UI.Layers.push('detail', teardown);
    FX.Snow.pause();
    setTimeout(function () { sheet.focus({ preventScroll: true }); }, 60);
  }

  /**
   * La sorpresa nace de su ventana del edificio (y vuelve a ella al cerrar):
   * calculamos el desplazamiento y la escala desde la casilla hasta la hoja.
   */
  function setOrigin(day) {
    sheet.style.removeProperty('--from');
    root.style.removeProperty('--ox');
    root.style.removeProperty('--oy');
    if (UI.reducedMotion()) return;
    var cell = document.querySelector('.cell[data-day="' + day + '"] .cell__btn');
    if (!cell) return;
    var r = cell.getBoundingClientRect();
    if (!r.width || r.bottom < 0 || r.top > window.innerHeight) return;
    var prev = sheet.style.transition;
    sheet.style.transition = 'none';
    sheet.style.transform = 'none';
    var s = sheet.getBoundingClientRect();
    sheet.style.transform = '';
    var cx = r.left + r.width / 2;
    var cy = r.top + r.height / 2;
    var dx = cx - (s.left + s.width / 2);
    var dy = cy - (s.top + s.height / 2);
    var k = Math.max(0.08, Math.min(0.5, Math.min(r.width / s.width, r.height / s.height)));
    sheet.style.setProperty('--from', 'translate(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px) scale(' + k.toFixed(3) + ')');
    root.style.setProperty('--ox', cx.toFixed(0) + 'px');
    root.style.setProperty('--oy', cy.toFixed(0) + 'px');
    void sheet.offsetWidth;
    sheet.style.transition = prev;
  }

  function close() { UI.Layers.close('detail'); }

  function teardown() {
    var token = openToken;
    root.classList.remove('is-open');
    runCleanups();
    actions = {};
    current = null;
    FX.Snow.resume();
    setTimeout(function () {
      if (token !== openToken || root.classList.contains('is-open')) return;
      root.hidden = true;
      content.innerHTML = '';
      unwrapEl.hidden = true;
      unwrapEl.innerHTML = '';
    }, 480);
    var btn = document.querySelector('.cell[data-day="' + lastFocusDay + '"] .cell__btn');
    if (btn) btn.focus({ preventScroll: true });
    document.dispatchEvent(new CustomEvent('advent:closed', { detail: { day: lastFocusDay } }));
  }

  function onAction(e) {
    var a = e.target.closest('[data-act]');
    if (!a || !current) return;
    var act = a.getAttribute('data-act');
    var g = current;
    switch (act) {
      case 'claim': startClaim(g); break;
      case 'sent': confirmSent(g, a); break;
      case 'wa': UI.WhatsApp.open(UI.WhatsApp.messageFor(g)); break;
      case 'copy': copyMessage(g, a); break;
      case 'cancel':
        S.clearPending(g.day);
        refreshClaim(g);
        emitChange();
        break;
      case 'lightbox': openLightbox(Number(a.getAttribute('data-index'))); break;
      case 'ext': Music.pause(); break; /* deja que el enlace se abra normalmente */
      default:
        if (actions[act]) actions[act](a, e);
    }
  }

  function init() {
    root = document.getElementById('detail');
    sheet = document.getElementById('detail-sheet');
    content = document.getElementById('detail-content');
    dayLabel = document.getElementById('detail-day');
    unwrapEl = document.getElementById('unwrap');

    root.addEventListener('click', function (e) {
      if (e.target.closest('[data-close]')) close();
    });
    content.addEventListener('click', onAction);
    content.addEventListener('keydown', function (e) {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role="button"][data-act]')) {
        e.preventDefault();
        onAction(e);
      }
    });
    initLightbox();
  }

  window.AdventViews = {
    init: init,
    open: open,
    close: close,
    get current() { return current; },
  };
})();
