/* ==========================================================================
   CONTENIDO DE LOS 24 DÍAS
   --------------------------------------------------------------------------
   Aquí puedes cambiar textos, imágenes, títulos y mensajes de WhatsApp
   sin tocar la lógica de la aplicación.

   CAMPOS COMUNES
     day          Número del día (1-24). No lo cambies.
     type         Tipo de sorpresa. Valores posibles:
                  letter · photo · voucher · physical · gallery · anniversary
                  playlist · experience · memory · riddle · video · christmas
                  reasons (tarro de razones: campo «reasons» con una lista de frases)
     icon         Ilustración (ver js/icons.js): envelope, note, moon, letterSeal,
                  polaroid, gallery, giftcard, lipstick, charm, bracelet, chocolate,
                  vinyl, keychain, sushi, sea, bow, key, cloche, perfume, popcorn,
                  film, coffee, pin, tree, star, gift, puzzle, rings, teddy,
                  adventCal, panties, powder, spray, bubble, jar, octopus, duck
     title        Título grande de la sorpresa.
     short        Texto corto que aparece en la casilla ya abierta.
     subtitle     Frase bajo el título (opcional).
     description  Texto romántico. Puede ser un texto o una lista de párrafos.
     size         (opcional) Tamaño de la ventanita en el calendario:
                  'xl' la más grande · 'l' grande con lazo · 'f' muy ancha con lazo ·
                  'w' ancha · 'h' alta · 's' normal. Si no lo pones, se usa el
                  reparto de js/calendar.js (SIZES).
     tier         (opcional) Lo detallada que es su ventana: 1 sencilla … 4 de lujo.
     paint        (opcional) Color de las contraventanas: wine, green, navy, ivory, choco.
     image        Ruta relativa a la imagen (opcional). Si no existe, se muestra
                  una ilustración elegante en su lugar.

   REGALO JUNTO A UNA CARTA (solo cartas, opcional)
     extraGift: { eyebrow, title, icon, image, imageAlt, text }
     Se muestra debajo de la carta. Añade también «claim» para poder reclamarlo.

   RECLAMACIÓN (regalos físicos, vales, experiencias y cartas con extraGift)
     claim: {
       label:    Texto del botón (p. ej. «RECLAMAR MI REGALO»).
       name:     Nombre del regalo que aparece en el mensaje de WhatsApp.
       message:  (opcional) Mensaje completo y personalizado de WhatsApp.
                 Si no lo pones, se usa WHATSAPP_DEFAULT_MESSAGE de config.js.
       doneText: (opcional) Frase que se ve cuando ya está reclamado.
     }
   ========================================================================== */
