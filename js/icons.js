/* ==========================================================================
   ICONOS SVG
   --------------------------------------------------------------------------
   Iconografía propia, de trazo fino, dibujada para este proyecto.
   - Iconos de interfaz: viewBox 24×24
   - Ilustraciones de regalos: viewBox 48×48
   Uso: AdventIcons.get('heart', 'clase-extra')
   ========================================================================== */
(function () {
  'use strict';

  /* Corazón base (24×24) reutilizable a cualquier tamaño */
  var HEART = 'M12 20.5s-7.4-4.5-9.4-9C1.2 8.2 3 4.5 6.6 4.5c2.2 0 3.9 1.3 5.4 3.3 1.5-2 3.2-3.3 5.4-3.3 3.6 0 5.4 3.7 4 7-2 4.5-9.4 9-9.4 9z';

  function heartAt(cx, cy, size, extra) {
    var s = size / 24;
    var x = cx - size / 2;
    var y = cy - size / 2;
    /* Compensamos el escalado para que el trazo mida lo mismo que el resto (1.6). */
    var sw = (1.6 / s).toFixed(3);
    return '<path d="' + HEART + '" transform="translate(' + x + ' ' + y + ') scale(' + s + ')" stroke-width="' + sw + '"' + (extra || '') + '/>';
  }

  /* -------------------------- INTERFAZ (24) -------------------------- */
  var UI = {
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    lock: '<rect x="5.5" y="10.5" width="13" height="10" rx="2.2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/><path d="M12 14.5v2"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    play: '<path d="M8.5 5.8v12.4a.8.8 0 0 0 1.2.7l10-6.2a.8.8 0 0 0 0-1.4l-10-6.2a.8.8 0 0 0-1.2.7z" fill="currentColor" stroke="none"/>',
    pause: '<rect x="6.5" y="5" width="3.6" height="14" rx="1.1" fill="currentColor" stroke="none"/><rect x="13.9" y="5" width="3.6" height="14" rx="1.1" fill="currentColor" stroke="none"/>',
    volume: '<path d="M4 9.5h3.2L12 5.6v12.8l-4.8-3.9H4z"/><path d="M15.5 9.2a4 4 0 0 1 0 5.6M18.2 6.6a7.6 7.6 0 0 1 0 10.8"/>',
    mute: '<path d="M4 9.5h3.2L12 5.6v12.8l-4.8-3.9H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
    note: '<path d="M9 17.5V6.2l10-2v11.3"/><circle cx="6.6" cy="17.6" r="2.4"/><circle cx="16.6" cy="15.6" r="2.4"/>',
    sliders: '<path d="M4 7.5h9M17 7.5h3M4 16.5h3M11 16.5h9"/><circle cx="15" cy="7.5" r="2"/><circle cx="9" cy="16.5" r="2"/>',
    chevronLeft: '<path d="M15 5l-7 7 7 7"/>',
    chevronRight: '<path d="M9 5l7 7-7 7"/>',
    arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    copy: '<rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2.2"/><path d="M15.5 8.5V6.2A2.2 2.2 0 0 0 13.3 4H6.2A2.2 2.2 0 0 0 4 6.2v7.1a2.2 2.2 0 0 0 2.2 2.2h2.3"/>',
    chat: '<path d="M20 11.6a8 8 0 0 1-11.7 7.1L4 20l1.4-4A8 8 0 1 1 20 11.6z"/><path d="M9 10.2c.3 1.9 2.6 4.2 4.6 4.6l1.1-1.1 1.6.8-.4 1.3c-3.5.5-7.6-3.6-7.1-7.1l1.3-.4.8 1.6z" stroke-width="1.1"/>',
    printer: '<path d="M7 9V4.5h10V9"/><rect x="3.5" y="9" width="17" height="7.5" rx="2"/><rect x="7" y="13.5" width="10" height="6.5" rx="1"/><circle cx="17" cy="12" r=".6" fill="currentColor"/>',
    sparkle: '<path d="M12 2.5c.7 5 2.4 7.7 7.5 9.5-5.1 1.8-6.8 4.5-7.5 9.5-.7-5-2.4-7.7-7.5-9.5 5.1-1.8 6.8-4.5 7.5-9.5z" fill="currentColor" stroke="none"/>',
    star: '<path d="M12 3.5l2.5 5.3 5.8.7-4.3 4 1.1 5.8L12 16.4l-5.1 2.9 1.1-5.8-4.3-4 5.8-.7z"/>',
    snowflake: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/><path d="M9.6 4.6L12 6.4l2.4-1.8M9.6 19.4L12 17.6l2.4 1.8M3.8 11l2.6 1.1-.4 2.9M20.2 13l-2.6-1.1.4-2.9" stroke-width="1.1"/>',
    sprig: '<path d="M12 12.5c-1.6-3.6-4.9-5-8.5-4 1 .9 1 2.6.3 3.7 1.6-.4 3.1.5 3.4 2 1.5-1.4 3.4-1.8 4.8-1.7z"/><path d="M12 12.5c1.6-3.6 4.9-5 8.5-4-1 .9-1 2.6-.3 3.7-1.6-.4-3.1.5-3.4 2-1.5-1.4-3.4-1.8-4.8-1.7z"/><circle cx="10.4" cy="16" r="1.6"/><circle cx="13.6" cy="16" r="1.6"/><circle cx="12" cy="18.6" r="1.6"/>',
    bell: '<path d="M6 16.5h12l-1.6-2.2V10.5a4.4 4.4 0 0 0-8.8 0v3.8z"/><path d="M10.4 18.6a1.7 1.7 0 0 0 3.2 0M12 4.4v1.7"/>',
    bauble: '<circle cx="12" cy="14.2" r="6.3"/><rect x="10.3" y="5.6" width="3.4" height="2.4" rx=".6"/><path d="M12 5.6V4M6 13c2.4 1.6 9.6 1.6 12 0"/>',
    candle: '<rect x="9" y="10.5" width="6" height="10" rx="1.2"/><path d="M12 3.8c1.6 1.8 1.9 3.3 0 4.9-1.9-1.6-1.6-3.1 0-4.9z"/>',
    gift: '<rect x="4.5" y="10" width="15" height="10" rx="1.4"/><rect x="3.5" y="7" width="17" height="3.5" rx="1"/><path d="M12 7v13"/><path d="M12 7C10.6 4.2 7 3.4 7 5.3S10.4 7 12 7c1.6 0 5 .2 5-1.7S13.4 4.2 12 7z"/>',
    expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v4.8a1.2 1.2 0 0 1-1.2 1.2H5.2A1.2 1.2 0 0 1 4 18.8V7.2A1.2 1.2 0 0 1 5.2 6H10"/>',
    replay: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v3.8h3.8"/>',
    heart: '<path d="' + HEART + '"/>',
    heartFill: '<path d="' + HEART + '" fill="currentColor"/>',
    calendar: '<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
    bellOff: '<path d="M6 16.5h12l-1.6-2.2V10.5a4.4 4.4 0 0 0-8.8 0v3.8z" opacity=".55"/><path d="M10.4 18.6a1.7 1.7 0 0 0 3.2 0M12 4.4v1.7" opacity=".55"/><path d="M4 4l16 16"/>',
  };

  /* ------------------------ ILUSTRACIONES (48) ------------------------ */
  var ART = {
    envelope:
      '<rect x="6" y="12" width="36" height="25" rx="2.5"/><path d="M7 14.5l17 12.5 17-12.5"/><path d="M7 35.5l12.5-10M41 35.5L28.5 25.5"/>' +
      heartAt(24, 27, 8, ' fill="currentColor" stroke="none" opacity=".9"'),
    letterSeal:
      '<path d="M12 8h17l7 7v25a2 2 0 0 1-2 2H12a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2z"/><path d="M29 8v7h7"/><path d="M16 20h14M16 25h14M16 30h8"/>' +
      '<circle cx="33" cy="36" r="5.5"/>' + heartAt(33, 36.2, 6, ' fill="currentColor" stroke="none"'),
    note:
      '<path d="M13 7h16l7 7v26a1.6 1.6 0 0 1-1.6 1.6H13A1.6 1.6 0 0 1 11.4 40V8.6A1.6 1.6 0 0 1 13 7z"/><path d="M29 7v7h7"/><path d="M16.5 21c3-1.5 5 1.5 8 0s5 1.5 8 0M16.5 27c3-1.5 5 1.5 8 0s5 1.5 8 0"/>' +
      heartAt(24, 34.5, 6),
    moon:
      '<path d="M29 8.5A15.5 15.5 0 1 0 39.5 34 13 13 0 0 1 29 8.5z"/>' +
      '<path d="M37 9.5l1 2.3 2.3 1-2.3 1-1 2.3-1-2.3-2.3-1 2.3-1z" fill="currentColor" stroke="none"/>' +
      heartAt(21, 28, 9),
    polaroid:
      '<rect x="10" y="6.5" width="28" height="35" rx="2"/><rect x="14" y="10.5" width="20" height="20" rx="1"/><path d="M14 26.5l6-6 5 5 3-3 6 6"/><circle cx="29" cy="15.5" r="2"/><path d="M18 36h12"/>',
    gallery:
      '<rect x="15" y="7" width="25" height="21" rx="2" transform="rotate(9 27.5 17.5)"/><rect x="8" y="14" width="26" height="22" rx="2"/><path d="M8 31l7-7 5 5 4-4 10 9"/><circle cx="27" cy="20.5" r="2"/>',
    giftcard:
      '<rect x="5" y="12" width="38" height="25" rx="3"/><path d="M16 12v25"/><path d="M16 19.5c-2.5-4.6-8.5-5.4-8.5-2.6 0 2.4 5.6 2.6 8.5 2.6 2.9 0 8.5-.2 8.5-2.6 0-2.8-6-2-8.5 2.6z"/><path d="M16 19.5l-3.5 5M16 19.5l3.5 5"/><path d="M27 27.5h10M27 31.5h6"/>',
    lipstick:
      '<rect x="18.5" y="23" width="11" height="19" rx="1.4"/><path d="M18.5 30h11"/><rect x="20.3" y="17" width="7.4" height="6" rx=".8"/><path d="M20.8 17v-6.4l6.4-4.1V17"/><path d="M23 33.5v5" opacity=".5"/>',
    charm:
      '<circle cx="24" cy="8.5" r="3"/><path d="M24 11.5v6"/>' + heartAt(24, 29.5, 24) +
      '<path d="M18.5 25.5c1-2 2.4-3 4-3" opacity=".7"/>',
    duck:
      '<circle cx="19" cy="6.4" r="3.4"/><path d="M19 9.8v2.8"/>' +
      '<circle cx="19" cy="20" r="7.5"/>' +
      '<path d="M13 25.6C9.6 27.2 8.6 30.4 9.6 33.4 11.2 38 16.6 40.4 24 40.4c8 0 14.6-3.2 14.6-9.4 0-1.6-.4-3-1.1-4.2 1.7-1 2.8-2.6 3.1-4.8-2.4-.4-4.6.3-6.3 1.9-2.2-.9-4.8-1.2-7.9-.8"/>' +
      '<path d="M11.7 20.6c-2.4-.5-4.6-.1-5.9 1.2 1.5 1.4 3.8 1.8 6.2 1"/>' +
      '<circle cx="17.4" cy="18.4" r="1.3" fill="currentColor" stroke="none"/>' +
      '<path d="M20.5 31.5c2.6 3.2 8.4 3.8 12.2.6" opacity=".8"/>',
    octopus:
      '<path d="M14 22.5c0-7.4 4.5-13.5 10-13.5s10 6.1 10 13.5c0 3.3-4.5 6-10 6s-10-2.7-10-6z"/>' +
      '<circle cx="20" cy="21" r="1.4" fill="currentColor" stroke="none"/><circle cx="28" cy="21" r="1.4" fill="currentColor" stroke="none"/>' +
      '<path d="M15.5 26.5c-2.6 2.4-6 3-8.3 1.6-1.4-.9-.7-2.8.8-2.4"/><path d="M18.5 28c-.8 4.4-3.6 7.6-7 8.2-1.6.3-2-1.7-.6-2.1"/>' +
      '<path d="M22.2 28.5c.2 4.6-1.2 8.6-3.8 10.6-1.3 1-2.6-.6-1.5-1.5"/><path d="M25.8 28.5c-.2 4.6 1.2 8.6 3.8 10.6 1.3 1 2.6-.6 1.5-1.5"/>' +
      '<path d="M29.5 28c.8 4.4 3.6 7.6 7 8.2 1.6.3 2-1.7.6-2.1"/><path d="M32.5 26.5c2.6 2.4 6 3 8.3 1.6 1.4-.9.7-2.8-.8-2.4"/>' +
      '<path d="M18.5 13.5c1.2-1.4 2.6-2 4-2" opacity=".6"/>',
    bracelet:
      '<ellipse cx="24" cy="21" rx="16" ry="9.5"/><ellipse cx="24" cy="21" rx="12.5" ry="6.6" stroke-dasharray="1.6 2.2"/><path d="M24 30.5v2.5"/>' +
      heartAt(24, 38.5, 11) +
      '<path d="M38.5 8l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8z" fill="currentColor" stroke="none"/>',
    chocolate:
      '<rect x="6.5" y="12" width="35" height="27" rx="3"/><path d="M6.5 25.5h35M18.2 12v27M29.8 12v27" opacity=".45"/>' +
      '<circle cx="12.3" cy="18.7" r="3.3"/><circle cx="24" cy="18.7" r="3.3"/><circle cx="35.7" cy="18.7" r="3.3"/><circle cx="12.3" cy="32.3" r="3.3"/><circle cx="24" cy="32.3" r="3.3"/>' +
      heartAt(35.7, 32.5, 8),
    vinyl:
      '<circle cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="5.5"/><circle cx="24" cy="24" r="1" fill="currentColor"/><path d="M13.5 18.5a12 12 0 0 1 6-5.6M34.5 29.5a12 12 0 0 1-6 5.6" opacity=".6"/>',
    keychain:
      '<circle cx="15" cy="14" r="7.5"/><path d="M20.3 19.3l4.2 4.2"/><circle cx="25.3" cy="24.3" r="1.3"/>' + heartAt(31.5, 33, 15),
    sushi:
      '<ellipse cx="18" cy="21" rx="10" ry="4.5"/><path d="M8 21v9.5c0 2.5 4.5 4.5 10 4.5s10-2 10-4.5V21"/><ellipse cx="18" cy="21" rx="4.6" ry="2"/><path d="M8 26.5c3 1.4 17 1.4 20 0" opacity=".45"/>' +
      '<path d="M31 41.5l12-27M35 42.5l10-25.5"/>',
    sea:
      '<circle cx="33" cy="14" r="5"/><path d="M33 5.5v2M41.5 14h-2M39 8l-1.4 1.4" opacity=".7"/>' +
      '<path d="M7 31v-7h7v-4h7v5h5v6"/><path d="M11 27.5h2M17.5 23.5h2"/>' +
      '<path d="M5 36c3-2 6-2 9.5 0s6.5 2 9.5 0 6.5-2 9.5 0 6.5 2 9.5 0M5 41.5c3-2 6-2 9.5 0s6.5 2 9.5 0 6.5-2 9.5 0 6.5 2 9.5 0"/>',
    bow:
      '<path d="M24 23.5c-4.2-6.4-14.5-10.8-16.5-6.4s2.4 12.6 16.5 6.4z"/><path d="M24 23.5c4.2-6.4 14.5-10.8 16.5-6.4s-2.4 12.6-16.5 6.4z"/><circle cx="24" cy="23.5" r="3"/><path d="M22 26.5l-5 13M26 26.5l5 13"/>',
    key:
      heartAt(15.5, 16, 17) +
      '<path d="M21.5 21.5l18 18M33.5 33.5l4.5-4.5M37 37l3-3"/>',
    cloche:
      '<path d="M7 34h34M5 38.5h38"/><path d="M9.5 34a14.5 14.5 0 0 1 29 0"/><path d="M24 19.5v-3"/><circle cx="24" cy="14.8" r="1.8"/><path d="M15 28a9.5 9.5 0 0 1 5-5" opacity=".6"/>',
    perfume:
      '<rect x="13" y="20" width="22" height="22" rx="5"/><path d="M20.5 20v-4.5h7V20"/><rect x="18.5" y="9.5" width="11" height="6" rx="1.3"/><path d="M33.5 9l3-2M33.5 12.5h3.5M33.5 16l3 2" opacity=".6"/>' +
      heartAt(24, 31, 9),
    popcorn:
      '<path d="M12.5 21l3.4 21h16.2l3.4-21z"/><path d="M20.5 21l1.2 21M27.5 21l-1.2 21"/><path d="M12.5 21a4.2 4.2 0 0 1 3.7-6.4 4.4 4.4 0 0 1 7.8-3.4 4.4 4.4 0 0 1 7.8 3.4 4.2 4.2 0 0 1 3.7 6.4"/>',
    film:
      '<rect x="5.5" y="10.5" width="37" height="27" rx="3.5"/><path d="M5.5 16h37M5.5 32h37" opacity=".45"/><path d="M10 13.2h2M16 13.2h2M22 13.2h2M28 13.2h2M34 13.2h2M10 34.8h2M16 34.8h2M22 34.8h2M28 34.8h2M34 34.8h2"/><path d="M21 19.8v8.4l7.2-4.2z" fill="currentColor" stroke="none"/>',
    coffee:
      '<path d="M9.5 20h23v8.5a11.5 11.5 0 0 1-23 0z"/><path d="M32.5 22.5h2.7a4.3 4.3 0 0 1 0 8.6h-3.6"/><path d="M7 43h28"/><path d="M16.5 8.5c-1.8 1.8 1.8 3.6 0 6.4M23 7c-1.8 1.8 1.8 3.6 0 6.4M29.5 8.5c-1.8 1.8 1.8 3.6 0 6.4" opacity=".7"/>',
    pin:
      '<path d="M24 43s-13-11.4-13-22a13 13 0 0 1 26 0c0 10.6-13 22-13 22z"/>' + heartAt(24, 21.5, 12),
    tree:
      '<path d="M24 11L13 26h6.5L10 37.5h28L28.5 26H35z"/><path d="M24 37.5v5"/><path d="M24 3.5l1.4 3 3.2.4-2.4 2.2.7 3.2L24 10.7l-2.9 1.6.7-3.2-2.4-2.2 3.2-.4z" fill="currentColor" stroke="none"/>' +
      '<circle cx="20" cy="22" r="1" fill="currentColor"/><circle cx="27" cy="30" r="1" fill="currentColor"/><circle cx="18.5" cy="33" r="1" fill="currentColor"/>',
    star:
      '<path d="M24 5l5.4 11.3 12.4 1.6-9.1 8.6 2.3 12.3L24 32.8l-11 6 2.3-12.3-9.1-8.6 12.4-1.6z"/>',
    gift:
      '<rect x="8" y="20" width="32" height="21" rx="2"/><rect x="6" y="13.5" width="36" height="7" rx="1.6"/><path d="M24 13.5V41"/><path d="M24 13.5c-3-6-11-8-11-3.2S21 13.5 24 13.5c3 0 11 .1 11-3.2s-8-2.8-11 3.2z"/>',
    puzzle:
      '<path d="M10 14h8.5a3.5 3.5 0 1 1 7 0H34v8.5a3.5 3.5 0 1 1 0 7V38H10z"/>' + heartAt(20.5, 27, 10),
    rings:
      '<circle cx="18.5" cy="27" r="10.5"/><circle cx="29.5" cy="27" r="10.5"/>' + heartAt(24, 9.5, 9, ' fill="currentColor" stroke="none"'),
    powder:
      '<path d="M10 28.5v6.5c0 2.6 6.3 4.6 14 4.6s14-2 14-4.6v-6.5"/><ellipse cx="24" cy="28.5" rx="14" ry="4.6"/><ellipse cx="24" cy="28.5" rx="9" ry="2.6" opacity=".5"/>' +
      '<path d="M12.4 20.6l20.5-7.4 1.6 4.5-20.5 7.4z"/>' + heartAt(24, 34.6, 5.5, ' fill="currentColor" stroke="none"'),
    spray:
      '<rect x="15" y="18" width="15" height="24" rx="3.5"/><path d="M18.5 18v-4h8v4"/><path d="M19.5 14v-4h8l2.5 2.2"/>' +
      '<path d="M34 10.5h.01M37 8h.01M37.5 13h.01M40.5 10.5h.01" stroke-width="2.4"/>' + heartAt(22.5, 30.5, 8),
    bubble:
      '<path d="M7 36a17 17 0 0 1 34 0"/><path d="M4.5 36.5h39"/><path d="M14.5 36v-5.5h19V36M15 30.5v-3h6.5v3"/>' +
      '<path d="M24 7.5l.9 2 2 .9-2 .9-.9 2-.9-2-2-.9 2-.9z" fill="currentColor" stroke="none"/>' +
      '<path d="M14 15l.7 1.5 1.5.7-1.5.7-.7 1.5-.7-1.5-1.5-.7 1.5-.7z" fill="currentColor" stroke="none"/>' +
      '<path d="M13 23a12 12 0 0 1 5-7" opacity=".55"/>',
    jar:
      '<rect x="15" y="6.5" width="18" height="5" rx="1.5"/><path d="M16.5 11.5h15v2.5c3.2 1.4 4.5 3.8 4.5 7V37a4.5 4.5 0 0 1-4.5 4.5h-15A4.5 4.5 0 0 1 12 37V21c0-3.2 1.3-5.6 4.5-7z"/>' +
      heartAt(20, 29, 6) + heartAt(28.5, 25, 5.5) + heartAt(26, 35, 5.5, ' fill="currentColor" stroke="none"'),
    panties:
      '<path d="M7 13.5h34v5c-7.5 2-11.5 8-12.8 17.5h-8.4C18.5 26.5 14.5 20.5 7 18.5z"/><path d="M7.4 16.4h33.2" opacity=".6"/>' +
      '<path d="M8.5 18.8c6.5 2 10.4 7.8 11.7 16.4M39.5 18.8c-6.5 2-10.4 7.8-11.7 16.4" stroke-dasharray="1.4 2" opacity=".7"/>' +
      heartAt(24, 22.5, 7, ' fill="currentColor" stroke="none"'),
    teddy:
      /* orejas */
      '<path d="M16.13 13.79A3.8 3.8 0 1 1 20.25 9.38"/><path d="M31.87 13.79A3.8 3.8 0 1 0 27.75 9.38"/>' +
      /* cabeza, hocico, nariz y ojos */
      '<circle cx="24" cy="17" r="8.5"/><ellipse cx="24" cy="20.4" rx="3.4" ry="2.5"/>' +
      '<ellipse cx="24" cy="19.5" rx="1.1" ry=".8" fill="currentColor" stroke="none"/>' +
      '<circle cx="20.6" cy="15.4" r=".9" fill="currentColor" stroke="none"/><circle cx="27.4" cy="15.4" r=".9" fill="currentColor" stroke="none"/>' +
      /* cuerpo, bracitos y patitas */
      '<path d="M18.5 23.6C13.2 26.2 12.8 39 17 41.5h14c4.2-2.5 3.8-15.3-1.5-17.9"/>' +
      '<path d="M16 28c-3 .4-4.6 3-3.7 5.2.8 1.7 3 1.5 4.3.4M32 28c3 .4 4.6 3 3.7 5.2-.8 1.7-3 1.5-4.3.4"/>' +
      '<path d="M19.5 41.5v-2.2M28.5 41.5v-2.2" opacity=".5"/>' +
      heartAt(24, 32.5, 8, ' fill="currentColor" stroke="none" opacity=".9"'),
    adventCal:
      '<rect x="7" y="12" width="34" height="30" rx="2.5"/>' +
      '<path d="M24 12c-2.6-4.2-7.5-4.8-7.5-2.2S21.4 12 24 12c2.6 0 7.5.4 7.5-2.2S26.6 7.8 24 12z"/>' +
      '<rect x="11" y="16.5" width="7" height="6.5" rx="1"/><rect x="20.5" y="16.5" width="7" height="6.5" rx="1"/><rect x="30" y="16.5" width="7" height="6.5" rx="1"/>' +
      '<rect x="11" y="26" width="7" height="6.5" rx="1"/><rect x="30" y="26" width="7" height="6.5" rx="1"/>' +
      '<rect x="11" y="35.5" width="7" height="3.5" rx="1"/><rect x="20.5" y="35.5" width="7" height="3.5" rx="1"/><rect x="30" y="35.5" width="7" height="3.5" rx="1"/>' +
      heartAt(24, 29.3, 7.5, ' fill="currentColor" stroke="none"'),
  };

  /* ------------------- ADORNOS DE LAS PUERTAS (a color) ------------------- */
  var ORN = {
    ornBauble:
      '<circle cx="24" cy="5" r="2.4" fill="none" stroke="#E8C77A" stroke-width="1.4"/>' +
      '<circle cx="24" cy="27.5" r="15.5" fill="#A61F3E"/>' +
      '<path d="M24 12a15.5 15.5 0 0 0 0 31z" fill="#8C1A34" opacity=".55"/>' +
      '<path d="M8.9 24.5c5.2 3.2 25 3.2 30.2 0M8.6 30.5c5.4 3 25.4 3 30.8 0" fill="none" stroke="#E8C77A" stroke-width="2"/>' +
      '<circle cx="16" cy="27.6" r="1.3" fill="#FFF1D6"/><circle cx="24" cy="28.2" r="1.3" fill="#FFF1D6"/><circle cx="32" cy="27.6" r="1.3" fill="#FFF1D6"/>' +
      '<ellipse cx="17.5" cy="19" rx="4.2" ry="2.6" transform="rotate(-35 17.5 19)" fill="#FFFFFF" opacity=".38"/>' +
      '<rect x="19.5" y="7.5" width="9" height="5.5" rx="1.3" fill="#E8C77A"/><path d="M21.5 8v4.5M24 8v4.5M26.5 8v4.5" stroke="#B8935A" stroke-width=".8"/>',
    ornStar:
      '<path d="M24 3.5l5.8 12.4 13.6 1.6-10.1 9.3 2.8 13.4L24 33.4l-12.1 6.8 2.8-13.4-10.1-9.3 13.6-1.6z" fill="#F2C46B"/>' +
      '<path d="M24 3.5v29.9l-12.1 6.8 2.8-13.4-10.1-9.3 13.6-1.6z" fill="#C99A4B" opacity=".55"/>' +
      '<path d="M24 3.5l5.8 12.4L24 22zM43.4 17.5L24 22l9.3 4.8z" fill="#FFF1D6" opacity=".5"/>' +
      '<circle cx="24" cy="22" r="2" fill="#FFF8F0"/>',
    ornTree:
      '<path d="M24 7.5L13.5 21h5.5l-8.5 10.5H17L8 42.5h32l-9-11h6.5L29 21h5.5z" fill="#2F6A4F"/>' +
      '<path d="M24 7.5L13.5 21h5.5l-8.5 10.5H17L8 42.5h16z" fill="#24553F"/>' +
      '<path d="M17.5 24c4 2.5 9.5 2.6 14 .5M13 35c6 3 15.5 3.2 22.5.2" fill="none" stroke="#E8C77A" stroke-width="1.3"/>' +
      '<rect x="21.5" y="42" width="5" height="4.5" rx="1" fill="#7A5236"/>' +
      '<path d="M24 1.5l1.6 3.4 3.7.4-2.8 2.5.8 3.6L24 9.6l-3.3 1.8.8-3.6-2.8-2.5 3.7-.4z" fill="#F2C46B"/>' +
      '<circle cx="21" cy="17" r="1.7" fill="#E2536F"/><circle cx="28" cy="28.5" r="1.8" fill="#F2C46B"/><circle cx="18" cy="31" r="1.8" fill="#E2536F"/><circle cx="30" cy="38.5" r="1.8" fill="#FFF1D6"/><circle cx="16.5" cy="39.5" r="1.6" fill="#F2C46B"/>',
    ornBell:
      '<path d="M24 9.5c-7.3 0-11.3 5.7-11.3 12.3v7.4L8.5 35h31l-4.2-5.8v-7.4c0-6.6-4-12.3-11.3-12.3z" fill="#E8C77A"/>' +
      '<path d="M24 9.5c-7.3 0-11.3 5.7-11.3 12.3v7.4L8.5 35H24z" fill="#C99A4B" opacity=".5"/>' +
      '<path d="M8.5 35h31" stroke="#B8935A" stroke-width="2.2" stroke-linecap="round"/>' +
      '<circle cx="24" cy="38.6" r="3.6" fill="#B8935A"/>' +
      '<path d="M17 18c1-3 3-4.6 5.5-5" stroke="#FFF8F0" stroke-width="1.6" stroke-linecap="round" fill="none" opacity=".7"/>' +
      '<path d="M24 9.5c-3.4-4.6-10-5.4-10-2.1s6.6 2.1 10 2.1c3.4 0 10 1.2 10-2.1s-6.6-2.5-10 2.1z" fill="#A61F3E"/>' +
      '<path d="M22.5 9.5l-3 6M25.5 9.5l3 6" stroke="#A61F3E" stroke-width="2.4" stroke-linecap="round"/><circle cx="24" cy="9.6" r="2" fill="#8C1A34"/>',
    ornCandy:
      '<path d="M30 44V16a7 7 0 0 0-14 0v2" fill="none" stroke="#FFF8F0" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M30 44V16a7 7 0 0 0-14 0v2" fill="none" stroke="#C0283F" stroke-width="7" stroke-dasharray="3.6 4.4"/>' +
      '<path d="M29 12c-1-2-2.5-3-4.5-3.4" fill="none" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round" opacity=".6"/>' +
      '<path d="M30 26c-4-4-10-3-10 0s6 3 10 0c4 3 10 3 10 0s-6-4-10 0z" fill="#2F6A4F"/><circle cx="30" cy="26" r="2" fill="#24553F"/>',
    ornSnow:
      '<g fill="none" stroke="#FFF8F0" stroke-width="2.4" stroke-linecap="round">' +
      '<path d="M24 4v40M6.7 14l34.6 20M6.7 34l34.6-20"/>' +
      '<path d="M19.5 7.5L24 11l4.5-3.5M19.5 40.5L24 37l4.5 3.5M7.5 20.5l5.4-1.6-1.2-5.6M40.5 27.5l-5.4 1.6 1.2 5.6M7.5 27.5l5.4 1.6-1.2 5.6M40.5 20.5l-5.4-1.6 1.2-5.6"/>' +
      '</g><circle cx="24" cy="24" r="4" fill="#BFD9EA"/><circle cx="24" cy="24" r="1.6" fill="#FFFFFF"/>',
    ornGift:
      '<rect x="9" y="21" width="30" height="21" rx="2.5" fill="#A61F3E"/><rect x="9" y="21" width="15" height="21" fill="#8C1A34" opacity=".45"/>' +
      '<rect x="7" y="15" width="34" height="8" rx="2" fill="#C0283F"/>' +
      '<rect x="21.5" y="15" width="5" height="27" fill="#E8C77A"/><rect x="7" y="17.5" width="34" height="3" fill="#E8C77A" opacity=".9"/>' +
      '<path d="M24 15c-3.4-6.4-11.6-7.4-11.6-3.2S20.6 15 24 15c3.4 0 11.6.6 11.6-3.2S27.4 8.6 24 15z" fill="#F2C46B"/><circle cx="24" cy="15" r="2.4" fill="#C99A4B"/>',
    ornHolly:
      '<path d="M24 27C17.5 17.5 9 15.5 3.5 19.5c4 .8 5.2 4.6 4.2 7.6 4-1.8 8 .2 9 4 3.2-3 5.5-4.1 7.3-4.1z" fill="#2F6A4F"/>' +
      '<path d="M24 27C18 22 11 20 4.5 20" fill="none" stroke="#1B3B2C" stroke-width="1.2"/>' +
      '<path d="M24 27c6.5-9.5 15-11.5 20.5-7.5-4 .8-5.2 4.6-4.2 7.6-4-1.8-8 .2-9 4-3.2-3-5.5-4.1-7.3-4.1z" fill="#3B7A5A"/>' +
      '<path d="M24 27c6-5 13-7 19.5-7" fill="none" stroke="#1B3B2C" stroke-width="1.2"/>' +
      '<circle cx="20.5" cy="30" r="4.6" fill="#C0283F"/><circle cx="28" cy="31" r="4.2" fill="#A61F3E"/><circle cx="24" cy="36.6" r="4.4" fill="#B3304E"/>' +
      '<circle cx="19.2" cy="28.6" r="1.3" fill="#FFD8DF"/><circle cx="26.8" cy="29.7" r="1.1" fill="#FFD8DF"/><circle cx="22.8" cy="35.2" r="1.2" fill="#FFD8DF"/>',
    ornSock:
      '<path d="M16.5 12.5h15v15.5l6.6 6.4a6.6 6.6 0 0 1-9.3 9.4l-10.2-9.9a7 7 0 0 1-2.1-5z" fill="#A61F3E"/>' +
      '<path d="M16.5 12.5h7.5v24.3l-5.4-5.2a7 7 0 0 1-2.1-5z" fill="#8C1A34" opacity=".45"/>' +
      '<path d="M16.5 21h15M16.5 26h15" stroke="#E8C77A" stroke-width="1.6"/>' +
      '<path d="M31 38.5l4.5-4.4" stroke="#FFF8F0" stroke-width="3" stroke-linecap="round" opacity=".85"/>' +
      '<rect x="14" y="5.5" width="20" height="8.5" rx="3.5" fill="#FFF8F0"/><circle cx="18" cy="8.5" r="1" fill="#E8DCCB"/><circle cx="25" cy="10.5" r="1" fill="#E8DCCB"/><circle cx="30" cy="8" r="1" fill="#E8DCCB"/>',
    ornCandle:
      '<ellipse cx="24" cy="43" rx="11" ry="2.6" fill="#C99A4B"/>' +
      '<rect x="18" y="20" width="12" height="23" rx="2" fill="#FFF1D6"/><rect x="18" y="20" width="5" height="23" fill="#EBD8B4" opacity=".6"/>' +
      '<path d="M18 21.5h12v3c-1.4 0-1.5 3.2-3 3.2s-1.5-2.2-3-2.2-1.5 4-3 4-1.5-3-3-3z" fill="#F7E3BD"/>' +
      '<path d="M24 5.5c4.2 4.6 5 8.3 0 13-5-4.7-4.2-8.4 0-13z" fill="#F2B544"/><path d="M24 9.5c2.1 2.5 2.4 4.6 0 7.3-2.4-2.7-2.1-4.8 0-7.3z" fill="#FFF4D6"/>' +
      '<path d="M24 18.5v2" stroke="#3B2A22" stroke-width="1.2"/>' +
      '<path d="M13 41c2-3.5 5-4.6 8-4.2-1.5 2.4-4.6 4-8 4.2zM35 41c-2-3.5-5-4.6-8-4.2 1.5 2.4 4.6 4 8 4.2z" fill="#2F6A4F"/><circle cx="24" cy="39.5" r="1.8" fill="#C0283F"/>',
    ornGinger:
      '<circle cx="24" cy="11.5" r="6.8" fill="#B5733F"/>' +
      '<path d="M14.5 20.5h19c2.1 0 3.7 1.6 3.7 3.6s-1.6 3.6-3.7 3.6H30.5v6l4.4 6.2c1.1 1.9-.3 4.2-2.4 4.2-1 0-1.9-.5-2.4-1.4L24 38.6l-6.1 4.1c-.5.9-1.4 1.4-2.4 1.4-2.1 0-3.5-2.3-2.4-4.2l4.4-6.2v-6h-3c-2.1 0-3.7-1.6-3.7-3.6s1.6-3.6 3.7-3.6z" fill="#B5733F"/>' +
      '<circle cx="21.6" cy="10.4" r="1.1" fill="#3B2A22"/><circle cx="26.4" cy="10.4" r="1.1" fill="#3B2A22"/>' +
      '<path d="M21 13.6c1.8 1.6 4.2 1.6 6 0" fill="none" stroke="#FFF8F0" stroke-width="1.2" stroke-linecap="round"/>' +
      '<circle cx="24" cy="25" r="1.4" fill="#C0283F"/><circle cx="24" cy="30" r="1.4" fill="#2F6A4F"/>' +
      '<path d="M12.5 22.5l2 1.6-2 1.6M35.5 22.5l-2 1.6 2 1.6M15 40.5l2.2-1M33 40.5l-2.2-1" fill="none" stroke="#FFF8F0" stroke-width="1.2" stroke-linecap="round"/>',
    ornHeart:
      '<circle cx="24" cy="4.5" r="2.2" fill="none" stroke="#E8C77A" stroke-width="1.4"/><rect x="21" y="6.5" width="6" height="4" rx="1" fill="#E8C77A"/>' +
      '<path d="M24 43s-17-10.4-17-22.4C7 14.4 11.2 10.8 16 10.8c3.6 0 6.3 2 8 4.6 1.7-2.6 4.4-4.6 8-4.6 4.8 0 9 3.6 9 9.8C41 32.6 24 43 24 43z" fill="#C0283F"/>' +
      '<path d="M24 43s-17-10.4-17-22.4C7 14.4 11.2 10.8 16 10.8c3.6 0 6.3 2 8 4.6z" fill="#A61F3E" opacity=".5"/>' +
      '<path d="M24 43s-17-10.4-17-22.4C7 14.4 11.2 10.8 16 10.8c3.6 0 6.3 2 8 4.6 1.7-2.6 4.4-4.6 8-4.6 4.8 0 9 3.6 9 9.8C41 32.6 24 43 24 43z" fill="none" stroke="#E8C77A" stroke-width="1.6"/>' +
      '<ellipse cx="15" cy="18" rx="3.4" ry="2" transform="rotate(-40 15 18)" fill="#FFFFFF" opacity=".4"/>',
  };

  function svg(viewBox, body, cls, sw) {
    return '<svg class="i ' + (cls || '') + '" viewBox="0 0 ' + viewBox + ' ' + viewBox + '" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round">' + body + '</svg>';
  }

  window.AdventIcons = {
    /** Devuelve el SVG de un icono por nombre (interfaz o ilustración). */
    get: function (name, cls) {
      if (ORN[name]) return '<svg class="i i--color ' + (cls || '') + '" viewBox="0 0 48 48" aria-hidden="true" focusable="false">' + ORN[name] + '</svg>';
      if (UI[name]) return svg(24, UI[name], cls, 1.7);
      if (ART[name]) return svg(48, ART[name], cls, 1.6);
      return svg(48, ART.gift, cls, 1.6);
    },
    has: function (name) { return !!(UI[name] || ART[name] || ORN[name]); },
  };
})();
