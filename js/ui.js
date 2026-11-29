/* ==========================================================================
   UTILIDADES DE INTERFAZ
   - Layers: pila de capas (detalle, modal, visor) sincronizada con el botón
     «atrás» del móvil y con la tecla Escape.
   - Toast: avisos breves.
   - Modal.confirm: ventana de confirmación.
   - WhatsApp: generación de enlaces (api.whatsapp.com) y apertura.
   - copyText: copiar al portapapeles con alternativa para navegadores antiguos.
   ========================================================================== */
(function () {
  'use strict';

  var C = window.ADVENT_CONFIG;
  var I = window.AdventIcons;

  /* ------------------------------ Helpers ------------------------------ */
  var ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  function esc(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, function (c) { return ESC_MAP[c]; });
  }

  var reducedMotionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function reducedMotion() { return !!(reducedMotionQuery && reducedMotionQuery.matches); }

  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  function formatDate(date, opts) {
    try {
      return date.toLocaleDateString('es-ES', opts || { day: 'numeric', month: 'long' });
    } catch (e) {
      return date.getDate() + '/' + (date.getMonth() + 1);
    }
  }

  /* ------------------------------- Layers ------------------------------ */
  var Layers = (function () {
    var stack = [];
    var skipPops = 0;
    var historyOK = true;

    function syncLock() {
      document.documentElement.classList.toggle('is-locked', stack.length > 0);
    }

    function push(id, onClose) {
      stack.push({ id: id, onClose: onClose });
      try {
        history.pushState({ advLayer: id, depth: stack.length }, '');
      } catch (e) {
        historyOK = false;
      }
      syncLock();
    }

    /** Cierra la capa indicada (y cualquier capa abierta por encima). */
    function close(id) {
      var idx = -1;
      for (var i = stack.length - 1; i >= 0; i--) {
        if (stack[i].id === id) { idx = i; break; }
      }
      if (idx < 0) return;
      var removed = stack.splice(idx);
      for (var j = removed.length - 1; j >= 0; j--) removed[j].onClose();
      if (historyOK) {
        skipPops++;
        history.go(-removed.length);
      }
      syncLock();
    }

    window.addEventListener('popstate', function () {
      if (skipPops > 0) { skipPops--; return; }
      var top = stack.pop();
      if (top) top.onClose();
      syncLock();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && stack.length) close(stack[stack.length - 1].id);
    });

    return {
      push: push,
      close: close,
      has: function (id) { return stack.some(function (l) { return l.id === id; }); },
      get size() { return stack.length; },
    };
  })();

  /* ------------------------------- Toast ------------------------------- */
  var Toast = (function () {
    var el, timer;
    return {
      show: function (message, ms) {
        el = el || document.getElementById('toast');
        if (!el) return;
        el.textContent = message;
        el.classList.add('is-visible');
        clearTimeout(timer);
        timer = setTimeout(function () { el.classList.remove('is-visible'); }, ms || 3200);
      },
    };
  })();

  /* ------------------------------- Modal ------------------------------- */
  var Modal = (function () {
    var root, okBtn, cancelBtn, titleEl, textEl, iconEl;
    var current = null;
    var lastFocus = null;

    function ensure() {
      if (root) return;
      root = document.getElementById('modal');
      okBtn = document.getElementById('modal-ok');
      cancelBtn = document.getElementById('modal-cancel');
      titleEl = document.getElementById('modal-title');
      textEl = document.getElementById('modal-text');
      iconEl = document.getElementById('modal-icon');

      root.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-modal]');
        if (!btn || !current) return;
        var opts = current;
        if (btn.getAttribute('data-modal') === 'ok') {
          current = null;
          /* Se ejecuta de forma síncrona dentro del clic: así el navegador
             permite abrir WhatsApp en una pestaña nueva sin bloquearlo. */
          if (typeof opts.onConfirm === 'function') opts.onConfirm();
          Layers.close('modal');
        } else {
          Layers.close('modal');
        }
      });
    }

    function hide() {
      var opts = current;
      current = null;
      root.classList.remove('is-open');
      setTimeout(function () { if (!current) root.hidden = true; }, 300);
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
      if (opts && typeof opts.onCancel === 'function') opts.onCancel();
    }

    return {
      /**
       * opts: { title, text, okLabel, cancelLabel, icon, onConfirm, onCancel }
       */
      confirm: function (opts) {
        ensure();
        current = opts;
        lastFocus = document.activeElement;
        titleEl.textContent = opts.title || '';
        textEl.textContent = opts.text || '';
        okBtn.textContent = opts.okLabel || 'Aceptar';
        cancelBtn.textContent = opts.cancelLabel || 'Cancelar';
        iconEl.innerHTML = I.get(opts.icon || 'gift');
        root.hidden = false;
        void root.offsetWidth;
        root.classList.add('is-open');
        Layers.push('modal', hide);
        setTimeout(function () { okBtn.focus({ preventScroll: true }); }, 60);
      },
    };
  })();

  /* ------------------------------ WhatsApp ----------------------------- */
  var WhatsApp = {
    /** Normaliza el número: solo dígitos (formato internacional sin «+»). */
    number: function () {
      return String(C.WHATSAPP_NUMBER || '').replace(/\D/g, '');
    },
    /**
     * Genera el enlace de WhatsApp con el mensaje ya preparado.
     * Se usa api.whatsapp.com/send en lugar de wa.me porque la redirección de
     * wa.me estropea algunos emojis (llegan como «�» o como cuadraditos).
     */
    link: function (message) {
      return 'https://api.whatsapp.com/send?phone=' + WhatsApp.number() +
        '&text=' + encodeURIComponent((message || '').normalize ? (message || '').normalize('NFC') : (message || ''));
    },
    /** Abre WhatsApp (pestaña nueva o, si el navegador lo bloquea, en la misma). */
    open: function (message) {
      var url = WhatsApp.link(message);
      var win = null;
      try { win = window.open(url, '_blank'); } catch (e) { win = null; }
      if (win) {
        try { win.opener = null; } catch (e) { /* nada */ }
      } else {
        window.location.href = url;
      }
    },
    /** Construye el mensaje de un regalo a partir de la plantilla por defecto. */
    messageFor: function (gift) {
      var claim = gift.claim || {};
      var S = window.AdventStore;
      var trip = (S && S.getExtra('trip-' + gift.day)) || 'sorpresa';
      return String(claim.message || C.WHATSAPP_DEFAULT_MESSAGE)
        .replace(/\{regalo\}/g, claim.name || gift.title)
        .replace(/\{dia\}/g, gift.day)
        .replace(/\{viaje\}/g, trip);
    },
  };

  /* ---------------------------- Portapapeles --------------------------- */
  function copyText(text) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none;';
      document.body.appendChild(ta);
      ta.focus({ preventScroll: true });
      ta.select();
      try { ta.setSelectionRange(0, text.length); } catch (e) { /* nada */ }
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      return ok;
    }
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return fallback(); });
    }
    return Promise.resolve(fallback());
  }

  window.AdventUI = {
    esc: esc,
    wait: wait,
    reducedMotion: reducedMotion,
    formatDate: formatDate,
    Layers: Layers,
    Toast: Toast,
    Modal: Modal,
    WhatsApp: WhatsApp,
    copyText: copyText,
  };
})();
