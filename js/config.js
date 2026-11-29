/* ==========================================================================
   24 DÍAS CONTIGO · CONFIGURACIÓN GENERAL
   --------------------------------------------------------------------------
   Este es el archivo de ajustes. El contenido de cada día (textos, imágenes,
   mensajes de WhatsApp…) está en js/gifts.js.
   ========================================================================== */

/**
 * Tu número de WhatsApp en formato internacional, SIN espacios, SIN «+»
 * y SIN símbolos. Ejemplo para España: 34 + número → "34612345678".
 */
const WHATSAPP_NUMBER = "34601394354";

window.ADVENT_CONFIG = Object.freeze({
  /* --- Personas ---------------------------------------------------------- */
  HER_NAME: 'Meli',
  /** Firma que aparece al final de las cartas. */
  SIGNATURE: 'Tuyo, siempre',

  /* --- WhatsApp ---------------------------------------------------------- */
  WHATSAPP_NUMBER: WHATSAPP_NUMBER,
  /**
   * Mensaje por defecto al reclamar un regalo (si el regalo no define uno
   * propio en gifts.js). {regalo} se sustituye por el nombre del regalo y
   * {dia} por el número del día.
   * Usa emojis normales de WhatsApp (❤️ 😍 🥰 😘 🎁 🎄 ✨ 😎) y evita los
   * compuestos (personas con género o tono de piel, banderas…).
   */
  WHATSAPP_DEFAULT_MESSAGE:
    'Holaaaa ❤️ He reclamado mi regalo del calendario de adviento 🎁\n\n' +
    'Regalo: {regalo}\n\n' +
    '¡Quiero canjearlo contigo! 😍',

  /* --- Fechas ------------------------------------------------------------ */
  /** Año del calendario. Las casillas se abren del 1 al 24 de diciembre de este año. */
  YEAR: 2026,
  /** Día en que empezasteis a salir (se usa en el día 7 y en algunos contadores). */
  ANNIVERSARY_DATE: '2025-12-07',
  /** Día en que os conocisteis en persona (Mojácar). */
  FIRST_MET_DATE: '2025-04-12',

  /* --- Desbloquear todo -------------------------------------------------- */
  /**
   * UNLOCK_ALL: true  → las 24 casillas se pueden abrir ya, sin esperar al día
   *                     (la web se comporta como si fuera el 24 de diciembre).
   * UNLOCK_ALL: false → cada casilla se abre en su día (1-24 de diciembre).
   * ⚠️ Ponlo en false antes de dárselo a Meli si quieres que espere a cada día.
   */
  UNLOCK_ALL: false,

  /* --- Modo demostración ------------------------------------------------- */
  /**
   * DEMO_MODE: true  → simula la fecha DEMO_DATE y muestra una pequeña barra
   *                    de pruebas (cambiar fecha / reiniciar progreso).
   * DEMO_MODE: false → usa la fecha real del dispositivo. ¡Déjalo en false
   *                    al publicar para Meli!
   * Con DEMO_MODE activo también puedes usar la URL: index.html?fecha=2026-12-07
   */
  DEMO_MODE: false,
  DEMO_DATE: '2026-12-07',

  /* --- Música ------------------------------------------------------------ */
  MUSIC: Object.freeze({
    SRC: 'assets/music/christmas.m4a',
    /** Volumen inicial (0 a 1). 0.15 = 15 %. */
    DEFAULT_VOLUME: 0.15,
  }),

  /* --- Efectos ----------------------------------------------------------- */
  /** Copos de nieve animados de fondo. */
  SNOW: true,

  /* --- Almacenamiento ---------------------------------------------------- */
  /** Clave de LocalStorage. Si la cambias, el progreso empieza de cero. */
  STORAGE_KEY: 'veinticuatro-dias-contigo-2026-meli',
});