(function () {
  'use strict';

  var GIFTS = [
    /* ------------------------------------------------------------------ 1 */
    {
      day: 1,
      type: 'letter',
      icon: 'envelope',
      title: 'Comienza nuestro diciembre',
      short: 'Carta de bienvenida',
      subtitle: 'La primera casilla tenía que ser una carta.',
      letter: {
        photo: { src: 'assets/images/foto-19.jpg', caption: 'Tú y yo, en nuestro sitio' },
        greeting: 'Mi amor:',
        paragraphs: [
          'Si estás leyendo esto, es que diciembre acaba de empezar y tú acabas de abrir la primera casilla de algo que llevo semanas preparando en secreto.',
          'Quería que este mes fuera distinto. Que cada mañana tuvieras una razón más para sonreír, aunque sea pequeña, aunque solo dure un segundo. Por eso he escondido aquí veinticuatro sorpresas: algunas podrás tocarlas, otras las viviremos juntos y otras son, simplemente, trocitos de nosotros.',
          'No hace falta que corras. Cada día tiene la suya. Ábrelas despacio, guárdalas y vuelve a ellas cuando quieras: este calendario es tuyo y no caduca.',
          'Gracias por elegirme, por tu paciencia, por tu risa y por hacer que hasta lo más normal se convierta en algo especial cuando estás tú.',
          'Empieza nuestro diciembre. Y no se me ocurre mejor forma de vivirlo que contigo.',
        ],
        closing: 'Te quiero muchísimo,',
        ps: 'Mañana hay más. Y pasado. Y al otro…',
      },
    },

    /* ------------------------------------------------------------------ 2 */
    {
      day: 2,
      type: 'photo',
      icon: 'polaroid',
      title: 'Tú y yo, en una foto',
      short: 'Nuestra foto',
      subtitle: 'Un recuerdo para tener a mano.',
      image: 'assets/images/foto-01.jpg',
      imageAlt: 'Una fotografía nuestra',
      caption: 'Tú, yo y este momento',
      description: [
        'Esta es una de mis fotos favoritas. No por cómo salimos, sino por cómo me sentía en ese momento: tranquilo, feliz y en casa. Porque eso eres tú para mí.',
        'Puedes guardarla en el móvil o pedirme que te la dé en papel para ponerla donde más te guste.',
      ],
      claim: {
        label: 'Quiero la foto en papel',
        name: 'Nuestra foto impresa',
        message: 'Holaaaa ❤️ He abierto el día 2 del calendario de adviento.\n\nQuiero nuestra foto impresa en papel 📸\n\n¡Dámela pronto! 😘',
        doneText: 'Te la daré en papel muy pronto.',
      },
    },

    /* ------------------------------------------------------------------ 3 */
    {
      day: 3,
      type: 'voucher',
      icon: 'giftcard',
      title: 'Un caprichito para ti',
      short: 'Vale de 20 €',
      subtitle: 'Para lo que tú quieras. Sin preguntas.',
      voucher: {
        amount: '20',
        currency: '€',
        validity: 'Sin fecha de caducidad',
        note: 'Válido para caprichos, antojos y cosas bonitas porque sí.',
      },
      description: [
        'Veinte euros para lo que te apetezca: ese antojo que llevas días mirando, un café con tus amigas o algo bonito solo porque te lo mereces.',
        'Sin justificar nada. Sin decirme en qué lo gastas (aunque me encantará saberlo).',
      ],
      claim: {
        label: 'Reclamar mi vale',
        name: 'Vale de 20 € para un caprichito',
        message: 'Holaaaa ❤️ He reclamado mi vale del calendario de adviento 🎁\n\nVale: 20 € para un caprichito.\n\n¡Lo quiero ya! 😍',
        doneText: 'Tu caprichito está en camino.',
      },
    },

    /* ------------------------------------------------------------------ 4 */
    {
      day: 4,
      type: 'physical',
      icon: 'powder',
      title: 'El toque final',
      short: 'Polvos Easy Bake',
      subtitle: 'Easy Bake · Loose Baking & Setting Powder.',
      imageAlt: 'Polvos sueltos Easy Bake',
      description: [
        'Los polvos sueltos Easy Bake de Huda Beauty, los de Sephora. Sí, me he enterado de que los querías (tengo mis fuentes).',
        'Para sellar el maquillaje y que te dure perfecto toda la noche. Aunque, para mí, tú ya sales de casa perfecta.',
      ],
      claim: {
        label: 'Reclamar mi regalo',
        name: 'Polvos sueltos Easy Bake (Sephora)',
        message: 'Holaaaa ❤️ He reclamado mi regalo del día 4 del calendario 🎁\n\nRegalo: los polvos sueltos Easy Bake de Sephora ✨\n\n¡Los quiero ya! 😍',
      },
    },

    /* ------------------------------------------------------------------ 5 */
    {
      day: 5,
      type: 'gallery',
      icon: 'gallery',
      title: 'Nuestro pequeño álbum',
      short: 'Álbum digital',
      subtitle: 'Algunos de mis momentos favoritos contigo.',
      description: 'Pasa las páginas con las flechas (o deslizando el dedo) y quédate un ratito en cada foto. Todas tienen algo en común: que en ellas soy feliz.',
      /* Añade o quita fotos libremente. Las proporciones pueden ser distintas.
         caption: frase opcional que aparece bajo la foto (a mano).
         theme:   tema de la foto; sale pequeñito y en cursiva en la esquina de la página. */
      /* Se muestran en un álbum 3D: cada flecha pasa una página (dos fotos). */
      photos: [
        { src: 'assets/images/foto-45.jpg', caption: 'Cómo empezó todo', theme: 'Nuestra primera foto' },
        { src: 'assets/images/foto-20.jpg', caption: '', theme: 'Tú y yo' },
        { src: 'assets/images/foto-26.jpg', caption: 'Nuestra primera Navidad', theme: 'Navidad' },
        { src: 'assets/images/foto-28.jpg', caption: 'Navidad en Madrid', theme: 'Navidad en Madrid' },
        { src: 'assets/images/foto-29.jpg', caption: '', theme: 'Navidad en Madrid' },
        { src: 'assets/images/foto-24.jpg', caption: 'Nochecita por Elche', theme: 'Elche' },
        { src: 'assets/images/foto-25.jpg', caption: '', theme: 'Elche' },
        { src: 'assets/images/foto-23.jpg', caption: 'De compras', theme: 'De compras' },
        { src: 'assets/images/foto-22.jpg', caption: '', theme: 'Tú y yo' },
        { src: 'assets/images/foto-35.jpg', caption: 'Noche en Odiseo', theme: 'Odiseo' },
        { src: 'assets/images/foto-30.jpg', caption: '', theme: 'Tú y yo' },
        { src: 'assets/images/foto-31.jpg', caption: 'Viajecito a Valencia', theme: 'Valencia' },
        { src: 'assets/images/foto-33.jpg', caption: 'De rutita', theme: 'De rutita' },
        { src: 'assets/images/foto-34.jpg', caption: '', theme: 'De rutita' },
        { src: 'assets/images/foto-54.jpg', caption: 'Comunión', theme: 'Comunión' },
        { src: 'assets/images/foto-38.jpg', caption: '', theme: 'Comunión' },
        { src: 'assets/images/foto-17.jpg', caption: 'En lo más alto', theme: 'Atardecer' },
        { src: 'assets/images/foto-44.jpg', caption: 'Bañito en Tabarca', theme: 'Tabarca' },
        { src: 'assets/images/foto-19.jpg', caption: 'Revelación en la playita', theme: 'Revelación en la playita' },
        { src: 'assets/images/foto-41.jpg', caption: '', theme: 'Revelación en la playita' },
        { src: 'assets/images/foto-40.jpg', caption: 'En blanco y negro', theme: 'Revelación en la playita' },
        { src: 'assets/images/foto-43.jpg', caption: 'Cenita en Fratelli', theme: 'Fratelli Pazzi' },
        { src: 'assets/images/foto-55.jpg', caption: '', theme: 'Fratelli Pazzi' },
        { src: 'assets/images/foto-21.jpg', caption: '', theme: 'Tú y yo' },
        { src: 'assets/images/foto-46.jpg', caption: 'Benidorm', theme: 'Benidorm' },
        { src: 'assets/images/foto-47.jpg', caption: 'Carretera y manta', theme: 'En la carretera' },
        { src: 'assets/images/foto-02.jpg', caption: 'Rumbo a Malta ✈️', theme: 'Viaje a Malta' },
        { src: 'assets/images/foto-12.jpg', caption: 'Primer baño', theme: 'Viaje a Malta' },
        { src: 'assets/images/foto-03.jpg', caption: 'Tú y el mar', theme: 'Viaje a Malta' },
        { src: 'assets/images/foto-15.jpg', caption: '', theme: 'Viaje a Malta' },
        { src: 'assets/images/foto-04.jpg', caption: 'Mi chica de rojo', theme: 'Viaje a Malta' },
        { src: 'assets/images/foto-10.jpg', caption: '', theme: 'Viaje a Malta' },
        { src: 'assets/images/foto-05.jpg', caption: 'Callejeando', theme: 'Viaje a Malta' },
        { src: 'assets/images/foto-06.jpg', caption: 'Noches de Malta', theme: 'Viaje a Malta' },
        { src: 'assets/images/foto-07.jpg', caption: 'Cena para dos', theme: 'Viaje a Malta' },
        { src: 'assets/images/foto-14.jpg', caption: '', theme: 'Viaje a Malta' },
        { src: 'assets/images/foto-08.jpg', caption: '', theme: 'Viaje a Malta' },
        { src: 'assets/images/foto-16.jpg', caption: '', theme: 'Viaje a Malta' },
        { src: 'assets/images/foto-09.jpg', caption: 'Atardecer', theme: 'Viaje a Malta' },
        { src: 'assets/images/foto-11.jpg', caption: 'Moto y libertad', theme: 'Viaje a Malta' },
        { src: 'assets/images/foto-13.jpg', caption: 'Mi sitio favorito', theme: 'Viaje a Malta' },
      ],
    },

    /* ------------------------------------------------------------------ 6 */
    {
      day: 6,
      type: 'physical',
      icon: 'octopus',
      title: 'Un pulpito para tu pulsera',
      short: 'Charm pulpo',
      subtitle: 'Un charm de pulpo azul para tu Pandora.',
      imageAlt: 'Charm de Pandora con forma de pulpo azul brillante',
      description: [
        'Un pulpito azul (nuestro color) para tu pulsera Pandora. Brilla como el mar cuando le da el sol.',
        'Dicen que los pulpos tienen ocho brazos y tres corazones. Yo solo tengo dos brazos y un corazón, pero todos son tuyos.',
      ],
      claim: {
        label: 'Reclamar mi regalo',
        name: 'Charm de pulpo azul para mi pulsera Pandora',
        message: 'Holaaaa ❤️ He reclamado mi regalo del día 6 del calendario 🎁\n\nRegalo: el charm del pulpito azul para mi Pandora 🐙💙\n\n¡Lo quiero ya! 😍',
      },
    },

    /* ------------------------------------------------------------------ 7 */
    {
      day: 7,
      type: 'anniversary',
      icon: 'rings',
      claimIcon: 'bracelet',
      title: 'Un año eligiéndonos',
      short: 'Nuestro aniversario',
      dates: '7 · XII · 2025  —  7 · XII · 2026',
      intro: 'Hoy hace un año que empezamos a escribir esto. He juntado algunos de nuestros momentos en un vídeo. Busca un sitio tranquilo, sube el volumen y dale al play.',
      video: {
        src: 'assets/videos/videoespecialdia7.mp4?v=2026113001',
        poster: 'assets/images/foto-50.jpg',
      },
      reveal: {
        whisper: 'Hay algo que quiero devolverte…',
        productName: 'Brazalete Swarovski Mesmera',
        productDetail: 'Corazón blanco · Baño de rodio',
        imageAlt: 'Brazalete Swarovski Mesmera con corazón blanco',
        text: 'Sé cuánto te gustaba. Sé que la perdiste y quería que volvieras a tenerla. Feliz primer aniversario, mi amor. ❤️',
        quote: 'Hay cosas que merecen volver a estar contigo. Esta vez quiero que no tengas que echarla de menos.',
        /* Referencia solo para ti (no se muestra en la web):
           https://www.swarovski.com/es-ES/p-M5535289/Brazalete-Mesmera-Corazon-Blanco-Bano-de-rodio/ */
        /* Segundo regalo del día: aparece debajo de la pulsera.
           model: modelo 3D que se ve si no hay foto (ver js/models3d.js). */
        charm: {
          eyebrow: 'Y como un año se merece dos regalos…',
          productName: 'Charm «Love»',
          productDetail: 'Para tu Pandora · Plata',
          model: 'loveCharm',
          imageAlt: 'Charm de plata con la palabra «love» escrita a mano y un corazón',
          text: 'Para tu pulsera Pandora: cuatro letras que llevo un año entero sintiendo contigo.',
        },
      },
      claim: {
        label: 'Reclamar mis regalos',
        name: 'Pulsera Swarovski y charm «Love» (nuestro primer aniversario)',
        message: 'Holaaaa ❤️ ¡Feliz primer aniversario!\n\nHe reclamado mis regalos del día 7: la pulsera Swarovski ✨ y el charm «love» para mi Pandora 🤍\n\n¡Quiero que me los pongas tú! 🥰',
        doneText: 'Muy pronto volverán a estar en tu muñeca.',
      },
    },

    /* ------------------------------------------------------------------ 8 */
    {
      day: 8,
      type: 'physical',
      icon: 'chocolate',
      title: 'Dulce como tú',
      short: 'Chocolates',
      subtitle: 'Una pequeña caja de chocolates.',
      imageAlt: 'Caja de chocolates',
      description: [
        'Una cajita de chocolates para endulzar un día cualquiera de diciembre.',
        'Son todos para ti. Prometo no robarte más de uno… bueno, de dos.',
      ],
      claim: {
        label: 'Reclamar mi regalo',
        name: 'Caja de chocolates',
      },
    },

    /* ------------------------------------------------------------------ 9 */
    {
      day: 9,
      type: 'playlist',
      icon: 'vinyl',
      typeLabel: 'Música',
      title: 'La canción que nos define',
      short: 'Nuestra canción',
      subtitle: 'Hay canciones que se viven.',
      description: 'De todas las canciones del mundo, hay una que ya no puedo escuchar sin pensar en ti. Ponla, sube el volumen y vuelve conmigo a todos nuestros momentos.',
      playlist: {
        /* La canción protagonista del día.
           spotify: si pegas aquí el enlace de la canción (Spotify → Compartir → Copiar enlace,
           p. ej. https://open.spotify.com/track/XXXX), aparece un reproductor de Spotify dentro
           de la web. Si lo dejas vacío, los botones abren una búsqueda en Spotify y YouTube. */
        featured: {
          title: 'Momentos',
          artist: 'Bryant Myers',
          note: 'Cada vez que suena, vuelvo a todos nuestros momentos. Y en todos estás tú.',
          /* Archivo de audio que suena dentro de la web. */
          audio: 'assets/music/momentos.m4a?v=2026113001',
          spotify: '',
          youtube: '',
        },
        /* Fotos del carrusel «Nuestros momentos» (pasan solas mientras suena la canción). */
        moments: [
          { src: 'assets/images/foto-01.jpg', caption: '' },
          { src: 'assets/images/foto-48.jpg', caption: '' },
          { src: 'assets/images/foto-34.jpg', caption: '' },
          { src: 'assets/images/foto-41.jpg', caption: '' },
          { src: 'assets/images/foto-28.jpg', caption: '' },
          { src: 'assets/images/foto-02.jpg', caption: '' },
          { src: 'assets/images/foto-38.jpg', caption: '' },
          { src: 'assets/images/foto-31.jpg', caption: '' },
          { src: 'assets/images/foto-44.jpg', caption: '' },
          { src: 'assets/images/foto-49.jpg', caption: '' },
          { src: 'assets/images/foto-07.jpg', caption: '' },
          { src: 'assets/images/foto-17.jpg', caption: '' },
          { src: 'assets/images/foto-26.jpg', caption: '' },
          { src: 'assets/images/foto-51.jpg', caption: '' },
          { src: 'assets/images/foto-42.jpg', caption: '' },
          { src: 'assets/images/foto-04.jpg', caption: '' },
          { src: 'assets/images/foto-46.jpg', caption: '' },
          { src: 'assets/images/foto-52.jpg', caption: '' },
          { src: 'assets/images/foto-33.jpg', caption: '' },
          { src: 'assets/images/foto-53.jpg', caption: '' },
        ],
        /* Enlace a una playlist completa (opcional). */
        url: '',
        /* Más canciones (opcional). Ejemplo:
           { title: 'Título', artist: 'Artista', note: 'Frase', spotify: '', youtube: '' } */
        songs: [],
      },
    },

    /* ----------------------------------------------------------------- 10 */
    {
      day: 10,
      type: 'physical',
      icon: 'duck',
      title: 'Un patito para tus llaves',
      short: 'Llavero patito',
      subtitle: 'Un llavero de patito, de Sephora.',
      imageAlt: 'Llavero con forma de patito',
      description: [
        'Un patito pequeñito para colgar de tus llaves. Cada vez que abras la puerta de casa, sabrás que también tienes la llave de otra cosa: de mí.',
        'Así me llevas contigo a todas partes, aunque sea colgando del bolso y con cara de pato.',
      ],
      claim: {
        label: 'Reclamar mi regalo',
        name: 'Llavero de patito (Sephora)',
        message: 'Holaaaa ❤️ He reclamado mi regalo del día 10 del calendario 🎁\n\nRegalo: el llavero del patito 🐥🔑\n\n¡Lo quiero ya! 😍',
      },
    },

    /* ----------------------------------------------------------------- 11 */
    {
      day: 11,
      type: 'experience',
      icon: 'sushi',
      title: 'Cena de sushi para dos',
      short: 'Cena de sushi',
      subtitle: 'Tú eliges el sitio. Yo invito.',
      imageAlt: 'Una mesa con sushi',
      experience: {
        headline: 'Una cena de sushi gratis',
        for: 'Los dos',
        when: 'Cuando tú quieras',
        code: 'SUSHI-1112',
      },
      description: [
        'Vale por una cena de sushi para los dos. Elige el restaurante, el día y la hora: yo me encargo del resto.',
        'Pide todo lo que te apetezca. Sí, también otro plato de salmón.',
      ],
      claim: {
        label: 'Quiero mi cena',
        name: 'Cena de sushi gratis',
        doneText: 'Ve pensando dónde quieres ir.',
      },
    },

    /* ----------------------------------------------------------------- 12 */
    {
      day: 12,
      type: 'letter',
      icon: 'note',
      title: 'Una nota para ti',
      short: 'Nota romántica',
      subtitle: 'Cortita, pero escrita con todo el cariño.',
      letter: {
        photo: { src: 'assets/images/foto-36.jpg', caption: 'Siempre haciendo el tonto contigo' },
        style: 'note',
        greeting: 'Meli:',
        paragraphs: [
          'Solo quería recordarte, por si se te olvida en mitad de un día cualquiera, que eres lo mejor que me ha pasado.',
          'Que me encanta cómo te ríes cuando intentas no reírte. Que me encanta cómo me miras cuando crees que no me doy cuenta. Que me encanta que seas tú.',
          'Y que, pase lo que pase hoy, alguien está pensando en ti y sonriendo como un tonto.',
        ],
        closing: 'Ese alguien soy yo.',
      },
    },

    /* ----------------------------------------------------------------- 13 */
    {
      day: 13,
      type: 'reasons',
      icon: 'jar',
      title: 'El tarro de los «porque sí»',
      short: 'Tarro de razones',
      subtitle: 'Un tarro lleno de razones por las que te quiero.',
      description: 'He metido en este tarro un montón de papelitos. Cada uno es una razón por la que te quiero. Saca uno cuando quieras, sobre todo los días grises: este tarro no caduca.',
      /* ✏️ Cámbialas, quita o añade todas las que quieras. */
      reasons: [
        'Porque contigo hasta un lunes parece viernes.',
        'Por cómo te ríes cuando intentas no reírte.',
        'Porque desde aquel 12 de abril no he dejado de pensar en ti.',
        'Por cómo me miras cuando crees que no me doy cuenta.',
        'Porque Malta fue increíble solo porque estabas tú.',
        'Porque sobrevivimos a Guardamar. Juntos podemos con todo.',
        'Porque cada vez que suena «Momentos», vuelvo a ti.',
        'Por tus abrazos, que arreglan cosas que ni sabía que estaban rotas.',
        'Porque eres mi persona favorita para no hacer absolutamente nada.',
        'Porque me haces querer ser mejor cada día.',
        'Por tu forma de cuidar a los que quieres.',
        'Porque estás preciosa recién levantada (aunque digas que no).',
        'Porque contigo el azul es todavía más bonito.',
        'Porque me entiendes sin que diga nada.',
        'Por las cosas pequeñas: un mensaje de buenos días, una canción, una mirada.',
        'Porque mi casa es donde estés tú.',
        'Porque eres más valiente de lo que te crees.',
        'Porque, después de todo este tiempo, todavía me pones nervioso.',
        'Porque quiero descubrir el mundo contigo, empezando por nuestro próximo viaje.',
        'Porque sí. Y porque siempre.',
      ],
    },

    /* ----------------------------------------------------------------- 14 */
    {
      day: 14,
      type: 'physical',
      icon: 'panties',
      title: 'Un pack muy especial',
      short: 'Pack de braguitas',
      subtitle: 'Esta vez no son robadas del Primark. 😏',
      imageAlt: 'Pack de braguitas',
      description: [
        'Un pack de braguitas bonitas, elegidas por mí con mucho cariño (y con muchísimo criterio).',
        'Pagadas, con su ticket y todo. Jeje.',
      ],
      claim: {
        label: 'Reclamar mi regalo',
        name: 'Pack de braguitas',
        message: 'Holaaaa ❤️ He reclamado mi regalo del día 14 del calendario 🎁\n\nRegalo: un pack de braguitas (esta vez no robadas del Primark 😂)\n\n¡Lo quiero ya! 😘',
        doneText: 'Muy pronto en tu cajón. Legalmente.',
      },
    },

    /* ----------------------------------------------------------------- 15 */
    {
      day: 15,
      type: 'riddle',
      icon: 'puzzle',
      title: '¿Cuánto sabes de nosotros?',
      short: 'Acertijo',
      subtitle: 'Siete preguntas. Un premio escondido.',
      description: 'Antes de llevarte la sorpresa de hoy tienes que demostrar que lo sabes todo de nosotros. Sin presión (bueno, un poquito).',
      riddle: {
        /* answer: posición de la respuesta correcta empezando en 0.
           answer: 'any' → vale cualquiera (se guarda lo que elija; ver «Nuestro siguiente viaje»). */
        questions: [
          {
            q: '¿Dónde nos vimos por primera vez en persona?',
            options: ['En Albatera', 'En Mojácar', 'En tu casa'],
            answer: 1,
            hint: 'Había mar, sol y muchas casitas blancas.',
          },
          {
            q: '¿Qué día empezamos a ser oficialmente «nosotros»?',
            options: ['El 7 de diciembre', 'El 12 de abril', 'El 24 de diciembre'],
            answer: 0,
            hint: 'Lo celebramos hace muy poquito en este calendario.',
          },
          {
            q: '¿Qué es lo que más me gusta de ti?',
            options: ['Tu sonrisa', 'Cómo me miras', 'Todo. Absolutamente todo.'],
            answer: 2,
            hint: 'Piensa en grande. Muy en grande.',
          },
          {
            q: '¿Qué evento fue el más traumante de la relación?',
            options: ['Cuando estrellaste el coche', 'Guardamar y el moro', 'Llegar a Malta y ver un zulo en vez de un hotel'],
            answer: 1,
            hint: 'Hubo playa de por medio…',
          },
          {
            q: '¿Cuál es nuestro color?',
            options: ['Azul', 'Rosa', 'Azul marino'],
            answer: 0,
            hint: 'Ni tan oscuro ni tan rosa.',
          },
          {
            q: '¿Cuántos tatuajes tengo?',
            options: ['Siete', 'Cuatro', 'Ocho'],
            answer: 0,
            hint: 'Cuéntalos bien, que alguno se esconde.',
          },
          {
            q: '¿Nuestro siguiente viaje?',
            options: ['Italia', 'Colombia', 'Andorra'],
            answer: 'any',
            saveAs: 'viaje',
            feedback: '¡Decidido! Nos vamos a {opcion} ✈️',
          },
        ],
        reward: {
          title: 'Has desbloqueado el premio secreto',
          text: 'Sabía que lo acertarías todo. Tu premio: un vale por un masaje de veinte minutos (que seguramente acaben siendo cuarenta) cuando tú quieras.',
        },
      },
      claim: {
        label: 'Quiero mi masaje',
        name: 'Masaje de 20 minutos (premio del acertijo)',
        /* {viaje} se sustituye por el destino que ella haya elegido en el acertijo. */
        message: 'Holaaaa ❤️ He resuelto el acertijo del día 15 😎\n\nPremio: un masaje de 20 minutos.\n\nY nuestro próximo viaje es… ¡{viaje}! ✈️\n\n¡Lo quiero canjear! 😍',
      },
    },

    /* ----------------------------------------------------------------- 16 */
    {
      day: 16,
      type: 'experience',
      icon: 'cloche',
      title: 'Cena en Casa Tomás',
      short: 'Cena en Casa Tomás',
      subtitle: 'Mesa para dos en Crevillente. Invito yo.',
      imageAlt: 'Restaurante Casa Tomás',
      experience: {
        headline: 'Cena gratis en Casa Tomás',
        for: 'Los dos',
        when: 'La noche que elijas',
        code: 'CASATOMAS-1612',
      },
      description: [
        'Vale por una cena en Casa Tomás, en Crevillente. Tú eliges el día; yo reservo, invito y me encargo de todo.',
        'Pide lo que quieras, entrante, principal y postre. Hoy no se mira la carta por la derecha.',
      ],
      claim: {
        label: 'Quiero mi cena',
        name: 'Cena gratis en Casa Tomás (Crevillente)',
        message: 'Holaaaa ❤️ He reclamado mi regalo del día 16 del calendario 🎁\n\nRegalo: cena gratis en Casa Tomás, en Crevillente 🍽️\n\n¡Reserva ya! 😍',
        doneText: 'Ve pensando qué día te apetece ir.',
      },
    },

    /* ----------------------------------------------------------------- 17 */
    {
      day: 17,
      type: 'letter',
      icon: 'heart',
      title: 'Una carta de amor',
      short: 'Carta de amor',
      subtitle: 'Todo lo que siento, por escrito.',
      /* ✏️ Texto de ejemplo: cámbialo por tus palabras. */
      letter: {
        photo: { src: 'assets/images/foto-21.jpg', caption: 'Así, abrazados, es donde quiero estar' },
        greeting: 'Mi Meli:',
        paragraphs: [
          'Llevo un rato delante de esta carta intentando explicar lo que siento por ti, y me doy cuenta de que no hay palabras lo bastante grandes. Así que voy a intentarlo con las pequeñas, que son las que de verdad importan.',
          'Te quiero cuando te ríes y cuando estás seria. Cuando me abrazas por detrás sin avisar y cuando te quedas dormida a mitad de una peli. Te quiero recién levantada, arreglada para salir y con el pelo hecho un desastre. Te quiero en todas tus versiones, y cada día descubro una nueva que me gusta todavía más.',
          'Desde aquel 12 de abril en Mojácar algo cambió en mí. Empecé a contar los días que faltaban para verte, a guardar canciones para enseñártelas, a imaginar planes que antes no me importaban. Sin darme cuenta, te convertiste en mi lugar favorito.',
          'Me haces mejor persona. Me haces reír cuando no tengo ganas y me das calma cuando todo va demasiado deprisa. A tu lado me siento en casa, esté donde esté.',
          'Solo quiero que sepas que, pase lo que pase, aquí me tienes. Hoy, mañana y todos los diciembres que vengan.',
        ],
        closing: 'Te quiero muchísimo, mi vida.',
      },
    },

    /* ----------------------------------------------------------------- 18 */
    {
      day: 18,
      type: 'experience',
      icon: 'popcorn',
      title: 'Te invito al cine',
      short: 'Invitación al cine',
      subtitle: 'Dos entradas, palomitas y tú a mi lado.',
      imageAlt: 'Entradas de cine y palomitas',
      experience: {
        headline: 'Una invitación al cine',
        for: 'Tú y yo, fila de atrás',
        when: 'La peli que tú elijas',
        code: 'CINE-1812',
      },
      description: [
        'Vale por una tarde de cine: las entradas, las palomitas grandes y el refresco corren de mi cuenta.',
        'Tú eliges la peli (sí, aunque sea de miedo y luego no puedas dormir). Yo me encargo de que la mano libre sea la mía.',
      ],
      claim: {
        label: 'Quiero mi cine',
        name: 'Invitación al cine con palomitas',
        message: 'Holaaaa ❤️ He reclamado mi regalo del día 18 del calendario 🎁\n\nRegalo: una invitación al cine con palomitas 🍿\n\n¡Elijo yo la peli! 😎',
      },
    },

    /* ----------------------------------------------------------------- 19 */
    {
      day: 19,
      type: 'video',
      icon: 'film',
      title: 'Momentos que no quiero olvidar',
      short: 'Vídeo de recuerdos',
      subtitle: 'Una pequeña recopilación de nosotros.',
      video: {
        src: 'assets/videos/videodia19.mp4?v=2026113001',
        poster: 'assets/images/poster-malta.jpg',
        /* Vídeo grabado en vertical (9:16) */
        vertical: true,
      },
      description: 'Algunos momentos son tan pequeños que se nos escapan. He querido guardarlos aquí para que no se pierda ninguno.',
    },

    /* ----------------------------------------------------------------- 20 */
    {
      day: 20,
      type: 'experience',
      icon: 'coffee',
      title: 'Desayuno con amor',
      short: 'Desayuno sorpresa',
      subtitle: 'Despertarte ya nunca será lo mismo.',
      imageAlt: 'Desayuno preparado',
      experience: {
        headline: 'Un desayuno preparado por mí',
        for: 'Mi dormilona favorita',
        when: 'La mañana que elijas',
        code: 'DESAYUNO-2012',
      },
      description: [
        'Una mañana te despertarás con un desayuno preparado por mí: café, tostadas, zumo y algo dulce.',
        'Tú eliges el día. Yo pongo el despertador.',
      ],
      claim: {
        label: 'Quiero mi desayuno',
        name: 'Desayuno sorpresa preparado por ti',
      },
    },

    /* ----------------------------------------------------------------- 21 */
    {
      day: 21,
      type: 'letter',
      icon: 'letterSeal',
      title: 'Lo que nunca te digo',
      short: 'Carta especial',
      subtitle: 'Una carta para leer despacio.',
      letter: {
        photo: { src: 'assets/images/foto-40.jpg', caption: 'Mi momento favorito: cualquiera contigo' },
        greeting: 'Mi amor:',
        paragraphs: [
          'Hay cosas que se dicen mejor por escrito. Quizá porque, cuando te tengo delante, me distraigo mirándote y se me olvida todo lo que quería decirte.',
          'Este año ha sido el más bonito de mi vida, y no es una frase hecha. Contigo he aprendido que querer bien es estar en los días buenos y, sobre todo, en los que no lo son tanto. Que se puede reír hasta llorar por una tontería. Que el hogar no es un sitio, es una persona.',
          'Gracias por tu paciencia cuando no la merezco, por tus abrazos cuando no sé pedirlos y por esa forma tuya de hacer que todo parezca más fácil.',
          'No sé qué nos traerá el año que viene, pero sí sé con quién quiero descubrirlo. Quiero más viajes, más cenas improvisadas, más domingos sin planes y más diciembres como este.',
          'Te quiero por lo que eres, por cómo me haces sentir y por todo lo que todavía nos queda por vivir.',
        ],
        closing: 'Hoy, mañana y todos los días,',
      },
    },

    /* ----------------------------------------------------------------- 22 */
    {
      day: 22,
      type: 'experience',
      icon: 'bubble',
      title: 'Una noche bajo las estrellas',
      short: 'Noche en hotel burbuja',
      subtitle: 'Una noche gratis en un hotel burbuja.',
      imageAlt: 'Habitación burbuja transparente bajo las estrellas',
      experience: {
        headline: 'Una noche en un hotel burbuja',
        for: 'Tú, yo y el cielo',
        when: 'Elige una noche despejada',
        code: 'BURBUJA-2212',
      },
      description: [
        'Vale por una noche en un hotel burbuja: una habitación transparente en mitad de la naturaleza para dormir viendo las estrellas.',
        'Sin techo que nos tape el cielo, sin prisas y sin despertador. Tú pones el pijama; yo me encargo de todo lo demás (y de pedir un deseo con cada estrella fugaz).',
      ],
      claim: {
        label: 'Quiero mi noche burbuja',
        name: 'Noche en un hotel burbuja',
        message: 'Holaaaa ❤️ He reclamado mi regalo del día 22 del calendario 🎁\n\nRegalo: una noche en un hotel burbuja bajo las estrellas ✨\n\n¡Que empiece la cuenta atrás! 🥰',
        doneText: 'Ve mirando el cielo: pronto dormiremos bajo él.',
      },
    },

    /* ----------------------------------------------------------------- 23 */
    {
      day: 23,
      type: 'letter',
      icon: 'moon',
      heroIcon: 'envelope',
      title: 'Para cuando me eches de menos',
      short: 'Carta nocturna',
      subtitle: 'Una carta para volver a leer siempre que quieras.',
      letter: {
        photo: { src: 'assets/images/foto-49.jpg', caption: 'Para que me veas cuando no esté' },
        greeting: 'Mi amor:',
        paragraphs: [
          'Si estás leyendo esto porque me echas de menos, primero: yo también a ti. Seguro. Ahora mismo.',
          'Cierra los ojos un segundo. Piensa en la última vez que nos reímos juntos. En mis brazos alrededor de ti. En esa forma que tenemos de entendernos sin hablar. Todo eso sigue ahí, aunque hoy no estemos en el mismo sitio.',
          'La distancia, el cansancio o un mal día no cambian nada de lo importante. Estoy contigo aunque no me veas. Te pienso más de lo que te digo y te quiero más de lo que sé explicar.',
          'Así que respira, sonríe un poquito y escríbeme. O llámame. O simplemente vuelve a leer esta carta todas las veces que haga falta.',
        ],
        closing: 'Siempre a un mensaje de distancia,',
        note: 'Esta carta se queda aquí para siempre. Vuelve a ella cuando lo necesites.',
      },
    },

    /* ----------------------------------------------------------------- 24 */
    {
      day: 24,
      type: 'christmas',
      icon: 'tree',
      title: 'Feliz Navidad',
      short: 'Nochebuena',
      subtitle: 'La última casilla del calendario.',
      intro: 'Hoy se abre la última casilla. Veinticuatro días después, aquí estamos: tú, yo y un último regalo.',
      final: {
        title: 'Un calendario de adviento… de verdad',
        icon: 'adventCal',
        /* Foto opcional: guárdala en assets/gifts/ y añade aquí image: 'assets/gifts/dia-24-calendario.jpg', */
        description: 'Este calendario se termina hoy, pero la cuenta atrás no tiene por qué acabar. Tu último regalo es un calendario de adviento navideño de verdad, con sus casillas, sus sorpresitas y su chocolate, para que el año que viene diciembre vuelva a empezar contigo abriendo puertecitas.',
        imageAlt: 'Calendario de adviento navideño',
      },
      letter: {
        photo: { src: 'assets/images/foto-42.jpg', caption: 'Nuestra primera Navidad juntos' },
        greeting: 'Feliz Navidad, mi amor.',
        paragraphs: [
          'Veinticuatro días, veinticuatro sorpresas y una sola razón: tú.',
          'Ojalá este calendario te haya hecho sonreír tanto como a mí me ha hecho feliz prepararlo. Cada casilla la pensé imaginando tu cara al abrirla.',
          'Gracias por este año. Por elegirme cada día. Por hacer de cualquier momento algo nuestro.',
          'Esta es nuestra primera Navidad juntos de muchas. Y te prometo que el mejor regalo de todos no cabía en ninguna casilla: es todo lo que nos queda por vivir.',
        ],
        closing: 'Con todo mi amor,',
      },
      claim: {
        label: 'Reclamar mi regalo',
        name: 'Calendario de adviento navideño',
        message: 'Holaaaa ❤️ ¡Feliz Navidad! 🎄\n\nHe abierto la última casilla y he reclamado mi calendario de adviento 🎁\n\n¡Quiero abrirlo contigo! 😍',
        doneText: 'Feliz Navidad. Nos vemos bajo el árbol.',
      },
    },
  ];

  /* Etiquetas visibles de cada tipo de sorpresa */
  var TYPES = {
    letter: { label: 'Carta', theme: 'light' },
    photo: { label: 'Recuerdo', theme: 'light' },
    voucher: { label: 'Vale regalo', theme: 'light' },
    physical: { label: 'Regalo físico', theme: 'light' },
    gallery: { label: 'Álbum digital', theme: 'light' },
    anniversary: { label: 'Aniversario', theme: 'night' },
    playlist: { label: 'Playlist', theme: 'dark' },
    experience: { label: 'Experiencia', theme: 'light' },
    memory: { label: 'Recuerdo', theme: 'light' },
    riddle: { label: 'Juego', theme: 'dark' },
    reasons: { label: 'Sorpresa digital', theme: 'light' },
    video: { label: 'Vídeo', theme: 'dark' },
    christmas: { label: 'Navidad', theme: 'night' },
  };

  window.ADVENT_GIFTS = GIFTS;
  window.ADVENT_TYPES = TYPES;
})();
