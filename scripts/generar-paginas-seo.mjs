// scripts/generar-paginas-seo.mjs
// Genera las 6 páginas de servicio estáticas (SEO) en public/<slug>/index.html con diseño visual premium.
// Uso: node scripts/generar-paginas-seo.mjs  (--avisar para IndexNow)
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://imagineandstamp.site';
const WA = '525650469993';
const HOY = new Date().toISOString().slice(0, 10);
const ZONAS = 'Ciudad de México, Iztapalapa, Estado de México y a distancia en todo México';

const wa = (msg) => `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const SERVICIOS = [
  {
    slug: 'paginas-web',
    menu: 'Páginas web',
    title: 'Creación de Páginas Web en CDMX y todo México para Negocios | Imagine & Stamp',
    description: 'Diseño y creación de páginas web para negocios en CDMX y todo México: rápidas, hechas para celular, con botón a WhatsApp y listas para aparecer en Google. Dominio y publicación incluidos.',
    h1: 'Creación de páginas web para negocios en CDMX y todo México',
    lead: 'Una página que carga rápido en el celular, explica lo que vendes y manda a tus clientes directo a tu WhatsApp. La diseñamos, la publicamos y te ayudamos a que aparezca en Google.',
    msg: 'Hola René, vi su página y quiero cotizar una página web para mi negocio',
    cta: 'Cotizar mi página web',
    og: 'og-menu-demo.jpg',
    serviceType: 'Diseño y desarrollo de páginas web',
    hero: {
      src: '/img-servicios/vicma-laser-desktop.webp',
      alt: 'Página web comercial de Vicma Laser con cotizador y diseño para computadora y celular',
      tipo: 'foto',
      width: 900,
      height: 526,
    },
    beneficios: [
      ['Hecha para celular', 'Más de 8 de cada 10 visitas llegan desde el teléfono. Diseñamos primero para pantalla chica.'],
      ['Carga en segundos', 'Imágenes comprimidas y código ligero: Google premia las páginas rápidas y tus clientes no se van.'],
      ['Clientes a tu WhatsApp', 'Botones de contacto en cada sección. El cliente te escribe con un toque, sin formularios.'],
      ['Lista para Google', 'Títulos, descripciones, datos estructurados y mapa del sitio configurados desde el día uno.'],
    ],
    secciones: [
      ['Qué incluye tu página web', [
        'Diseño a la medida con los colores y el logo de tu marca (nada de plantillas genéricas).',
        'Secciones de servicios, galería, preguntas frecuentes, ubicación y contacto.',
        'Registro y conexión de tu dominio (.com, .mx o el que prefieras) y candado de seguridad https.',
        'Configuración en Google Search Console y en tu perfil de Google Maps.',
        'Aviso de privacidad y botón flotante de WhatsApp.',
      ]],
      ['Tipos de página que hacemos', [
        'Landing page para anuncios de Facebook, Instagram o Google.',
        'Página informativa para negocio local: consultorio, taller, despacho, gimnasio, escuela.',
        'Catálogo de productos con pedido por WhatsApp.',
        'Página para industria y servicios técnicos con cotizador y galería de trabajos.',
      ]],
    ],
    demos: [
      ['Vicma Laser · corte láser industrial', '/#/vicma-laser', '/img-servicios/vicma-laser.webp'],
      ['Strong Gym · catálogo con pedidos', '/#/strong-gym', '/img-servicios/strong-gym.webp'],
    ],
    faqs: [
      ['¿Cuánto cuesta una página web?', 'Depende de cuántas secciones necesites y si llevará catálogo o pedidos. Cuéntanos por WhatsApp qué vendes y te mandamos una cotización clara, con un solo pago.'],
      ['¿Cuánto tiempo tardan en entregarla?', 'Una landing page suele quedar en pocos días. Un sitio con varias secciones toma más; te damos la fecha antes de empezar.'],
      ['¿Incluye dominio y hosting?', 'Sí, te ayudamos a registrar tu dominio y dejamos la página publicada y funcionando. Revisa también nuestra página de hosting y dominio.'],
      ['¿Necesito tener un local para que la página me sirva?', 'No. Muchos de nuestros clientes trabajan a domicilio o por pedido. La página y tu perfil de Google funcionan igual con zona de servicio.'],
      ['¿Puedo hacer cambios después?', 'Sí. Los cambios de textos, precios o fotos se hacen rápido; pregúntanos por el plan de mantenimiento.'],
    ],
  },
  {
    slug: 'aplicaciones-para-negocios',
    menu: 'Aplicaciones para negocios',
    title: 'Creación de Apps para Negocios en CDMX y todo México: Restaurantes, Gyms y Más | Imagine & Stamp',
    description: 'Creamos la app de tu negocio en CDMX y todo México: menú, catálogo o agenda que tus clientes abren con un QR o un link y agregan a su pantalla de inicio. Pedidos y citas directo a tu WhatsApp, sin tiendas de apps y sin comisiones. Desde $1,650 MXN.',
    h1: 'Creación de apps para negocios en todo México, sin pasar por tiendas de apps',
    lead: 'Tu negocio en el celular de tus clientes: abren tu app con un QR o un link, la agregan a su pantalla de inicio y te mandan pedidos o citas directo a tu WhatsApp. Sin pagar cuotas a Apple o Google, sin esperar aprobaciones y lista en días.',
    msg: 'Hola René, quiero una app para mi negocio',
    cta: 'Cotizar mi app',
    og: 'og-menu-demo.jpg',
    serviceType: 'Desarrollo de aplicaciones web para negocios',
    price: '1650',
    precioTexto: 'Desde $1,650 MXN, un solo pago',
    hero: {
      src: ['/img-servicios/strong-gym.webp', '/img-servicios/tarjeta-barberia.webp'],
      alt: 'Apps web para negocios: catálogo fitness y agenda de citas abiertas en celulares',
      tipo: 'doble-celular',
      width: 390,
      height: 844,
    },
    beneficios: [
      ['Sin tiendas de apps', 'No dependes de la aprobación de Apple o Google ni pagas sus cuotas anuales. Tu app está lista en días.'],
      ['Sin descargas pesadas', 'Tus clientes la abren al instante desde un QR o un link y la agregan a su pantalla de inicio.'],
      ['Pedidos y citas a tu WhatsApp', 'Carrito o agenda que te manda todo ordenado, sin comisiones por pedido.'],
      ['Con tu marca', 'Tus colores, tu logo y tus fotos. Se ve y se siente como la app de tu negocio.'],
    ],
    planes: [
      {
        nombre: 'Básico',
        precio: 'Desde $1,650 MXN',
        subtitulo: 'Un solo pago',
        items: [
          'App de menú, catálogo o tarjeta',
          'Pedidos o citas directo a tu WhatsApp',
          'Código QR en alta resolución',
          'Soporte y asesoría técnica',
        ],
        destacado: false,
      },
      {
        nombre: 'Profesional',
        precio: 'Desde $3,490 MXN',
        subtitulo: 'Un solo pago',
        items: [
          'Panel para cambiar precios y productos tú mismo',
          'Historial de pedidos de tus clientes',
          'Se agrega a la pantalla de inicio con el ícono de tu negocio',
          'Carrito con opciones, extras y notas',
          'Dominio propio (tunegocio.com) el primer año',
          'Display acrílico QR para tu mostrador',
        ],
        destacado: true,
      },
      {
        nombre: 'A tu medida',
        precio: 'Cotización',
        subtitulo: 'Por WhatsApp',
        items: [
          'Múltiples sucursales y puntos de venta',
          'Cobros con tarjeta y SPEI integrados',
          'Cupones de descuento y fidelización',
          'Pack de displays y stickers físicos',
          'Capacitación y asesoría continua',
        ],
        destacado: false,
      },
    ],
    secciones: [
      ['Para qué negocios', [
        'Restaurantes, taquerías, bares y cafeterías: menú con carrito y pedidos.',
        'Gimnasios: catálogo de suplementos y rutinas.',
        'Barberías, estéticas, clínicas y veterinarias: servicios y agenda de citas.',
        'Tiendas y distribuidores: catálogo de productos con pedido por WhatsApp.',
      ]],
    ],
    demos: [
      ['Candymar · restaurante', 'https://candymar.imagineandstamp.site', '/img-servicios/candymar.webp'],
      ['Strong Gym · catálogo', '/#/strong-gym', '/img-servicios/strong-gym.webp'],
      ['Barbería Gentleman\'s Cut', '/#/tarjeta-barberia', '/img-servicios/tarjeta-barberia.webp'],
      ['Veterinaria Vita Vet', '/#/tarjeta-veterinaria', '/img-servicios/tarjeta-veterinaria.webp'],
    ],
    faqs: [
      ['¿Es una app de la Play Store o App Store?', 'No. Es una app web: tus clientes la abren desde un QR o un link y la agregan a su pantalla de inicio. Así te ahorras las cuotas y aprobaciones de las tiendas, y la tienes lista en días.'],
      ['¿Funciona en iPhone y Android?', 'Sí. En Android el celular ofrece agregarla a la pantalla de inicio; en iPhone se agrega desde Safari con Compartir y luego "Agregar a inicio".'],
      ['¿Cuánto cuesta?', 'El plan Básico es desde $1,650 MXN y el Profesional desde $3,490 MXN, en un solo pago. Lo que lleve a la medida se cotiza por WhatsApp.'],
      ['¿Cuánto tardan en entregarla?', 'Una app básica suele quedar en 2 o 3 días después de recibir tu información; la Profesional toma un poco más. Te damos la fecha antes de empezar.'],
      ['¿Puedo cambiar precios y productos yo mismo?', 'Sí, con el plan Profesional tienes un panel para hacerlo desde tu celular. En el Básico nos mandas los cambios por WhatsApp.'],
    ],
  },
  {
    slug: 'hosting-y-dominio',
    menu: 'Hosting y dominio',
    title: 'Hosting y Dominio para tu Página Web en México | Imagine & Stamp',
    description: 'Registramos tu dominio, configuramos tu hosting y publicamos tu página web con candado de seguridad y correo con tu marca. Atención directa por WhatsApp en CDMX.',
    h1: 'Hosting y dominio para tu página web, sin complicarte',
    lead: 'Comprar un dominio y un hosting no debería ser un dolor de cabeza. Nosotros lo registramos, lo configuramos y dejamos tu página publicada. Tú solo nos dices qué nombre quieres.',
    msg: 'Hola René, necesito ayuda con hosting y dominio para mi página web',
    cta: 'Pedir ayuda con mi dominio',
    og: 'og-menu-demo.jpg',
    serviceType: 'Hosting web y registro de dominios',
    hero: {
      src: '/img-servicios/hosting.webp',
      alt: 'Hospedaje web de alta velocidad, dominio propio y correos con tu marca en servidores seguros',
      tipo: 'foto',
      width: 900,
      height: 675,
    },
    beneficios: [
      ['Tu nombre en internet', 'Te ayudamos a elegir y registrar tu dominio .com, .mx, .com.mx o .site.'],
      ['Candado de seguridad', 'Tu página carga con https, que da confianza y Google lo toma en cuenta.'],
      ['Correo con tu marca', 'Configuramos un correo tipo contacto@tunegocio.com para que te vean profesional.'],
      ['Te avisamos antes de vencer', 'Llevamos el control de renovaciones para que tu página nunca se caiga por un pago olvidado.'],
    ],
    secciones: [
      ['Qué incluye el servicio', [
        'Registro y administración del dominio a tu nombre (tú eres el dueño).',
        'Configuración del servidor con certificado SSL (https con candado verde).',
        'Cuentas de correo con el nombre de tu negocio para ti y tu equipo.',
        'Publicación y conexión con tu página web.',
        'Migración si ya tienes tu página en otro lado y te cobran caro o falla seguido.',
      ]],
      ['Por qué hacerlo con nosotros', [
        'Atención por WhatsApp en español, sin lidiar con paneles complicados en inglés ni robots de soporte.',
        'Servidores rápidos y estables.',
        'Un solo contacto para diseño, página, dominio y hosting.',
      ]],
    ],
    demos: [
      ['Vicma Laser · hosting rápido', '/#/vicma-laser', '/img-servicios/vicma-laser.webp'],
      ['Candymar · alta disponibilidad', 'https://candymar.imagineandstamp.site', '/img-servicios/candymar.webp'],
    ],
    faqs: [
      ['¿El dominio queda a mi nombre?', 'Sí. Lo registramos a tu nombre para que siempre sea tuyo, aunque algún día cambies de proveedor.'],
      ['¿Qué dominio me conviene, .com o .mx?', 'Si vendes solo en México, un .mx o .com.mx da confianza local. El .com es el más conocido. Te ayudamos a decidir según tu nombre y presupuesto.'],
      ['¿Cada cuánto se paga?', 'El dominio y el hosting se renuevan cada año. Te avisamos con tiempo para que no se venza.'],
      ['¿Pueden pasar mi página de otro hosting?', 'Sí, la migramos sin que pierdas tu dominio ni tus correos.'],
    ],
  },
  {
    slug: 'menu-digital',
    menu: 'Menús digitales',
    title: 'Menú Digital QR con Pedidos por WhatsApp para Restaurantes | Imagine & Stamp',
    description: 'Menú digital con código QR, carrito de compras y pedidos directo a tu WhatsApp, sin comisiones por pedido. Un solo pago de $1,650 MXN. Restaurantes, taquerías y cafeterías en CDMX y todo México.',
    h1: 'Menú digital QR con pedidos directo a tu WhatsApp',
    lead: 'Tus clientes escanean el QR, ven fotos y precios, arman su pedido y te llega completo a tu WhatsApp. Sin apps, sin comisiones por pedido y lo actualizas en un minuto.',
    msg: 'Hola René, quiero un menú digital QR con pedidos a WhatsApp para mi negocio',
    cta: 'Quiero mi menú digital',
    og: 'og-menu-demo.jpg',
    serviceType: 'Menú digital QR para restaurantes',
    price: '1650',
    precioTexto: 'Un solo pago de $1,650 MXN',
    hero: {
      src: '/img-servicios/candymar.webp',
      alt: 'Menú digital QR de Candymar abierto en un celular con carrito de pedidos a WhatsApp',
      tipo: 'celular',
      width: 390,
      height: 844,
    },
    beneficios: [
      ['Cero comisiones', 'A diferencia de las apps de reparto, el pedido es tuyo y el dinero también.'],
      ['Pedido completo', 'Carrito de 2 pasos: productos, datos de entrega y forma de pago. Llega ordenado a tu WhatsApp.'],
      ['Cambias precios al momento', 'Sin volver a imprimir cartas. Agregas platillos o marcas agotados en un minuto.'],
      ['Con tu marca', 'Colores, logo y fotos de tu negocio. Funciona en mesa con QR y para pedidos a domicilio.'],
    ],
    secciones: [
      ['Qué incluye tu menú digital', [
        'Menú con categorías, fotos, descripciones y precios.',
        'Carrito de compras con opciones (tamaños, ingredientes, salsas, extras).',
        'Pedido por WhatsApp con dirección, forma de pago y cálculo de cambio en efectivo.',
        'Código QR listo para imprimir en mesas, mostrador o volantes.',
        'Liga para compartir en Instagram, Facebook y Google Maps.',
      ]],
      ['Para qué negocios funciona', [
        'Restaurantes, taquerías, pizzerías, cafeterías y pastelerías.',
        'Dark kitchens y negocios que solo venden a domicilio.',
        'Gimnasios, tiendas y catálogos de productos con pedido por WhatsApp.',
      ]],
    ],
    demos: [
      ['Candymar · mariscos', 'https://candymar.imagineandstamp.site', '/img-servicios/candymar.webp'],
      ['Brothers Pizza · pizzería', '/#/brothers-pizza', '/img-servicios/brothers-pizza.webp'],
      ['La Cueva del Lobo · antojitos', '/#/la-cueva-del-lobo', '/img-servicios/la-cueva-del-lobo.webp'],
      ['AAAH! Carbón · parrilla', '/#/aaah-carbon', '/img-servicios/aaah-carbon.webp'],
      ['Strong Gym · suplementos', '/#/strong-gym', '/img-servicios/strong-gym.webp'],
      ['Takero\'s CDMX · taquería', 'https://takeros-cdmx.imagineandstamp.site'],
    ],
    faqs: [
      ['¿Cuánto cuesta el menú digital?', 'Un solo pago de $1,650 MXN. No cobramos comisión por pedido.'],
      ['¿Mis clientes tienen que descargar una app?', 'No. Escanean el QR o abren la liga y el menú carga en su navegador.'],
      ['¿Puedo cambiar precios yo mismo?', 'Sí, te explicamos cómo hacerlo, o nos mandas el cambio por WhatsApp.'],
      ['¿Sirve si no tengo local y vendo a domicilio?', 'Sí. Muchos clientes lo usan solo para pedidos a domicilio y lo comparten en redes y Google Maps.'],
      ['¿En cuánto tiempo queda listo?', 'Normalmente en pocos días, en cuanto nos mandas tu carta, logo y fotos.'],
    ],
  },
  {
    slug: 'invitaciones-digitales',
    menu: 'Invitaciones digitales',
    title: 'Invitaciones Digitales y Video Invitaciones Personalizadas desde $99 | Imagine & Stamp',
    description: 'Invitaciones digitales para cumpleaños, XV años, bodas y bautizos: en imagen $99, interactivas con confirmación por WhatsApp y mapa $120, video animado $399 y video 3D con canción $699.',
    h1: 'Invitaciones digitales y video invitaciones personalizadas',
    lead: 'Invitaciones que se mandan por WhatsApp y se abren en el celular: con botón para confirmar asistencia, ubicación en Google Maps y, si quieres, un video donde tu hijo es el protagonista.',
    msg: 'Hola René, quiero una invitación digital para mi evento',
    cta: 'Pedir mi invitación',
    og: 'videoinvitaciones/assets/og_videoinvitaciones.jpg',
    serviceType: 'Invitaciones digitales y video invitaciones',
    price: '99',
    precioTexto: 'Desde $99 MXN',
    hero: {
      src: '/img-servicios/invitaciones.webp',
      alt: 'Video invitaciones digitales interactivas y animadas para fiestas y eventos',
      tipo: 'foto',
      width: 600,
      height: 800,
    },
    beneficios: [
      ['Confirman con un toque', 'Botón que abre WhatsApp con el mensaje de confirmación ya escrito.'],
      ['Llegan sin perderse', 'Botón con la ubicación exacta del salón en Google Maps.'],
      ['Sin imprimir', 'Se manda a todos tus contactos y grupos en segundos.'],
      ['Tu hijo de protagonista', 'En la versión 3D, lo convertimos en personaje animado que invita a su fiesta.'],
    ],
    planes: [
      {
        nombre: 'Imagen',
        precio: '$99 MXN',
        subtitulo: 'Entrega en 24 horas',
        items: [
          'Diseño temático personalizado',
          'Con todos los datos del evento',
          'Lista para mandar por WhatsApp',
        ],
        destacado: false,
      },
      {
        nombre: 'Interactiva en PDF',
        precio: '$120 MXN',
        subtitulo: 'Entrega en 24 horas',
        items: [
          'Diseño temático personalizado en Canva',
          'Botón a WhatsApp para confirmar asistencia',
          'Botón con ubicación en Google Maps',
          'Se comparte ilimitadamente por WhatsApp',
        ],
        destacado: false,
      },
      {
        nombre: 'Video Animado',
        precio: '$399 MXN',
        subtitulo: 'Vertical HD',
        items: [
          'Video corto vertical temático',
          'Música, efectos y animaciones llamativas',
          'Texto personalizado con datos del evento',
          'Listo para reenviar y estados',
        ],
        destacado: false,
      },
      {
        nombre: 'Historia Cinemática',
        precio: '$499 MXN',
        subtitulo: 'Escenas tipo película',
        items: [
          'Narrativa visual con Inteligencia Artificial',
          'Guión personalizado con fotos del festejado',
          'Efectos de cine y música épica',
          'Mucha emotividad para compartir',
        ],
        destacado: false,
      },
      {
        nombre: 'Invitación web',
        precio: '$599 MXN',
        subtitulo: 'Tu página con link propio',
        items: [
          'Cuenta regresiva, fotos y música',
          'Mapa, programa y código de vestimenta',
          'Mesa de regalos',
          'Confirmación de asistencia por WhatsApp',
        ],
        destacado: false,
      },
      {
        nombre: 'Protagonista 3D + Canción',
        precio: '$699 MXN',
        subtitulo: 'El más viral y emotivo',
        items: [
          'Tu hijo(a) como personaje animado en 3D',
          'Canción original personalizada con su nombre',
          'Recuerdo inolvidable para toda la familia',
          'Máxima calidad de animación',
        ],
        destacado: false,
      },
    ],
    secciones: [
      ['Para qué eventos', [
        'Cumpleaños infantiles y fiestas temáticas.',
        'XV años, bodas, bautizos, primera comunión y baby shower.',
        'Eventos de empresa, inauguraciones y graduaciones.',
      ]],
    ],
    demos: [
      ['XV de Valentina: invitación web', '/demo-xv/', '/img-servicios/demo-xv.webp'],
      ['Ver ejemplos de video invitaciones', '/#/videoinvitaciones', '/img-servicios/videoinvitaciones.webp'],
    ],
    faqs: [
      ['¿Cuánto cuesta una invitación digital?', 'En imagen cuesta $99 MXN y la interactiva en PDF, con mapa y confirmación por WhatsApp, $120 MXN. Los videos van de $399 a $699 MXN según el tipo, y la invitación web cuesta $599 MXN.'],
      ['¿Cómo la recibo?', 'Te la mandamos por WhatsApp como liga o video, lista para reenviar a tus invitados.'],
      ['¿Qué necesito mandar?', 'Nombre, edad o motivo, fecha, hora, dirección del evento y la temática. Para la versión 3D, una foto clara del festejado.'],
      ['¿Cuánto tardan?', 'La invitación interactiva suele quedar el mismo día o al siguiente; los videos tardan un poco más. Te confirmamos al pedirla.'],
    ],
  },
  {
    slug: 'tarjetas-digitales',
    menu: 'Tarjetas digitales',
    title: 'Tarjetas Digitales de Presentación para Negocios en CDMX y todo México | Imagine & Stamp',
    description: 'Tarjeta digital de presentación con tus servicios, botón de WhatsApp, llamada, ubicación en Google Maps y redes sociales. Planes QR $450, Pro NFC $650 y Agenda de Citas $1,450 MXN. CDMX y todo México.',
    h1: 'Tarjetas digitales de presentación para tu negocio en todo México',
    lead: 'Una sola liga con todo tu negocio: servicios y precios, agenda por WhatsApp, llamada directa, ubicación y redes. Se comparte por WhatsApp, Instagram o con un código QR, y nunca se acaba como las de papel.',
    msg: 'Hola René, me interesa una tarjeta digital para mi negocio',
    cta: 'Quiero mi tarjeta digital',
    og: 'og-menu-demo.jpg',
    serviceType: 'Tarjeta digital de presentación',
    price: '450',
    precioTexto: 'Desde $450 MXN, un solo pago',
    hero: {
      src: '/img-servicios/tarjeta-barberia.webp',
      alt: 'Tarjeta digital interactiva de Gentleman\'s Cut con servicios y reserva de citas por WhatsApp',
      tipo: 'celular',
      width: 390,
      height: 844,
    },
    beneficios: [
      ['Nunca se acaba', 'A diferencia de las tarjetas de papel que se pierden o se tiran, esta liga siempre funciona.'],
      ['Todo en un toque', 'Llamada, WhatsApp, Google Maps, Instagram y tus servicios con precio.'],
      ['Fácil de compartir', 'Por WhatsApp, en tu bio de Instagram o con un código QR que muestras desde el celular.'],
      ['Lista para agendar', 'Tus clientes eligen servicio y fecha y te escriben con los datos listos.'],
    ],
    planes: [
      {
        nombre: 'QR Básica',
        precio: '$450 MXN',
        subtitulo: 'Un solo pago · 100% digital',
        items: [
          'Liga personalizada con tu logo y colores',
          'Botones a WhatsApp, llamada, Maps y redes',
          'Lista de servicios y precios',
          'Código QR en alta resolución para compartir',
        ],
        destacado: false,
      },
      {
        nombre: 'Pro NFC Física',
        precio: '$650 MXN',
        subtitulo: 'Un solo pago (+ envío fuera de CDMX)',
        items: [
          'Todo lo de la Tarjeta QR Básica',
          'Tarjeta física con chip NFC lista para acercar',
          'Código QR impreso de respaldo',
          'Envío a cualquier estado de México',
        ],
        destacado: false,
      },
      {
        nombre: 'Con Agenda de Citas',
        precio: '$1,450 MXN',
        subtitulo: 'Un solo pago · Más vendida',
        items: [
          'Todo lo de la Tarjeta Digital',
          'Selector de servicio, día y horario',
          'Confirmación ordenada directo a tu WhatsApp',
          'Sin mensualidades ni comisiones por cita',
        ],
        destacado: true,
      },
    ],
    secciones: [
      ['Qué puede llevar tu tarjeta digital', [
        'Foto o logo, nombre, profesión o giro y descripción corta.',
        'Botones de acción rápida: llamar, WhatsApp, cómo llegar en Google Maps, guardar contacto.',
        'Lista de servicios con precio y botón para agendar o pedir información.',
        'Enlaces a tus redes sociales (Instagram, Facebook, TikTok).',
        'Código QR propio para que cualquiera lo escanee desde tu pantalla.',
      ]],
      ['Giros que más la usan', [
        'Barberías, estéticas y salones de uñas.',
        'Clínicas veterinarias y consultorios médicos.',
        'Abogados, contadores, agentes de seguros y asesores.',
        'Técnicos, instaladores y servicios para el hogar.',
      ]],
    ],
    demos: [
      ['Barbería Gentleman\'s Cut', '/#/tarjeta-barberia', '/img-servicios/tarjeta-barberia.webp'],
      ['Veterinaria Vita Vet', '/#/tarjeta-veterinaria', '/img-servicios/tarjeta-veterinaria.webp'],
    ],
    faqs: [
      ['¿Mis clientes necesitan una app?', 'No. Se abre en el navegador de cualquier celular, iPhone o Android.'],
      ['¿Puedo cambiar mi teléfono o dirección después?', 'Sí, la liga sigue siendo la misma y los datos se actualizan sin reimprimir nada.'],
      ['¿Cómo se la doy a alguien en persona?', 'Le muestras el código QR de tu tarjeta en tu celular para que lo escanee con su cámara, o se la mandas por WhatsApp.'],
      ['¿Cuánto tardan en entregarla?', 'Normalmente de 24 a 48 horas una vez que nos mandas tus datos y fotos.'],
    ],
  },
  {
    slug: 'punto-de-venta',
    menu: 'Punto de venta',
    title: 'Punto de Venta (POS) Web para Negocios y Restaurantes en México | Imagine & Stamp',
    description: 'Sistema de punto de venta (POS) web a la medida para restaurantes, taquerías y comercios en CDMX y todo México: comandas, tickets 80mm, control de inventario y pedidos a WhatsApp sin rentas mensuales. Cotización según tu negocio.',
    h1: 'Punto de venta web para tu negocio en México, sin rentas mensuales',
    lead: 'Cobra, registra pedidos, imprime tickets de 80mm y controla tus productos desde cualquier computadora, tablet o celular. Hecho a la medida de tu operación, con cotización según tu negocio y sin rentas por caja.',
    msg: 'Hola René, quiero cotizar un punto de venta (POS) para mi negocio',
    cta: 'Cotizar mi punto de venta',
    og: 'og-menu-demo.jpg',
    serviceType: 'Sistema de punto de venta (POS) web',
    hero: {
      src: '/img-servicios/takeros.webp',
      alt: 'Sistema de punto de venta y pedidos web para taquerías y restaurantes con impresión de ticket',
      tipo: 'celular',
      width: 390,
      height: 844,
    },
    beneficios: [
      ['Sin rentas mensuales', 'Olvídate de pagar licencias caras cada mes por cada caja o sucursal. Cotizamos según lo que necesita tu negocio.'],
      ['Funciona en cualquier equipo', 'Corre en tu navegador desde computadora, tablet o celular, sin instalaciones pesadas.'],
      ['Impresión de ticket 80mm', 'Compatible con impresoras térmicas de mostrador para comandas de cocina y tickets de cliente.'],
      ['Conectado a tu menú QR', 'Los pedidos que hacen tus clientes desde su mesa o por WhatsApp entran directo a tu historial de ventas.'],
    ],
    secciones: [
      ['Qué puede incluir tu punto de venta', [
        'Toma rápida de pedidos en mostrador, para llevar o a domicilio.',
        'Impresión de ticket térmico de 80mm y resumen de comanda.',
        'Panel de inventario para activar o marcar agotados en segundos.',
        'Historial de pedidos del día y corte básico de caja.',
        'Integración opcional con tu menú digital QR con pedidos por WhatsApp.',
      ]],
      ['Para qué negocios lo adaptamos', [
        'Taquerías, hamburgueserías, pizzerías, cafeterías y cocinas económicas.',
        'Tiendas, distribuidoras y negocios de mostrador que quieren agilizar cobros.',
        'Negocios con múltiples opciones por producto (tamaños, ingredientes, extras).',
      ]],
    ],
    demos: [
      ['Takero\'s CDMX · menú + panel e impresión 80mm', 'https://takeros-cdmx.imagineandstamp.site', '/img-servicios/takeros.webp'],
      ['Candymar · pedidos ordenados', 'https://candymar.imagineandstamp.site', '/img-servicios/candymar.webp'],
    ],
    faqs: [
      ['¿Cuánto cuesta el punto de venta?', 'Se cotiza según tu negocio y las funciones que necesites (solo pedidos e impresión, inventario, o sucursales). Escríbenos por WhatsApp y te damos una propuesta clara.'],
      ['¿Necesito comprar equipo especial?', 'No. Funciona en cualquier laptop, PC, tablet o celular con internet, y se conecta con impresoras térmicas estándar de 80mm.'],
      ['¿Cobran mensualidad por usar el sistema?', 'El desarrollo es por cotización según tu negocio, sin comisiones por venta ni rentas obligatorias por usuario.'],
      ['¿Atienden negocios fuera de CDMX?', 'Sí. Configuramos y entregamos el sistema a distancia en cualquier estado de la República Mexicana.'],
    ],
  },
  {
    slug: 'agenda-de-citas',
    menu: 'Agenda de citas',
    title: 'Agenda de Citas Online por WhatsApp para Negocios en México | Imagine & Stamp',
    description: 'Agenda de citas online conectada a WhatsApp para consultorios, barberías, estéticas, veterinarias y servicios en CDMX y todo México. Tus clientes eligen servicio, día y horario. $1,450 MXN, un solo pago.',
    h1: 'Agenda de citas por WhatsApp para tu negocio en todo México',
    lead: 'Deja de perder citas por contestar tarde o intercambiar 10 mensajes. Tus clientes ven tus servicios, eligen día y horario, y te mandan la solicitud ordenada directo a tu WhatsApp. Un solo pago de $1,450 MXN.',
    msg: 'Hola René, quiero una agenda de citas por WhatsApp para mi negocio',
    cta: 'Quiero mi agenda de citas',
    og: 'og-dental.jpg',
    serviceType: 'Sistema de agenda de citas por WhatsApp',
    price: '1450',
    precioTexto: 'Un solo pago de $1,450 MXN',
    hero: {
      src: '/img-servicios/consultorio-dental.webp',
      alt: 'Agenda de citas online conectada a WhatsApp en celular',
      tipo: 'celular',
      width: 390,
      height: 844,
    },
    beneficios: [
      ['Citas en 30 segundos', 'El cliente elige servicio, día y hora sin descargar apps ni crear cuentas.'],
      ['Directo a tu WhatsApp', 'Recibes el resumen ordenado para confirmar con un toque y sin intermediarios.'],
      ['Cero mensualidades', 'Pagas $1,450 MXN una sola vez, sin comisiones por cada cita agendada.'],
      ['Funciona en todo México', 'Conecta tu liga en Instagram, Facebook, Google Maps y tarjetas QR.'],
    ],
    secciones: [
      ['Qué incluye tu agenda de citas', [
        'Catálogo de servicios o tratamientos con duración y precio visible.',
        'Selector visual de días y horarios de atención.',
        'Botón de Google Maps, llamada directa y redes sociales.',
        'Aviso de privacidad y código QR para tu recepción o mostrador.',
      ]],
      ['Negocios que más la aprovechan', [
        'Consultorios dentales, médicos, psicólogos, nutriólogos y fisioterapeutas.',
        'Barberías, estéticas, salones de uñas, pestañas y spas.',
        'Clínicas veterinarias, entrenadores, talleres y servicios a domicilio.',
      ]],
    ],
    demos: [
      ['Barbería Gentleman\'s Cut', '/demo-barberia/', '/img-servicios/tarjeta-barberia.webp'],
      ['Salón de uñas y belleza', '/app-citas-salon-de-unas/', '/img-servicios/salon-unas.webp'],
      ['Sonrisa Clara · consultorio dental', '/agenda-citas-consultorio-dental/', '/img-servicios/consultorio-dental.webp'],
      ['Veterinaria Vita Vet', '/#/tarjeta-veterinaria', '/img-servicios/tarjeta-veterinaria.webp'],
    ],
    faqs: [
      ['¿Cuánto cuesta la agenda de citas?', 'Un solo pago de $1,450 MXN conectada a tu WhatsApp. Si requieres bloqueo automático de horarios con base de datos, se cotiza aparte según tu negocio.'],
      ['¿Se confirma en automático o yo autorizo?', 'En la versión a WhatsApp tú recibes la solicitud ordenada y confirmas la disponibilidad al instante, evitando empalmes.'],
      ['¿Sirve si tengo varios especialistas o servicios?', 'Sí, podemos mostrar tus diferentes áreas, especialistas y horarios en la misma liga.'],
      ['¿En cuánto tiempo la entregan?', 'De 2 a 4 días hábiles después de recibir tus servicios, precios y horarios.'],
    ],
  },
  {
    slug: 'videos-para-negocios',
    menu: 'Videos para negocios',
    title: 'Videos y Reels con IA para Negocios y Empresas en México | Imagine & Stamp',
    description: 'Producción de videos cortos, reels y anuncios con Inteligencia Artificial para negocios en CDMX y todo México: avatares, muestra de producto y llamado directo a WhatsApp. Cotización según tu negocio.',
    h1: 'Videos y reels para negocios en todo México que atraen clientes a WhatsApp',
    lead: 'Convierte tu producto, local o servicio en videos verticales listos para Reels, TikTok, Shorts y anuncios. Mostramos cómo funciona lo que vendes con guion claro y llamado directo a tu WhatsApp, cotizado según tu negocio.',
    msg: 'Hola René, quiero cotizar videos para mi negocio',
    cta: 'Cotizar mis videos',
    og: 'og-video-demo.jpg',
    serviceType: 'Producción de videos comerciales y reels con IA',
    hero: {
      src: '/img-servicios/videoinvitaciones.webp',
      alt: 'Producción de videos verticales y reels comerciales con IA para negocios',
      tipo: 'celular',
      width: 390,
      height: 844,
    },
    beneficios: [
      ['Pensados para vender', 'Cada video lleva gancho inicial en los primeros 3 segundos, demostración clara y llamado a WhatsApp.'],
      ['Listos para todas tus redes', 'Entregados en formato vertical HD 9:16 para Instagram Reels, Facebook, TikTok y YouTube Shorts.'],
      ['Sin grabaciones complicadas', 'Usamos tus fotos, capturas de tu sistema/menú o avatares con IA para producir rápido y a distancia.'],
      ['Cotización a tu medida', 'Desde un video promocional suelto hasta paquetes mensuales según el ritmo de tu negocio.'],
    ],
    secciones: [
      ['Qué tipos de videos producimos', [
        'Reels demostrativos de producto, menú digital, página web o servicio local.',
        'Videos comerciales con presentador o mascota de marca generada con IA.',
        'Anuncios cortos enfocados en mensajes directos a WhatsApp.',
        'Piezas de temporada y promociones listas para publicar.',
      ]],
      ['Cómo trabajamos a distancia en todo México', [
        '1. Nos cuentas qué vendes y qué quieres lograr por WhatsApp.',
        '2. Te cotizamos según la duración, estilo y cantidad de videos.',
        '3. Armamos guion, voz en español mexicano, subtítulos y edición final.',
        '4. Recibes tu video listo para subir a tus redes o pautar.',
      ]],
    ],
    demos: [
      ['Ejemplos de videos 3D y comerciales', '/#/demo-video', '/img-servicios/videoinvitaciones.webp'],
      ['Video invitaciones y animación', '/#/videoinvitaciones', '/img-servicios/invitaciones.webp'],
    ],
    faqs: [
      ['¿Cuánto cuesta un video para mi negocio?', 'Se cotiza según tu negocio, la duración y si es un video individual o paquete mensual. Escríbenos por WhatsApp y te cotizamos rápido.'],
      ['¿Necesito enviar video grabado por mí?', 'No es obligatorio. Podemos trabajar con fotos de tu negocio, capturas de pantalla o escenas generadas con IA.'],
      ['¿Incluyen voz y subtítulos?', 'Sí, entregamos el video con locución natural en español mexicano, música, efectos y subtítulos legibles en celular.'],
      ['¿Los videos sirven para campañas de Meta o TikTok?', 'Sí, cuidamos tiempos, formato vertical y llamado a la acción para que funcionen tanto en orgánico como en anuncios.'],
    ],
  },
];

// Páginas de especialidad: búsquedas más específicas (giro o evento) que cuelgan de un servicio.
// Cada una con contenido propio de su giro; nunca copiar la del padre cambiando una palabra.
// No salen en el menú "Servicios": se enlazan desde su página padre y van en el sitemap.
const ESPECIALIDADES = [
  {
    slug: 'menu-digital-taquerias',
    padre: 'menu-digital',
    menu: 'Menú digital para taquerías',
    title: 'Menú Digital para Taquerías con Pedidos por WhatsApp | Imagine & Stamp',
    description: 'Menú digital QR para taquerías: órdenes por pieza o por kilo, salsas, "con todo" o "sin cebolla", paquetes familiares y pedido directo a tu WhatsApp, sin comisiones. Un solo pago de $1,650 MXN.',
    h1: 'Menú digital para taquerías, con pedidos directo a tu WhatsApp',
    lead: 'Tus clientes eligen sus tacos por pieza, orden o kilo, marcan si los quieren con todo o sin cebolla, escogen salsas y el pedido te llega completo a tu WhatsApp. Sin apps de reparto y sin comisiones.',
    msg: 'Hola René, tengo una taquería y quiero un menú digital con pedidos a WhatsApp',
    cta: 'Quiero el menú de mi taquería',
    og: 'og-menu-demo.jpg',
    serviceType: 'Menú digital QR para taquerías',
    price: '1650',
    precioTexto: 'Un solo pago de $1,650 MXN',
    hero: { src: '/img-servicios/takeros.webp', alt: "Menú digital de la taquería Takero's CDMX abierto en un celular con paquetes taqueros", tipo: 'celular', width: 390, height: 844 },
    beneficios: [
      ['Pedidos como los piden en la taquería', 'Pastor, suadero, tripa o bistec; por pieza, por orden o por kilo, con todo o sin cebolla y cilantro.'],
      ['Paquetes que se venden solos', 'Arma paquetes para 2, 4 o más personas con tortillas, salsas y verdura incluidas, y muéstralos hasta arriba.'],
      ['La comanda llega clara', 'El pedido llega a tu WhatsApp ordenado por platillo, con notas, dirección y forma de pago. Menos errores en la plancha.'],
      ['Marca lo que se acabó', 'Si se terminó el suadero, lo marcas como agotado en un minuto y nadie lo pide.'],
    ],
    secciones: [
      ['Pensado para cómo vende una taquería', [
        'Opciones por taco: tipo de tortilla, con queso, con todo o sin verdura.',
        'Salsas a elegir y cobro de extras (queso, piña, costra) sumados automáticamente.',
        'Costo de empaque o envío calculado en el total.',
        'Pago en efectivo con cálculo de cambio o por transferencia.',
        'Código QR para mesas y mostrador, y liga para tus redes y Google Maps.',
      ]],
      ['Funciona igual para', [
        'Taquerías de local, puestos y negocios que solo venden a domicilio.',
        'Antojitos: gringas, quesadillas, gorditas, volcanes y alambres.',
        'Taquerías con varias sucursales, cada una con su WhatsApp.',
      ]],
    ],
    demos: [
      ["Takero's CDMX · taquería", 'https://takeros-cdmx.imagineandstamp.site', '/img-servicios/takeros.webp'],
      ['La Cueva del Lobo · antojitos', '/#/la-cueva-del-lobo', '/img-servicios/la-cueva-del-lobo.webp'],
      ['AAAH! Carbón · parrilla', '/#/aaah-carbon', '/img-servicios/aaah-carbon.webp'],
    ],
    faqs: [
      ['¿Cuánto cuesta el menú digital para mi taquería?', 'Un solo pago de $1,650 MXN. No cobramos comisión por pedido ni mensualidad obligatoria.'],
      ['¿Puedo vender por kilo y por pieza?', 'Sí. Cada producto puede tener presentaciones (pieza, orden, medio kilo, kilo) con su propio precio.'],
      ['¿Sirve si tengo puesto y no local?', 'Sí. Tus clientes te hacen el pedido por WhatsApp para pasar por él o para envío, y en el puesto pegas el QR.'],
      ['¿Qué necesito mandar para empezar?', 'Una foto de tu menú o lista de precios, tu logo si tienes, fotos de tus tacos y el WhatsApp donde quieres recibir pedidos.'],
    ],
  },
  {
    slug: 'menu-digital-pizzerias',
    padre: 'menu-digital',
    menu: 'Menú digital para pizzerías',
    title: 'Menú Digital para Pizzerías: Tamaños, Ingredientes y Pedidos por WhatsApp | Imagine & Stamp',
    description: 'Menú digital QR para pizzerías: tamaños, mitad y mitad, ingredientes extra y orillas, con el total calculado y el pedido directo a tu WhatsApp. Sin comisiones, un solo pago de $1,650 MXN.',
    h1: 'Menú digital para pizzerías: tamaños, ingredientes y pedido a WhatsApp',
    lead: 'Tu cliente elige tamaño, ingredientes extra, orilla rellena o mitad y mitad, ve el total al momento y te manda el pedido completo por WhatsApp. Tú solo hornea.',
    msg: 'Hola René, tengo una pizzería y quiero un menú digital con pedidos a WhatsApp',
    cta: 'Quiero el menú de mi pizzería',
    og: 'og-menu-demo.jpg',
    serviceType: 'Menú digital QR para pizzerías',
    price: '1650',
    precioTexto: 'Un solo pago de $1,650 MXN',
    hero: { src: '/img-servicios/brothers-pizza.webp', alt: 'Menú digital de Brothers Pizza abierto en un celular con opciones de pizza', tipo: 'celular', width: 390, height: 844 },
    beneficios: [
      ['Tamaños y precios sin confusión', 'Chica, mediana, grande o familiar, cada una con su precio. El total se calcula solo.'],
      ['Ingredientes extra cobrados bien', 'Cada extra suma al precio y aparece en el pedido, para que no se te escape ninguno.'],
      ['Promociones visibles', 'Pon tus paquetes con refresco o tus 2x1 hasta arriba del menú.'],
      ['Pedido directo, sin comisiones', 'El pedido y el dinero son tuyos: no pagas porcentaje a apps de reparto.'],
    ],
    secciones: [
      ['Lo que una pizzería necesita en su menú', [
        'Tamaños con precio distinto por pizza.',
        'Ingredientes extra, orilla rellena y mitad y mitad.',
        'Complementos: alitas, papas, bebidas y postres en el mismo pedido.',
        'Dirección de entrega, forma de pago y cálculo de cambio.',
        'Código QR para mesas y para los volantes que repartes.',
      ]],
    ],
    demos: [
      ['Brothers Pizza · pizzería', '/#/brothers-pizza', '/img-servicios/brothers-pizza.webp'],
      ['Candymar · mariscos', 'https://candymar.imagineandstamp.site', '/img-servicios/candymar.webp'],
    ],
    faqs: [
      ['¿Se puede pedir mitad y mitad?', 'Sí. Configuramos la opción para que el cliente elija dos especialidades y el precio se ajuste.'],
      ['¿Cuánto cuesta?', 'Un solo pago de $1,650 MXN, sin comisión por pedido.'],
      ['¿Puedo cambiar precios cuando sube el queso?', 'Sí, en un minuto, sin volver a imprimir menús ni volantes.'],
    ],
  },
  {
    slug: 'pagina-web-para-gimnasio',
    padre: 'paginas-web',
    menu: 'Página web para gimnasio',
    title: 'Página Web y App para Gimnasio: Membresías, Suplementos y Rutinas | Imagine & Stamp',
    description: 'Página web para gimnasio con membresías y promociones, catálogo de suplementos con pedido por WhatsApp y planificador de rutinas para tus coaches. Hecha para celular, en CDMX y todo México.',
    h1: 'Página web para gimnasio: membresías, suplementos y rutinas en el celular',
    lead: 'Que tus socios y prospectos vean tus planes, horarios y promociones, aparten su membresía y pidan suplementos por WhatsApp. Y si quieres, un planificador de rutinas para tus coaches.',
    msg: 'Hola René, tengo un gimnasio y quiero una página web',
    cta: 'Cotizar la página de mi gym',
    og: 'og-menu-demo.jpg',
    serviceType: 'Diseño de página web para gimnasios',
    hero: { src: '/img-servicios/strong-gym.webp', alt: 'Página de Strong Gym Iron City abierta en un celular con promociones de membresía', tipo: 'celular', width: 390, height: 844 },
    beneficios: [
      ['Membresías claras', 'Visita, mensualidad, trimestre o anualidad, con botón para apartar por WhatsApp.'],
      ['Vende suplementos', 'Catálogo con fotos, precios y carrito; el pedido llega a tu WhatsApp.'],
      ['Promociones del mes', 'Cambias la promoción en un minuto y la compartes en estados y grupos.'],
      ['Rutinas para tus coaches', 'Opcional: planificador que arma rutinas según objetivo, nivel y días de entrenamiento.'],
    ],
    secciones: [
      ['Qué puede llevar la página de tu gimnasio', [
        'Planes y precios de membresía con promociones.',
        'Horarios, clases y disciplinas (pesas, spinning, crossfit, funcional).',
        'Catálogo de suplementos y ropa con pedido por WhatsApp.',
        'Galería de instalaciones y ubicación en Google Maps.',
        'Dominio propio y lista para aparecer en Google.',
      ]],
    ],
    demos: [
      ['Strong Gym · catálogo y membresías', '/#/strong-gym', '/img-servicios/strong-gym.webp'],
    ],
    faqs: [
      ['¿Cuánto cuesta la página de un gimnasio?', 'Depende de las secciones (membresías, catálogo, rutinas). Escríbenos por WhatsApp y te cotizamos con un solo pago.'],
      ['¿Mis socios necesitan descargar algo?', 'No. Abren la liga o el QR y la pueden agregar a la pantalla de inicio de su celular como una app.'],
      ['¿Puedo vender suplementos en la misma página?', 'Sí, con catálogo, carrito y pedido directo a tu WhatsApp.'],
    ],
  },
  {
    slug: 'tarjeta-digital-barberia',
    padre: 'tarjetas-digitales',
    menu: 'Tarjeta digital para barberías',
    title: 'Tarjeta Digital para Barberías y Estéticas con Citas por WhatsApp | Imagine & Stamp',
    description: 'Tarjeta digital para barberías, estéticas y salones de uñas en CDMX y todo México: servicios con precio, citas por WhatsApp, galería de cortes, ubicación en Google Maps y código QR sin mensualidades.',
    h1: 'Tarjeta digital para barberías y estéticas, con citas por WhatsApp',
    lead: 'Tu cliente ve tus cortes y precios, elige el servicio que quiere y te escribe por WhatsApp con el mensaje listo para apartar su cita. Una sola liga para tu Instagram, tus estados y un código QR en el espejo.',
    msg: 'Hola René, tengo una barbería y quiero una tarjeta digital',
    cta: 'Quiero la tarjeta de mi barbería',
    og: 'og-barberia.jpg',
    serviceType: 'Tarjeta digital para barberías',
    hero: { src: '/img-servicios/tarjeta-barberia.webp', alt: "Tarjeta digital de la barbería Gentleman's Cut abierta en un celular con lista de servicios", tipo: 'celular', width: 390, height: 844 },
    beneficios: [
      ['Precios y servicios a la vista', 'Corte clásico, fade, barba, perfilado, tinte o paquetes: el cliente sabe cuánto cuesta y cuánto dura antes de llegar a tu silla.'],
      ['Citas directas sin llamadas', 'El cliente toca el servicio o paquete y se abre tu WhatsApp con el mensaje prellenado para confirmar horario en segundos.'],
      ['Galería con tus mejores cortes', 'Presume fades, diseños y antes/después reales en buena resolución, que es lo que más convence a quien busca barbero nuevo.'],
      ['Siempre actualizada sin reimprimir', 'Si subes precios, agregas un barbero o cambias de horario, lo actualizamos sin tirar un solo cartón a la basura.'],
    ],
    secciones: [
      ['Qué lleva la tarjeta de tu barbería o estética', [
        'Logo, nombre comercial, foto del local y descripción breve de tu estilo.',
        'Lista de servicios con precio y duración aproximada (corte, barba, ceja, mascarilla, combos).',
        'Botones directos de WhatsApp para agendar, llamada telefónica, cómo llegar en Google Maps y redes sociales.',
        'Galería de trabajos reales y horario actualizado (incluyendo días de descanso).',
        'Código QR listo para imprimir en el espejo de cada estación, mostrador o stickers de mostrador.',
      ]],
      ['Por qué funciona mejor que una tarjeta de papel o un Linktree genérico', [
        'Las tarjetas de cartón terminan en la basura o se pierden; la tarjeta digital se guarda en el celular con un clic.',
        'A diferencia de un Linktree genérico, aquí el cliente ve tus precios reales y agenda el servicio exacto directo en tu WhatsApp.',
        'Sin comisiones por cita ni mensualidades forzadas de apps de reservaciones.',
        'Sirve como enlace principal en tu biografía de Instagram, TikTok, Facebook y en tu perfil de Google Maps.',
      ]],
      ['Cómo la usan las barberías para llenar horarios flojos', [
        'Pega el QR en el espejo frente al cliente mientras lo atiendes para que la próxima vez aparte en 10 segundos.',
        'Comparte el link en tus estados de WhatsApp los martes y miércoles con promos de combo corte + barba.',
        'Mándala cuando te pregunten "¿cuánto cuesta el corte y dónde están?" por Instagram o Facebook, en lugar de explicar todo cada vez.',
      ]],
      ['También ideal para', [
        'Estéticas unisex, salones de uñas, pestañas, cejas y micropigmentación.',
        'Spas, masajistas, estudios de tatuajes y perforaciones.',
        'Barberos independientes que atienden a domicilio en CDMX, Edomex y todo México.',
      ]],
    ],
    demos: [
      ["Barbería Gentleman's Cut", '/#/tarjeta-barberia', '/img-servicios/tarjeta-barberia.webp'],
      ['Salón de uñas y pestañas', '/#/salon-de-unas', '/img-servicios/tarjeta-veterinaria.webp'],
      ['Veterinaria Vita Vet', '/#/tarjeta-veterinaria', '/img-servicios/tarjeta-veterinaria.webp'],
    ],
    faqs: [
      ['¿Cómo apartan cita mis clientes?', 'Entran a tu liga o escanean el QR, eligen el servicio (ej. Corte + Barba) y se abre tu WhatsApp con el mensaje listo; tú solo confirmas el horario disponible.'],
      ['¿Cuánto cuesta y se paga mensualidad?', 'Es un solo pago (cotizamos según las secciones y si quieres galería o varios barberos), sin mensualidades ni comisiones por cada cita que recibas.'],
      ['¿La puedo poner en mi Instagram y Google Maps?', 'Sí. Es una URL limpia con tu marca que funciona en la bio de Instagram, TikTok, Facebook, estados de WhatsApp y como sitio web en Google Business Profile.'],
      ['¿Mis clientes tienen que descargar alguna aplicación?', 'No. Abre directo en el navegador de cualquier iPhone o Android en menos de 2 segundos.'],
      ['¿Puedo incluir varios barberos o sucursales?', 'Sí, podemos mostrar el equipo de barberos, sus horarios o botones separados por sucursal.'],
      ['¿En cuánto tiempo queda lista?', 'Normalmente en 24 a 48 horas hábiles después de recibir tu logo, lista de precios, horario y fotos de tus cortes.'],
    ],
  },
  {
    slug: 'invitaciones-digitales-xv-anos',
    padre: 'invitaciones-digitales',
    menu: 'Invitaciones digitales para XV años',
    title: 'Invitaciones Digitales para XV Años por WhatsApp desde $99 | Imagine & Stamp',
    description: 'Invitación digital para XV años: fecha, misa y recepción, padrinos, código de vestimenta, ubicación en Google Maps y confirmación de asistencia por WhatsApp. En imagen $99, interactiva $120 e invitación web $599 MXN.',
    h1: 'Invitaciones digitales para XV años, con confirmación por WhatsApp',
    lead: 'Todo lo de la fiesta en una invitación que se abre en el celular: misa y recepción con su ubicación, padrinos, código de vestimenta y un botón para confirmar asistencia por WhatsApp.',
    msg: 'Hola René, quiero una invitación digital para XV años',
    cta: 'Pedir mi invitación de XV',
    og: 'og-menu-demo.jpg',
    serviceType: 'Invitaciones digitales para XV años',
    price: '99',
    precioTexto: 'Desde $99 MXN',
    beneficios: [
      ['Misa y recepción, cada una con su mapa', 'Dos botones de Google Maps para que nadie se pierda entre la iglesia y el salón.'],
      ['Confirmación ordenada', 'Tus invitados confirman por WhatsApp y llevas la cuenta de cuántos van.'],
      ['Con el estilo de la quinceañera', 'Colores, tipografía y fotos según la temática de la fiesta.'],
      ['Se manda a todos en segundos', 'Sin imprimir ni repartir: la mandas a tus contactos y grupos.'],
    ],
    secciones: [
      ['Qué puede llevar la invitación de XV años', [
        'Nombre de la quinceañera, fecha y cuenta regresiva.',
        'Horario y ubicación de misa y recepción.',
        'Padres y padrinos.',
        'Código de vestimenta y mesa de regalos.',
        'Fotos o sesión de la quinceañera.',
        'Botón para confirmar asistencia por WhatsApp.',
      ]],
      ['Precios', [
        'Invitación en imagen: $99 MXN.',
        'Interactiva en PDF, con mapa y confirmación: $120 MXN.',
        'Video animado: $399 MXN.',
        'Historia cinemática: $499 MXN.',
        'Invitación web con cuenta regresiva, fotos y música: $599 MXN.',
      ]],
    ],
    demos: [
      ['XV de Valentina: invitación web', '/demo-xv/', '/img-servicios/demo-xv.webp'],
      ['Ver ejemplos de invitaciones', '/#/videoinvitaciones', '/img-servicios/videoinvitaciones.webp'],
    ],
    faqs: [
      ['¿Cuánto cuesta la invitación de XV años?', 'En imagen cuesta $99 MXN y la interactiva en PDF, $120 MXN. En video va de $399 a $499 MXN, y la invitación web cuesta $599 MXN.'],
      ['¿Qué necesito mandar?', 'Nombre, fecha, horarios y direcciones de misa y recepción, nombres de padres y padrinos, código de vestimenta y fotos si quieres.'],
      ['¿Cuánto tardan?', 'La interactiva suele quedar en uno o dos días; los videos tardan un poco más. Te confirmamos al pedirla.'],
    ],
  },
  {
    slug: 'video-invitaciones-infantiles',
    padre: 'invitaciones-digitales',
    menu: 'Video invitaciones infantiles',
    title: 'Video Invitaciones Infantiles Personalizadas: tu Hijo como Personaje 3D | Imagine & Stamp',
    description: 'Video invitación infantil personalizada: convertimos a tu hijo en personaje animado 3D que invita a su fiesta, con canción original opcional. Video animado $399, historia cinemática $499 y protagonista 3D $699 MXN.',
    h1: 'Video invitaciones infantiles: tu hijo es el protagonista de su fiesta',
    lead: 'Mándanos una foto y lo convertimos en un personaje animado que invita a sus amigos a la fiesta. Un video para compartir por WhatsApp que los papás guardan de recuerdo.',
    msg: 'Hola René, quiero una video invitación para el cumpleaños de mi hijo',
    cta: 'Pedir su video invitación',
    og: 'videoinvitaciones/assets/og_videoinvitaciones.jpg',
    serviceType: 'Video invitaciones infantiles personalizadas',
    price: '399',
    precioTexto: 'Desde $399 MXN',
    hero: { src: '/img-servicios/videoinvitaciones.webp', alt: 'Ejemplo de video invitación infantil con personaje animado en un celular', tipo: 'celular', width: 390, height: 844 },
    beneficios: [
      ['Tu hijo, en versión animada', 'A partir de una foto clara creamos su personaje con la temática de la fiesta.'],
      ['Con su nombre y su edad', 'El personaje dice su nombre, la fecha y el lugar de la fiesta.'],
      ['Canción original opcional', 'En la versión protagonista 3D incluimos una canción personalizada.'],
      ['Lista para WhatsApp', 'Formato vertical para estados y grupos, con los datos de la fiesta al final.'],
    ],
    secciones: [
      ['Versiones y precios', [
        'Video animado: $399 MXN. Video corto con la temática de la fiesta.',
        'Historia cinemática: $499 MXN. Escenas tipo película.',
        'Protagonista 3D con canción original: $699 MXN. Tu hijo como personaje animado, con canción personalizada.',
        '¿Solo necesitas algo sencillo? La invitación en imagen cuesta $99 MXN y la interactiva en PDF, $120 MXN.',
      ]],
      ['Qué necesitamos', [
        'Una foto clara de frente del festejado.',
        'Nombre, edad, fecha, hora y dirección de la fiesta.',
        'La temática o los colores que quieres.',
      ]],
    ],
    demos: [
      ['XV de Valentina: invitación web', '/demo-xv/', '/img-servicios/demo-xv.webp'],
      ['Ver ejemplos de video invitaciones', '/#/videoinvitaciones', '/img-servicios/videoinvitaciones.webp'],
    ],
    faqs: [
      ['¿Cuánto cuesta una video invitación infantil?', 'Desde $399 MXN el video animado; $499 la historia cinemática y $699 el protagonista 3D con canción.'],
      ['¿Cuánto tardan en entregarla?', 'Depende de la versión; te confirmamos la fecha de entrega al hacer tu pedido. Pídela con tiempo antes de la fiesta.'],
      ['¿Cómo la recibo?', 'Te la mandamos por WhatsApp en video vertical, lista para reenviar.'],
    ],
  },
  {
    slug: 'app-citas-salon-de-unas',
    padre: 'aplicaciones-para-negocios',
    menu: 'App de citas para salón de uñas',
    title: 'App de Citas para Salón de Uñas y Belleza con Anticipo por WhatsApp | Imagine & Stamp',
    description: 'App para salones de uñas, pestañas y belleza: catálogo de diseños con foto y precio, elegir día y horario, aviso de anticipo y cita por WhatsApp. Sin descargas y sin comisiones. Desde $1,650 MXN.',
    h1: 'App de citas para salón de uñas: diseños, horarios y anticipo por WhatsApp',
    lead: 'Tus clientas ven tus diseños y precios, eligen servicio, día y horario, y te mandan su solicitud por WhatsApp con el aviso de anticipo. Tú solo confirmas. Se agrega a la pantalla de inicio como una app.',
    msg: 'Hola René, tengo un salón de uñas y quiero una app de citas',
    cta: 'Quiero la app de mi salón',
    og: 'og-menu-demo.jpg',
    serviceType: 'App de citas para salones de uñas y belleza',
    price: '1650',
    precioTexto: 'Desde $1,650 MXN, un solo pago',
    hero: { src: '/img-servicios/salon-unas.webp', alt: 'Demo de app de citas para salón de uñas abierta en un celular', tipo: 'celular', width: 390, height: 844 },
    beneficios: [
      ['Tus diseños venden solos', 'Galería con fotos de tu trabajo por categoría: gel, acrílico, nail art, pedicure y pestañas.'],
      ['Precio y duración a la vista', 'La clienta sabe cuánto cuesta y cuánto tarda antes de apartar.'],
      ['Menos citas fantasma', 'El aviso de anticipo con tus datos de transferencia y tu política de cancelación aparece antes de confirmar.'],
      ['Sin estar contestando a todas horas', 'La solicitud llega completa a tu WhatsApp: servicio, día, hora y nombre.'],
    ],
    secciones: [
      ['Qué incluye', [
        'Catálogo de servicios con foto, precio y duración.',
        'Selección de día y horario según tus horas de trabajo.',
        'Aviso de anticipo con CLABE copiable y política de cancelación.',
        'Botones de WhatsApp, Instagram y ubicación.',
        'Código QR para tu mostrador y liga para tu bio.',
      ]],
      ['Bueno saber', [
        'En la versión básica el horario se confirma por WhatsApp: tú decides qué citas aceptar.',
        'Si atienden varias personas y quieres que los horarios ocupados se bloqueen solos, se puede hacer una agenda en línea a la medida.',
      ]],
    ],
    demos: [
      ['Uñas Rosé Studio · demo', '/#/salon-unas', '/img-servicios/salon-unas.webp'],
      ["Barbería Gentleman's Cut", '/#/tarjeta-barberia', '/img-servicios/tarjeta-barberia.webp'],
    ],
    faqs: [
      ['¿Cuánto cuesta la app para mi salón?', 'Desde $1,650 MXN en un solo pago. Si necesitas agenda en línea con horarios bloqueados, se cotiza aparte.'],
      ['¿Mis clientas tienen que descargar algo?', 'No. Abren la liga o el QR y la pueden agregar a la pantalla de inicio de su celular.'],
      ['¿Puedo cobrar anticipo?', 'Sí. La app muestra tus datos de transferencia y tu política antes de que la clienta mande su solicitud.'],
    ],
  },
  {
    slug: 'app-para-lavanderia',
    padre: 'aplicaciones-para-negocios',
    menu: 'App para lavandería y planchaduría',
    title: 'App para Lavandería y Planchaduría: Pedidos, Recolección y Folio de Seguimiento | Imagine & Stamp',
    description: 'App para lavanderías y planchadurías: precios por kilo y por pieza, pedido con recolección a domicilio, folio de seguimiento y aviso de "ropa lista" por WhatsApp. Sin comisiones.',
    h1: 'App para lavandería: pedidos, recolección a domicilio y "tu ropa está lista"',
    lead: 'Tus clientes ven precios por kilo y por pieza, piden recolección a domicilio y reciben un folio para consultar en qué va su ropa. Menos llamadas preguntando "¿ya está?".',
    msg: 'Hola René, tengo una lavandería y quiero una app de pedidos',
    cta: 'Quiero la app de mi lavandería',
    og: 'og-menu-demo.jpg',
    serviceType: 'App de pedidos y seguimiento para lavanderías',
    hero: { src: '/img-servicios/lavanderia.webp', alt: 'Demo de app para lavandería con consulta de orden por folio en un celular', tipo: 'celular', width: 390, height: 844 },
    beneficios: [
      ['Precios claros', 'Lavado por kilo, planchado por pieza, edredones y tintorería, con el total calculado.'],
      ['Recolección a domicilio', 'El cliente elige si lo llevas por él o si pasa a dejarlo, con día y horario.'],
      ['Folio de seguimiento', 'Recibida, lavando, planchando, lista y entregada: el cliente consulta su folio sin llamarte.'],
      ['Pedido a tu WhatsApp', 'Llega ordenado, con dirección, forma de pago y folio.'],
    ],
    secciones: [
      ['Qué incluye', [
        'Catálogo de servicios con precios por kilo y por pieza.',
        'Carrito con extras (suavizante especial, servicio exprés).',
        'Pedido en 2 pasos con recolección o entrega en mostrador.',
        'Folio de orden y consulta de estado.',
        'Código QR para tu mostrador y tus volantes.',
      ]],
      ['Bueno saber', [
        'Para que el estado de cada orden se actualice desde tu mostrador, se conecta a una base de datos con un panel sencillo para ti; se cotiza según tu volumen.',
      ]],
    ],
    demos: [
      ['Lavandería Burbuja · demo', '/#/lavanderia', '/img-servicios/lavanderia.webp'],
    ],
    faqs: [
      ['¿Cuánto cuesta la app para mi lavandería?', 'Depende de si quieres solo pedidos o también el seguimiento con panel. Escríbenos y te cotizamos con un solo pago.'],
      ['¿Cómo saben mis clientes que su ropa está lista?', 'Consultan su folio en la app, y tú puedes avisarles por WhatsApp cuando cambias el estado.'],
      ['¿Sirve si no hago recolección a domicilio?', 'Sí. La opción de recolección se puede quitar y dejar solo pedidos para pasar a dejar.'],
    ],
  },
  {
    slug: 'agenda-citas-consultorio-dental',
    padre: 'aplicaciones-para-negocios',
    menu: 'Agenda de citas para consultorio dental',
    title: 'Agenda de Citas para Consultorio Dental y Médico por WhatsApp | Imagine & Stamp',
    description: 'Agenda de citas para consultorios dentales y médicos en CDMX y todo México: servicios con precio desde, selección de día y horario, motivo general y confirmación por WhatsApp cuidando la privacidad.',
    h1: 'Agenda de citas para consultorio dental, cuidando la privacidad de tus pacientes',
    lead: 'Tus pacientes ven tus tratamientos, eligen día y horario preferido y te mandan la solicitud ordenada por WhatsApp. Sin pedir datos sensibles de salud por internet: solo nombre, teléfono, motivo general y la cita.',
    msg: 'Hola René, tengo un consultorio y quiero una agenda de citas',
    cta: 'Quiero la agenda de mi consultorio',
    og: 'og-dental.jpg',
    serviceType: 'Agenda de citas para consultorios dentales y médicos',
    hero: { src: '/img-servicios/consultorio-dental.webp', alt: 'Demo de agenda de citas para consultorio dental en un celular', tipo: 'celular', width: 390, height: 844 },
    beneficios: [
      ['Citas ordenadas sin perder tiempo', 'En lugar de intercambiar 10 mensajes para saber qué necesita el paciente y a qué hora puede, te llega la solicitud completa en un solo mensaje de WhatsApp.'],
      ['Privacidad de datos cuidada', 'El motivo se elige de una lista general (limpieza, revisión, urgencia); nunca pedimos historial clínico ni síntomas sensibles en formularios públicos.'],
      ['Indicaciones claras antes de llegar', 'Qué llevar, cuánto tiempo antes presentarse, métodos de pago y mapa exacto para reducir inasistencias.'],
      ['Imagen profesional sin mensualidades', 'Tus especialidades, cédula o experiencia y ubicación con un diseño limpio, sin pagar rentas mensuales de software médico.'],
    ],
    secciones: [
      ['Qué incluye la agenda de tu consultorio', [
        'Catálogo de tratamientos con precio "desde" o "solicitar valoración" (limpieza, resinas, ortodoncia, extracciones, blanqueamiento).',
        'Selector visual de día de la semana y bloque de horario según tus días de consulta.',
        'Motivo general de la cita mediante opciones cerradas para proteger la privacidad del paciente.',
        'Aviso de privacidad enlazado conforme a la LFPDPPP (protección de datos personales en México).',
        'Botón directo a Google Maps, llamada de urgencias y confirmación en tu WhatsApp.',
      ]],
      ['Flujo real de cómo agenda un paciente en 30 segundos', [
        '1. El paciente abre tu enlace desde Google Maps, Instagram o tu tarjeta de presentación.',
        '2. Revisa el tratamiento que busca y las indicaciones previas.',
        '3. Elige día y horario tentativo y presiona "Solicitar cita por WhatsApp".',
        '4. Tu asistente o tú reciben el mensaje ordenado y confirman disponibilidad en 1 minuto.',
      ]],
      ['Por qué conviene frente a plataformas médicas con mensualidad', [
        'Muchas plataformas de citas cobran suscripciones mensuales altas o comisiones por paciente nuevo; aquí pagas una sola vez.',
        'Los datos y la relación con el paciente se quedan directamente en tu WhatsApp, sin intermediarios.',
        'También podemos integrarlo dentro de una página web completa para tu clínica si buscas posicionarte en Google.',
      ]],
      ['También ideal para', [
        'Consultorios médicos generales y especialistas, psicólogos, nutriólogos y fisioterapeutas.',
        'Clínicas veterinarias, podólogos y laboratorios de análisis.',
      ]],
    ],
    demos: [
      ['Sonrisa Clara · demo dental', '/#/consultorio-dental', '/img-servicios/consultorio-dental.webp'],
      ['Página web para dentistas', '/pagina-web-para-dentistas/', '/img-servicios/consultorio-dental.webp'],
      ['Veterinaria Vita Vet', '/#/tarjeta-veterinaria', '/img-servicios/tarjeta-veterinaria.webp'],
    ],
    faqs: [
      ['¿Se guardan datos médicos o expedientes en la página?', 'No. En la versión conectada a WhatsApp no almacenamos historiales clínicos ni síntomas en servidores externos; la solicitud llega directo a tu WhatsApp.'],
      ['¿Cuánto cuesta y hay pagos mensuales?', 'Es un pago único que depende de si necesitas solo la agenda web o también panel administrativo con horarios bloqueados. Escríbenos por WhatsApp y te cotizamos al instante.'],
      ['¿Se puede conectar con Google Maps y campañas de anuncios?', 'Sí. Es ideal como página de destino para tu perfil de Google Business Profile o anuncios de Google/Meta hacia WhatsApp.'],
      ['¿Sirve para consultorios con varios doctores o especialidades?', 'Sí, podemos agregar selector de especialista o mostrar cada área con sus tratamientos y horarios propios.'],
      ['¿En cuánto tiempo se entrega?', 'De 2 a 4 días hábiles a partir de que nos compartes tus tratamientos, horarios y ubicación.'],
      ['¿Funciona también para consultorios médicos o psicólogos?', 'Sí, adaptamos los textos, especialidades e indicaciones previas a cualquier área de la salud.'],
    ],
  },
  // Guías: responden preguntas que la gente hace a Google y a las IAs. Schema Article (guia: true).
  {
    slug: 'cuanto-cuesta-un-menu-digital',
    padre: 'menu-digital',
    guia: true,
    fecha: '2026-10-29',
    menu: '¿Cuánto cuesta un menú digital?',
    title: '¿Cuánto Cuesta un Menú Digital en México? Opciones y Qué Revisar (2026) | Imagine & Stamp',
    description: 'Cuánto cuesta un menú digital con QR en México: PDF gratis, plataformas con mensualidad, apps de reparto con comisión y menús de pago único. Qué incluye cada opción y qué revisar antes de pagar.',
    h1: '¿Cuánto cuesta un menú digital? Las opciones y qué revisar antes de pagar',
    lead: 'Un menú digital puede costarte desde nada hasta un porcentaje de cada venta, según cómo lo hagas. La pregunta útil no es solo cuánto cuesta, sino cuánto te cuesta al año y si te trae pedidos.',
    msg: 'Hola René, leí su guía y quiero saber cuánto costaría el menú digital de mi negocio',
    cta: 'Cotizar mi menú digital',
    og: 'og-menu-demo.jpg',
    tituloBeneficios: 'Las 4 formas de tener un menú digital',
    tituloEjemplos: 'Así se ve un menú digital con pedidos',
    beneficios: [
      ['PDF con código QR', 'Lo más barato: subes tu carta en PDF y generas un QR. Pero se ve pequeño en el celular, no recibe pedidos y cada cambio de precio es rehacer el archivo.'],
      ['Plataforma con mensualidad', 'Armas tu menú en una plataforma y pagas cada mes mientras lo uses. Revisa cuánto suma al año y qué pasa con tu menú si dejas de pagar.'],
      ['Apps de reparto', 'No cobran por tener tu menú, pero se quedan con un porcentaje de cada pedido y el cliente es de la app, no tuyo.'],
      ['Menú a la medida, pago único', 'Pagas una vez por un menú con tu marca y pedidos a tu WhatsApp. El nuestro cuesta $1,650 MXN, sin comisión por pedido ni mensualidad obligatoria.'],
    ],
    secciones: [
      ['Qué revisar antes de pagar cualquier menú digital', [
        '¿Cobra comisión por pedido? Con muchos pedidos al mes, es lo que más pesa.',
        '¿Hay mensualidad? Multiplícala por 12 y compárala contra un pago único.',
        '¿Recibe pedidos o solo muestra la carta? Un menú que solo se ve no te trae ventas.',
        '¿Puedes cambiar precios tú mismo y al momento?',
        '¿Funciona sin descargar una app? Si el cliente tiene que instalar algo, muchos se van.',
        '¿Los datos y la liga son tuyos o de la plataforma?',
      ]],
      ['Cuándo conviene cada opción', [
        'PDF con QR: si solo quieres que vean la carta en la mesa y casi no cambias precios.',
        'Apps de reparto: si necesitas que te encuentren clientes nuevos y aceptas pagar comisión por eso.',
        'Menú propio con pedidos a WhatsApp: si ya tienes clientes que te piden por teléfono o redes y quieres que el pedido llegue ordenado y sin comisión.',
        'Muchos negocios combinan: apps de reparto para clientes nuevos y menú propio para los que ya los conocen.',
      ]],
    ],
    demos: [
      ['Candymar · mariscos', 'https://candymar.imagineandstamp.site', '/img-servicios/candymar.webp'],
      ["Takero's CDMX · taquería", 'https://takeros-cdmx.imagineandstamp.site', '/img-servicios/takeros.webp'],
    ],
    faqs: [
      ['¿Hay menús digitales gratis?', 'Sí: subir tu carta en PDF y generar un QR puede no costarte nada. La desventaja es que no recibe pedidos y se ve pequeño en el celular.'],
      ['¿Cuánto cuesta el menú digital de Imagine & Stamp?', 'Un solo pago de $1,650 MXN, con carrito, pedidos a tu WhatsApp y código QR. Sin comisión por pedido.'],
      ['¿Qué es mejor, mensualidad o pago único?', 'Depende de cuánto tiempo lo vayas a usar. Si piensas usarlo más de un año, suma las mensualidades y compáralas con el pago único.'],
    ],
  },
  {
    slug: 'que-debe-llevar-una-invitacion-digital',
    padre: 'invitaciones-digitales',
    guia: true,
    fecha: '2026-10-29',
    menu: '¿Qué debe llevar una invitación digital?',
    title: '¿Qué Debe Llevar una Invitación Digital? Lista Completa y Consejos | Imagine & Stamp',
    description: 'Qué debe llevar una invitación digital para cumpleaños, XV años, boda o bautizo: datos esenciales, ubicación en Google Maps, confirmación por WhatsApp, cuándo enviarla y errores que conviene evitar.',
    h1: '¿Qué debe llevar una invitación digital? Lista completa y consejos',
    lead: 'Una buena invitación digital no solo se ve bonita: le resuelve al invitado cuándo, dónde y cómo confirmar en un solo vistazo desde su celular. Esta es la lista para que no se te olvide nada.',
    msg: 'Hola René, leí su guía y quiero una invitación digital',
    cta: 'Pedir mi invitación',
    og: 'videoinvitaciones/assets/og_videoinvitaciones.jpg',
    tituloBeneficios: 'Lo que nunca debe faltar',
    tituloEjemplos: 'Ejemplos de invitaciones digitales',
    hero: { src: '/img-servicios/videoinvitaciones.webp', alt: 'Ejemplo de invitación digital abierta en un celular', tipo: 'celular', width: 390, height: 844 },
    beneficios: [
      ['Quién y qué se celebra', 'Nombre del festejado o los novios y el motivo: cumpleaños, XV años, boda, bautizo.'],
      ['Fecha y hora', 'Día, hora de inicio y, si aplica, hora de la ceremonia y de la recepción por separado.'],
      ['Lugar con mapa', 'Dirección escrita y un botón que abra Google Maps. Es lo que más preguntan los invitados.'],
      ['Cómo confirmar', 'Un botón para confirmar por WhatsApp y una fecha límite para hacerlo.'],
    ],
    secciones: [
      ['Lo que conviene agregar según el evento', [
        'Código de vestimenta, sobre todo en bodas y XV años.',
        'Mesa de regalos o datos para regalo en efectivo.',
        'Padrinos e itinerario (ceremonia, recepción, vals).',
        'Si es solo para adultos o si los niños son bienvenidos.',
        'Un teléfono de contacto para dudas.',
      ]],
      ['Cuándo y cómo enviarla', [
        'Para fiestas grandes, con varias semanas de anticipación; para cumpleaños sencillos, una o dos semanas antes suele bastar.',
        'Un recordatorio unos días antes del evento ayuda a que nadie lo olvide.',
        'Mándala por WhatsApp de forma personal o en grupos pequeños; se siente más cercano que en un grupo enorme.',
      ]],
      ['Errores comunes', [
        'Mandar solo una imagen sin la dirección escrita ni el mapa.',
        'No poner fecha límite para confirmar y no saber cuántos van.',
        'Videos muy pesados que no cargan con datos móviles.',
        'Texto pequeño que no se lee en el celular.',
      ]],
    ],
    demos: [
      ['XV de Valentina: invitación web', '/demo-xv/', '/img-servicios/demo-xv.webp'],
      ['Ver ejemplos de invitaciones', '/#/videoinvitaciones', '/img-servicios/videoinvitaciones.webp'],
    ],
    faqs: [
      ['¿Una invitación digital puede ser elegante?', 'Sí. Con buen diseño, tipografía y fotos, una invitación digital puede verse tan elegante como una impresa, y además trae mapa y confirmación.'],
      ['¿Cuánto cuesta una invitación digital?', 'En Imagine & Stamp la invitación en imagen cuesta $99 MXN y la interactiva en PDF, $120 MXN; los videos van de $399 a $699 MXN.'],
      ['¿Es mejor imagen, video o página?', 'La página interactiva es la más práctica porque trae botones de mapa y confirmación. El video emociona más; muchos mandan las dos.'],
    ],
  },
  {
    slug: 'necesito-pagina-web-si-tengo-facebook',
    padre: 'paginas-web',
    guia: true,
    fecha: '2026-11-22',
    menu: '¿Necesito página web si ya tengo Facebook?',
    title: '¿Necesito una Página Web si Ya Tengo Facebook? Respuesta Honesta | Imagine & Stamp',
    description: 'Si tu negocio en México ya tiene página de Facebook o Instagram, ¿todavía necesitas página web? Diferencias reales, cuándo basta con redes y Google Maps, y cuándo una web propia te trae más clientes.',
    h1: '¿Necesito una página web si ya tengo Facebook?',
    lead: 'Respuesta corta y honesta: si apenas vas empezando, Facebook más tu perfil gratis de Google Maps pueden bastarte unos meses. Pero hay 5 momentos claros donde depender solo de Facebook te hace perder clientes todos los días.',
    msg: 'Hola René, leí su guía y quiero saber si me conviene una página web',
    cta: 'Preguntar si me conviene',
    og: 'og-imagine-stamp.jpg',
    tituloBeneficios: 'Lo que una página web hace por tu negocio y Facebook no',
    tituloEjemplos: 'Ejemplos reales de páginas para negocios',
    hero: { src: '/img-servicios/vicma-laser-desktop.webp', alt: 'Página web de Vicma Laser en computadora', tipo: 'foto', width: 900, height: 527 },
    beneficios: [
      ['Apareces cuando te buscan en Google', 'Cuando alguien en tu ciudad busca "dentista cerca", "corte láser" o "menú a domicilio", Google muestra páginas web y fichas de Maps, casi nunca publicaciones de Facebook.'],
      ['El control es 100% tuyo', 'En Facebook o Instagram el alcance orgánico baja sin aviso y te pueden restringir la página. Tu dominio y tu web son tuyos.'],
      ['Todo ordenado sin perder ventas', 'Servicios, precios claros, fotos, ubicación y preguntas frecuentes en un solo lugar, sin que el cliente tenga que bajar 20 publicaciones viejas.'],
      ['Llegas a quien no usa Facebook', 'Muchos clientes empresariales (B2B) o personas que buscan en Google prefieren revisar un sitio web serio antes de escribirte por WhatsApp.'],
    ],
    secciones: [
      ['Cuándo SÍ basta con Facebook y Google Maps (por ahora)', [
        'Estás probando una idea nueva y todavía no tienes definidos tus servicios o precios.',
        'Casi el 100% de tus ventas vienen de conocidos, recomendaciones boca a boca o grupos locales.',
        'Vendes productos muy sencillos de impulso que se explican con una foto y precio.',
        'Ya tienes tu perfil gratis de Google Business Profile bien lleno con fotos recientes y reseñas reales.',
      ]],
      ['Cuándo SÍ necesitas una página web propia (y te hace recuperar la inversión)', [
        'Quieres atraer clientes nuevos que NO te conocen y buscan tu servicio en Google.',
        'Vendes servicios de ticket medio o alto (consultorios, talleres, ingeniería, remodelación, escuelas) donde el cliente compara confianza antes de escribir.',
        'Tienes un menú o catálogo amplio y pierdes tiempo mandando 15 fotos borrosas por WhatsApp.',
        'Vas a invertir en anuncios de Google Ads o Meta Ads y necesitas una landing rápida que convierta clics en mensajes.',
        'Quieres correos profesionales con tu dominio (contacto@tunegocio.com) para cotizarle a empresas.',
      ]],
      ['Diferencias reales: Facebook vs Google Maps vs Página Web', [
        'Facebook e Instagram sirven para mostrar tu día a día, generar comunidad y recordar que existes, pero el algoritmo decide quién te ve.',
        'Google Maps (Perfil de Negocio) capta búsquedas urgentes cerca de tu zona, pero tiene espacio limitado para explicar tus servicios.',
        'Tu página web es tu vendedor 24/7: explica tus ventajas, responde objeciones frecuentes, muestra demos/casos reales y manda al cliente directo a tu WhatsApp.',
      ]],
      ['Cuánto cuesta tener una página web propia en México', [
        'No necesitas gastar $15,000 pesos para empezar: una landing page comercial rápida y optimizada para celular parte desde $1,450 a $1,850 MXN en pago único (o con dominio .com/.mx propio).',
        'Para restaurantes, un menú digital QR con carrito a WhatsApp cuesta $1,650 MXN pago único, sin comisiones por pedido.',
        'Lo importante es que cada sección tenga un botón claro a WhatsApp para que las visitas se vuelvan conversaciones.',
      ]],
    ],
    demos: [
      ['Vicma Laser · corte láser industrial', '/#/vicma-laser', '/img-servicios/vicma-laser.webp'],
      ['Strong Gym · catálogo con pedidos', '/#/strong-gym', '/img-servicios/strong-gym.webp'],
      ['Páginas web para negocios', '/paginas-web/', '/img-servicios/vicma-laser-desktop.webp'],
    ],
    faqs: [
      ['¿Una página web es muy cara o cobra mensualidades?', 'No necesariamente. Existen opciones desde landing pages ágiles de pago único hasta sitios completos por especialidades. Cotizamos según lo que tu negocio realmente necesita hoy.'],
      ['¿El perfil de Google Maps sustituye a la página web?', 'Se complementan: Google Maps es gratis y ayuda muchísimo en búsquedas locales, pero cuando enlazas tu ficha a una página web propia subes relevancia y cierras más clientes.'],
      ['¿Cuánto tarda en aparecer mi página en Google?', 'La indexación inicial tarda de días a pocas semanas; posicionar en primeros lugares toma constancia (contenido claro por servicio, reseñas en Google y velocidad móvil).'],
      ['¿Si ya tengo muchos seguidores en Facebook, para qué quiero web?', 'Para no depender de un solo algoritmo y para captar a quienes buscan en Google con intención inmediata de compra.'],
      ['¿Puedo empezar con una sola página e ir creciendo?', 'Sí. Muchos negocios empiezan con una landing enfocada en su servicio principal y después agregan páginas por giro, catálogo o agenda de citas.'],
      ['¿Ustedes incluyen dominio y publicación?', 'Sí, podemos registrar el dominio a tu nombre, configurar certificado HTTPS y dejar todo conectado a tu WhatsApp.'],
    ],
  },
  {
    slug: 'punto-de-venta-para-restaurantes',
    padre: 'punto-de-venta',
    menu: 'Punto de venta para restaurantes',
    title: 'Punto de Venta para Restaurantes y Taquerías sin Renta Mensual | Imagine & Stamp',
    description: 'Punto de venta web para restaurantes, taquerías, pizzerías y cafeterías en CDMX y todo México: comandas, ticket térmico 80mm, menú QR integrado y pedidos a WhatsApp. Cotización según tu negocio.',
    h1: 'Punto de venta para restaurantes y taquerías, sin rentas mensuales',
    lead: 'Toma pedidos en mostrador, imprime comandas y tickets de 80mm y conecta tu menú QR para mesa y domicilio en un solo sistema. Cotizado según tu restaurante, sin cuotas mensuales por caja.',
    msg: 'Hola René, tengo un restaurante y quiero cotizar un punto de venta',
    cta: 'Cotizar punto de venta',
    og: 'og-menu-demo.jpg',
    serviceType: 'Punto de venta web para restaurantes',
    hero: {
      src: '/img-servicios/takeros.webp',
      alt: 'Punto de venta y pedidos para restaurantes y taquerías con ticket 80mm',
      tipo: 'celular',
      width: 390,
      height: 844,
    },
    beneficios: [
      ['Comandas y ticket 80mm', 'Imprime el pedido directo en cocina o barra desde tu impresora térmica estándar.'],
      ['Menú QR integrado', 'El cliente pide desde su mesa o por WhatsApp y el pedido llega ordenado a tu panel.'],
      ['Prendido/apagado al instante', 'Marca platillos o ingredientes agotados en un toque desde tu celular o tablet.'],
      ['Cero comisiones por venta', 'No pagas porcentajes ni rentas mensuales obligatorias por usar tu propio sistema.'],
    ],
    secciones: [
      ['Ideal para la operación diaria', [
        'Tacos, tortas, pizzas, hamburguesas, mariscos y cafeterías con modificadores y extras.',
        'Separación clara de pedidos para comer aquí, recoger o envío a domicilio.',
        'Cálculo automático de total y cambio cuando el cliente paga en efectivo.',
        'Historial de ventas del día para revisar tu cierre sin libretas.',
      ]],
    ],
    demos: [
      ['Takero\'s CDMX · menú + panel y ticket 80mm', 'https://takeros-cdmx.imagineandstamp.site', '/img-servicios/takeros.webp'],
      ['Candymar · mariscos', 'https://candymar.imagineandstamp.site', '/img-servicios/candymar.webp'],
    ],
    faqs: [
      ['¿Cuánto cuesta el punto de venta para mi restaurante?', 'Se cotiza según tu negocio, cantidad de productos y si requieres impresión de tickets y panel de pedidos. Escríbenos por WhatsApp y te armamos la propuesta.'],
      ['¿Funciona con impresoras térmicas de 80mm?', 'Sí, genera el formato listo para impresoras térmicas estándar de 80mm desde tu navegador.'],
      ['¿Lo instalan aunque mi restaurante no esté en CDMX?', 'Sí, configuramos tu sistema y capacitamos a tu equipo a distancia en cualquier parte de México.'],
    ],
  },
  {
    slug: 'pagina-web-para-abogados',
    padre: 'paginas-web',
    menu: 'Página web para abogados',
    title: 'Página Web para Abogados y Despachos Jurídicos en México | Imagine & Stamp',
    description: 'Diseño de páginas web profesionales para abogados, notarías y despachos jurídicos en CDMX y todo México: áreas de práctica claras, correo con dominio propio y contacto directo a WhatsApp.',
    h1: 'Página web para abogados y despachos jurídicos en todo México',
    lead: 'Transmite seriedad desde el primer clic: muestra tus áreas de especialidad, cédula, ubicación, preguntas frecuentes y recibe solicitudes de asesoría directo en tu WhatsApp. Lista para aparecer en Google.',
    msg: 'Hola René, soy abogado / despacho y quiero cotizar una página web',
    cta: 'Cotizar página para despacho',
    og: 'og-menu-demo.jpg',
    serviceType: 'Diseño de páginas web para abogados y despachos jurídicos',
    hero: {
      src: '/img-servicios/vicma-laser-desktop.webp',
      alt: 'Diseño web profesional para servicios y despachos en computadora y celular',
      tipo: 'foto',
      width: 900,
      height: 526,
    },
    beneficios: [
      ['Presencia que da confianza', 'Un cliente con un asunto legal busca seriedad antes de llamar. Tu web proyecta respaldo profesional.'],
      ['Áreas de práctica claras', 'Derecho familiar, mercantil, laboral, penal o corporativo explicados sin tecnicismos confusos.'],
      ['Correo con tu dominio', 'Proyecta autoridad usando contacto@tudespacho.com en lugar de correos genéricos.'],
      ['Consultas directo a WhatsApp', 'Botones estratégicos y agenda opcional para filtrar el motivo de la consulta desde el inicio.'],
    ],
    secciones: [
      ['Qué incluye la página de tu despacho', [
        'Sección de áreas de especialidad jurídica y casos que atiendes.',
        'Perfil del titular o socios, experiencia y cobertura (CDMX, estado o todo México).',
        'Integración con Google Maps, aviso de privacidad y botón directo a WhatsApp.',
        'Optimización SEO para búsquedas locales y nacionales en Google.',
      ]],
    ],
    demos: [
      ['Vicma Laser · sitio corporativo', '/#/vicma-laser', '/img-servicios/vicma-laser.webp'],
      ['Agenda de citas para servicios', '/agenda-de-citas/', '/img-servicios/consultorio-dental.webp'],
    ],
    faqs: [
      ['¿Cuánto cuesta una página web para despacho de abogados?', 'Se cotiza según el número de secciones y si deseas agregar agenda de citas o páginas por especialidad. Escríbenos por WhatsApp para cotizar sin compromiso.'],
      ['¿Puedo incluir varios abogados o sucursales?', 'Sí, podemos mostrar el directorio de socios, especialidades y ubicaciones de atención.'],
      ['¿Incluye dominio y publicación?', 'Sí, te ayudamos a registrar tu dominio .com o .mx a tu nombre y dejamos todo publicado.'],
    ],
  },
];

const css = `
:root{--navy:#002E5D;--orange:#FF8C00;--cream:#F9F7F2;--ink:#1A1C1C;--muted:#4b5563;--card:#fff;--line:rgba(0,46,93,.09)}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Inter,system-ui,sans-serif;background:var(--cream);color:var(--ink);line-height:1.6;-webkit-font-smoothing:antialiased}
a{color:inherit}
h1,h2,h3,.brand{font-family:Manrope,Inter,sans-serif;color:var(--navy);line-height:1.2;letter-spacing:-.02em}
.wrap{max-width:1080px;margin:0 auto;padding:0 20px}
header{position:sticky;top:0;z-index:30;background:rgba(249,247,242,.92);backdrop-filter:blur(14px);border-bottom:1px solid var(--line)}
.bar{display:flex;align-items:center;justify-content:space-between;gap:12px;height:64px}
.brand{font-weight:800;font-size:19px;text-decoration:none}
.brand span{color:var(--orange)}

/* Menú dropdown accesible con details/summary */
.menu-wrap{display:flex;align-items:center;gap:14px;position:relative}
.brand,.menu-sum{white-space:nowrap}
@media(max-width:420px){.brand{font-size:16px}.bar{gap:8px}.menu-sum{padding:7px 12px}.bar>.btn-sm{padding:8px 12px}}
@media(max-width:370px){.brand{font-size:15px}.menu-sum{padding:6px 10px}}
.menu-drop{position:relative;background:none!important;border:0!important;padding:0!important;margin:0!important}
.menu-sum{cursor:pointer;list-style:none;border:1px solid var(--line);border-radius:999px;padding:8px 16px;background:#fff;font-weight:700;font-size:13px;color:var(--navy);display:inline-flex;align-items:center;gap:4px;user-select:none;transition:background .2s}
.menu-sum::-webkit-details-marker{display:none}
.menu-sum:hover{background:rgba(0,46,93,.04)}
.menu-pop{position:absolute;top:calc(100% + 8px);left:0;background:#fff;border:1px solid var(--line);border-radius:18px;box-shadow:0 16px 40px -10px rgba(0,46,93,.25);padding:10px;width:240px;z-index:50;display:flex;flex-direction:column;gap:3px}
.menu-pop a{text-decoration:none;padding:10px 14px;border-radius:12px;font-size:14px;font-weight:600;color:var(--muted);transition:background .15s,color .15s}
.menu-pop a:hover{background:rgba(0,46,93,.05);color:var(--navy)}
.menu-pop a[aria-current="page"]{background:rgba(255,140,0,.12);color:#b45f00;font-weight:700}
.menu-home{color:var(--navy)!important;font-weight:700!important}
.menu-sep{border:none;border-top:1px solid var(--line);margin:4px 0}
.link-home-desk{display:none;font-size:14px;font-weight:600;text-decoration:none;color:var(--muted)}
.link-home-desk:hover{color:var(--navy)}

.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;border-radius:999px;padding:14px 28px;font-weight:700;font-size:15px;text-decoration:none;transition:transform .2s,box-shadow .2s;cursor:pointer}
.btn:hover{transform:translateY(-2px)}
.btn-wa{background:#25D366;color:#fff;box-shadow:0 10px 24px -10px rgba(37,211,102,.7)}
.btn-sm{padding:9px 18px;font-size:13px}
.btn-ghost{border:1.5px solid var(--navy);color:var(--navy);background:transparent}
.crumbs{font-size:13px;color:var(--muted);padding:18px 0 0}
.crumbs a{text-decoration:none}

/* Hero con 2 columnas */
.hero{padding:28px 0 48px}
.hero-grid{display:grid;grid-template-columns:1fr;gap:32px;align-items:center}
.hero-content{display:flex;flex-direction:column}
.tag{display:inline-block;background:rgba(255,140,0,.12);color:#b45f00;font-weight:700;font-size:12px;letter-spacing:.08em;text-transform:uppercase;padding:6px 14px;border-radius:999px;margin-bottom:16px;width:fit-content}
h1{font-size:clamp(30px,5vw,48px);font-weight:800;margin-bottom:16px}
.lead{font-size:clamp(16px,2vw,18px);color:var(--muted);line-height:1.6;margin-bottom:20px}
.price{font-family:Manrope,sans-serif;font-weight:800;color:var(--navy);font-size:22px;margin-bottom:24px}
.ctas{display:flex;flex-wrap:wrap;gap:12px}

/* Marco de celular CSS */
.hero-media{display:flex;justify-content:center;align-items:center;padding:10px 0}
.phone{width:260px;aspect-ratio:390/844;border-radius:38px;border:10px solid #0b1220;overflow:hidden;box-shadow:0 30px 60px -25px rgba(0,46,93,.45);background:#fff;position:relative}
.phone img{width:100%;height:100%;object-fit:cover;object-position:top;display:block}

/* Doble celular */
.phone-stack{position:relative;width:320px;height:490px;margin:0 auto}
.phone-stack .phone-1{position:absolute;left:0;top:0;z-index:2;width:225px}
.phone-stack .phone-2{position:absolute;right:0;top:40px;z-index:1;width:215px;transform:rotate(5deg);opacity:.96}

/* Foto hero */
.hero-photo{width:100%;max-width:540px;border-radius:24px;box-shadow:0 24px 50px -20px rgba(0,46,93,.35);border:1px solid var(--line);overflow:hidden}
.hero-photo img{width:100%;height:auto;display:block;object-fit:cover}

section{padding:40px 0}
h2{font-size:clamp(24px,3.8vw,32px);font-weight:800;margin-bottom:20px}
.grid{display:grid;grid-template-columns:1fr;gap:14px}
.card{background:var(--card);border:1px solid var(--line);border-radius:22px;padding:22px;box-shadow:0 12px 30px -22px rgba(0,46,93,.3)}
.card h3{font-size:17px;margin-bottom:6px}
.card p{font-size:15px;color:var(--muted)}
ul.list{list-style:none;display:grid;gap:10px}
ul.list li{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px 16px 14px 44px;position:relative;font-size:15px}
ul.list li::before{content:"✓";position:absolute;left:16px;top:13px;color:var(--orange);font-weight:800}

/* Ejemplos con foto */
.grid-demos{display:grid;grid-template-columns:repeat(2,1fr);gap:14px}
.demo-card{background:var(--card);border:1px solid var(--line);border-radius:20px;overflow:hidden;text-decoration:none;display:flex;flex-direction:column;box-shadow:0 12px 30px -20px rgba(0,46,93,.3);transition:transform .2s,box-shadow .2s}
.demo-card:hover{transform:translateY(-3px);box-shadow:0 18px 40px -18px rgba(0,46,93,.4)}
.demo-thumb{aspect-ratio:4/5;overflow:hidden;background:#e5e7eb}
.demo-thumb img{width:100%;height:100%;object-fit:cover;object-position:top;display:block}
.demo-thumb-placeholder{aspect-ratio:4/5;background:var(--navy);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:14px}
.demo-info{padding:14px 16px;display:flex;flex-direction:column;gap:4px}
.demo-info strong{font-size:14px;font-family:Manrope,sans-serif;color:var(--navy);line-height:1.3}
.demo-link{font-size:13px;font-weight:700;color:var(--orange)}

/* Tarjetas de planes */
.grid-planes{display:grid;grid-template-columns:1fr;gap:18px}
.card-plan{background:var(--card);border:1px solid var(--line);border-radius:24px;padding:26px 22px;display:flex;flex-direction:column;justify-content:space-between;position:relative;box-shadow:0 14px 35px -20px rgba(0,46,93,.3)}
.card-plan.destacado{border:2px solid var(--orange);box-shadow:0 20px 45px -18px rgba(255,140,0,.35)}
.badge-rec{position:absolute;top:-13px;left:50%;transform:translateX(-50%);background:var(--orange);color:#fff;font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;padding:4px 14px;border-radius:999px;box-shadow:0 4px 12px rgba(255,140,0,.4)}
.card-plan h3{font-size:20px;margin-bottom:6px}
.plan-price{font-size:26px;font-weight:800;color:var(--navy);font-family:Manrope,sans-serif}
.plan-sub{font-size:13px;color:var(--muted);margin-bottom:18px}
.plan-items{list-style:none;display:grid;gap:10px;margin-bottom:24px;font-size:14px}
.plan-items li{position:relative;padding-left:24px;color:var(--muted)}
.plan-items li::before{content:"✓";position:absolute;left:0;color:var(--orange);font-weight:800}
.btn-plan{background:var(--navy);color:#fff}

details{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px 18px;margin-bottom:10px}
summary{cursor:pointer;font-weight:700;color:var(--navy);font-family:Manrope,sans-serif}
details p{margin-top:10px;color:var(--muted);font-size:15px}

.cta-box{background:var(--navy);color:#fff;border-radius:28px;padding:40px 24px;text-align:center}
.cta-box h2{color:#fff;margin-bottom:8px}
.cta-box p{color:rgba(255,255,255,.8);margin-bottom:24px;font-size:16px}

.others{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.others a{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px;text-decoration:none;font-weight:600;color:var(--navy);font-size:14px}

footer{border-top:1px solid var(--line);padding:32px 0 100px;font-size:14px;color:var(--muted)}
footer .cols{display:grid;gap:20px}
footer a{text-decoration:none}

/* Botón flotante WhatsApp */
.btn-float-wa{position:fixed;right:18px;bottom:18px;z-index:40;background:#25D366;color:#fff;text-decoration:none;box-shadow:0 12px 28px rgba(37,211,102,.55);display:flex;align-items:center;justify-content:center;transition:transform .2s,box-shadow .2s;width:56px;height:56px;border-radius:50%}
.btn-float-wa:hover{transform:scale(1.05);box-shadow:0 16px 34px rgba(37,211,102,.65)}
.float-text{display:none;font-weight:700;font-size:15px}

@media(min-width:768px){
  .link-home-desk{display:inline-block}
  .grid{grid-template-columns:1fr 1fr}
  .grid-demos{grid-template-columns:repeat(auto-fit,minmax(200px,1fr))}
  .grid-planes{grid-template-columns:repeat(3,1fr)}
  .grid-planes-4{grid-template-columns:repeat(4,1fr)}
  .others{grid-template-columns:repeat(3,1fr)}
  footer .cols{grid-template-columns:2fr 1fr 1fr}
  footer{padding-bottom:44px}
  .btn-float-wa{width:auto;height:auto;border-radius:999px;padding:12px 24px;gap:10px}
  .float-text{display:inline}
}
@media(min-width:900px){
  .hero-grid{grid-template-columns:1.15fr .85fr}
  .others{grid-template-columns:repeat(5,1fr)}
}
`;

function renderHeroMedia(s) {
  if (!s.hero) return '';
  if (s.hero.tipo === 'celular') {
    return `<div class="hero-media">
      <div class="phone">
        <img src="${s.hero.src}" alt="${esc(s.hero.alt)}" width="${s.hero.width || 390}" height="${s.hero.height || 844}" fetchpriority="high" />
      </div>
    </div>`;
  }
  if (s.hero.tipo === 'doble-celular' && Array.isArray(s.hero.src)) {
    return `<div class="hero-media">
      <div class="phone-stack">
        <div class="phone phone-1">
          <img src="${s.hero.src[0]}" alt="${esc(s.hero.alt)}" width="${s.hero.width || 390}" height="${s.hero.height || 844}" fetchpriority="high" />
        </div>
        <div class="phone phone-2">
          <img src="${s.hero.src[1]}" alt="${esc(s.hero.alt)}" width="${s.hero.width || 390}" height="${s.hero.height || 844}" fetchpriority="high" />
        </div>
      </div>
    </div>`;
  }
  return `<div class="hero-media">
    <div class="hero-photo">
      <img src="${s.hero.src}" alt="${esc(s.hero.alt)}" width="${s.hero.width || 900}" height="${s.hero.height || 600}" fetchpriority="high" />
    </div>
  </div>`;
}

function pagina(s) {
  const url = `${SITE}/${s.slug}/`;
  const padre = s.padre ? SERVICIOS.find((o) => o.slug === s.padre) : null;
  const hijos = ESPECIALIDADES.filter((e) => e.padre === s.slug);
  const actual = padre ? padre.slug : s.slug;
  const otros = SERVICIOS.filter((o) => o.slug !== actual);
  const heroImg = s.hero ? (Array.isArray(s.hero.src) ? s.hero.src[0] : s.hero.src) : `/${s.og}`;
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      s.guia ? {
        '@type': 'Article',
        '@id': `${url}#articulo`,
        headline: s.h1,
        description: s.description,
        url,
        image: `${SITE}${heroImg}`,
        inLanguage: 'es-MX',
        datePublished: s.fecha,
        dateModified: s.fecha,
        author: { '@id': `${SITE}/#business` },
        publisher: { '@id': `${SITE}/#business` },
      } : {
        '@type': 'Service',
        '@id': `${url}#servicio`,
        name: s.h1,
        serviceType: s.serviceType,
        description: s.description,
        url,
        image: `${SITE}${heroImg}`,
        provider: { '@id': `${SITE}/#business` },
        areaServed: [
          { '@type': 'City', name: 'Ciudad de México' },
          { '@type': 'State', name: 'Estado de México' },
          { '@type': 'Country', name: 'México' },
        ],
        ...(s.price && {
          offers: { '@type': 'Offer', price: s.price, priceCurrency: 'MXN', url },
        }),
      },
      {
        '@type': 'ProfessionalService',
        '@id': `${SITE}/#business`,
        name: 'Imagine & Stamp',
        url: `${SITE}/`,
        telephone: '+52-56-5046-9993',
        email: 'imagineandstamp@gmail.com',
        image: `${SITE}/og-menu-demo.jpg`,
        address: { '@type': 'PostalAddress', addressLocality: 'Ciudad de México', addressRegion: 'CDMX', addressCountry: 'MX' },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Inicio', item: `${SITE}/` },
          ...(padre ? [{ '@type': 'ListItem', position: 2, name: padre.menu, item: `${SITE}/${padre.slug}/` }] : []),
          { '@type': 'ListItem', position: padre ? 3 : 2, name: s.menu, item: url },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: s.faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
      },
    ],
  };

  const link = (href) => (href.startsWith('http') ? href : `${SITE}${href}`);

  return `<!doctype html>
<html lang="es-MX">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(s.title)}</title>
<meta name="description" content="${esc(s.description)}" />
<link rel="canonical" href="${url}" />
<meta name="robots" content="index, follow, max-image-preview:large" />
<meta name="geo.region" content="MX-CMX" />
<meta property="og:type" content="website" />
<meta property="og:locale" content="es_MX" />
<meta property="og:site_name" content="Imagine &amp; Stamp" />
<meta property="og:title" content="${esc(s.h1)} | Imagine &amp; Stamp" />
<meta property="og:description" content="${esc(s.description)}" />
<meta property="og:url" content="${url}" />
<meta property="og:image" content="${SITE}/${s.og}" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="icon" type="image/png" sizes="48x48" href="/favicon-48.png" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Manrope:wght@600;700;800&display=swap" rel="stylesheet" />
<script type="application/ld+json">${JSON.stringify(schema)}</script>
<style>${css}</style>
</head>
<body>
<header><div class="wrap bar">
  <a class="brand" href="/">Imagine <span>&amp;</span> Stamp</a>
  <div class="menu-wrap">
    <details class="menu-drop">
      <summary class="menu-sum">Servicios ▾</summary>
      <div class="menu-pop">
        <a href="/" class="menu-home">🏠 Ir al Inicio</a>
        <hr class="menu-sep" />
${SERVICIOS.map((o) => `        <a href="/${o.slug}/"${o.slug === actual ? ' aria-current="page"' : ''}>${o.menu}</a>`).join('\n')}
      </div>
    </details>
    <a href="/" class="link-home-desk">Inicio</a>
  </div>
  <a class="btn btn-wa btn-sm" href="${wa(s.msg)}" rel="noopener">WhatsApp</a>
</div></header>

<main class="wrap">
  <p class="crumbs"><a href="/">Inicio</a> › ${padre ? `<a href="/${padre.slug}/">${padre.menu}</a> › ` : ''}${s.menu}</p>

  <div class="hero">
    <div class="hero-grid">
      <div class="hero-content">
        <span class="tag">${ZONAS}</span>
        <h1>${s.h1}</h1>
        <p class="lead">${s.lead}</p>
${s.precioTexto ? `        <p class="price">${s.precioTexto}</p>\n` : ''}        <div class="ctas">
          <a class="btn btn-wa" href="${wa(s.msg)}" rel="noopener">${s.cta}</a>
          <a class="btn btn-ghost" href="#ejemplos">Ver ejemplos</a>
        </div>
      </div>
      ${renderHeroMedia(s)}
    </div>
  </div>

  <section aria-labelledby="por-que">
    <h2 id="por-que">${s.tituloBeneficios || 'Por qué funciona'}</h2>
    <div class="grid">
${s.beneficios.map(([t, d]) => `      <div class="card"><h3>${t}</h3><p>${d}</p></div>`).join('\n')}
    </div>
  </section>

  <section id="ejemplos">
    <h2>${s.tituloEjemplos || 'Ejemplos reales: pruébalos desde tu celular'}</h2>
    <div class="grid-demos">
${s.demos.map(([t, h, img]) => `      <a href="${link(h)}" class="demo-card">
        ${img ? `<div class="demo-thumb"><img src="${img}" alt="${esc(t)}" loading="lazy" decoding="async" width="390" height="488" /></div>` : `<div class="demo-thumb-placeholder"><span>🌐 Ver demo</span></div>`}
        <div class="demo-info">
          <strong>${esc(t)}</strong>
          <span class="demo-link">Probar demo →</span>
        </div>
      </a>`).join('\n')}
    </div>
  </section>

${s.planes ? `  <section aria-labelledby="planes">
    <h2 id="planes">Planes y precios</h2>
    <div class="grid-planes ${s.planes.length === 4 ? 'grid-planes-4' : ''}">
${s.planes.map((p) => `      <div class="card-plan ${p.destacado ? 'destacado' : ''}">
        ${p.destacado ? '<span class="badge-rec">Recomendado</span>' : ''}
        <div>
          <h3>${p.nombre}</h3>
          <p class="plan-price">${p.precio}</p>
          ${p.subtitulo ? `<p class="plan-sub">${p.subtitulo}</p>` : ''}
          <ul class="plan-items">
${p.items.map(it => `            <li>${it}</li>`).join('\n')}
          </ul>
        </div>
        <a class="btn ${p.destacado ? 'btn-wa' : 'btn-plan'}" href="${wa(`Hola René, me interesa el plan ${p.nombre} de ${s.menu}`)}" rel="noopener">Pedir ${p.nombre}</a>
      </div>`).join('\n')}
    </div>
  </section>` : ''}

${s.secciones.map(([t, items]) => `  <section>
    <h2>${t}</h2>
    <ul class="list">
${items.map((i) => `      <li>${i}</li>`).join('\n')}
    </ul>
  </section>`).join('\n\n')}

  <section>
    <h2>Cómo trabajamos</h2>
    <ul class="list">
      <li>Nos escribes por WhatsApp y nos cuentas qué necesitas.</li>
      <li>Te mandamos propuesta y precio claro, con un solo pago.</li>
      <li>Diseñamos, revisas y ajustamos hasta que te guste.</li>
      <li>Lo publicamos y te enseñamos a compartirlo.</li>
    </ul>
    <p style="margin-top:16px;color:var(--muted);font-size:15px">Trabajamos a distancia y con atención directa por WhatsApp: no necesitas visitarnos. Atendemos ${ZONAS}.</p>
  </section>

  <section aria-labelledby="faq">
    <h2 id="faq">Preguntas frecuentes</h2>
${s.faqs.map(([q, a]) => `    <details><summary>${q}</summary><p>${a}</p></details>`).join('\n')}
  </section>

  <section>
    <div class="cta-box">
      <h2>¿Platicamos tu proyecto?</h2>
      <p>Escríbenos y te respondemos directo, sin intermediarios.</p>
      <a class="btn btn-wa" href="${wa(s.msg)}" rel="noopener">${s.cta}</a>
    </div>
  </section>

${hijos.filter((e) => !e.guia).length ? `  <section aria-labelledby="especialidades">
    <h2 id="especialidades">Especialidades</h2>
    <div class="others">
${hijos.filter((e) => !e.guia).map((e) => `      <a href="/${e.slug}/">${e.menu}</a>`).join('\n')}
    </div>
  </section>

` : ''}${hijos.filter((e) => e.guia).length ? `  <section aria-labelledby="guias">
    <h2 id="guias">Guías y preguntas</h2>
    <div class="others">
${hijos.filter((e) => e.guia).map((e) => `      <a href="/${e.slug}/">${e.menu}</a>`).join('\n')}
    </div>
  </section>

` : ''}${padre ? `  <section>
    <p style="font-size:15px;color:var(--muted)">${s.guia ? '¿Quieres verlo funcionando?' : '¿Buscas otro giro?'} Mira todo sobre <a href="/${padre.slug}/" style="color:var(--navy);font-weight:700">${padre.menu.toLowerCase()}</a>.</p>
  </section>

` : ''}  <section aria-labelledby="otros">
    <h2 id="otros">Otros servicios</h2>
    <div class="others">
${otros.map((o) => `      <a href="/${o.slug}/">${o.menu}</a>`).join('\n')}
    </div>
  </section>
</main>

<footer><div class="wrap cols">
  <div>
    <p class="brand" style="margin-bottom:8px">Imagine <span>&amp;</span> Stamp</p>
    <p>Agencia digital en CDMX con atención a distancia en todo México. Páginas web, punto de venta, agenda de citas, menús digitales, videos e invitaciones para vender por WhatsApp.</p>
  </div>
  <div>
    <p style="font-weight:700;color:var(--navy);margin-bottom:8px">Servicios</p>
${SERVICIOS.map((o) => `    <p><a href="/${o.slug}/">${o.menu}</a></p>`).join('\n')}
  </div>
  <div>
    <p style="font-weight:700;color:var(--navy);margin-bottom:8px">Contacto</p>
    <p><a href="${wa(s.msg)}">WhatsApp: 56 5046 9993</a></p>
    <p>imagineandstamp@gmail.com</p>
    <p>CDMX · Atención en todo México</p>
  </div>
</div></footer>

<a class="btn-float-wa" href="${wa(s.msg)}" rel="noopener" aria-label="Escribir por WhatsApp">
  <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor"><path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2zm0 18.17c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.196 8.196 0 0 1-1.26-4.4c0-4.54 3.7-8.24 8.24-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c.01 4.54-3.68 8.25-8.22 8.25zm4.52-6.17c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.39-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.15.17-.25.25-.42.08-.17.04-.31-.02-.43s-.56-1.34-.76-1.84c-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.44.06-.66.31-.23.25-.88.86-.88 2.09 0 1.23.9 2.42 1.02 2.59.12.17 1.77 2.7 4.29 3.78.6.26 1.07.41 1.43.53.6.19 1.15.16 1.58.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.15-1.18-.07-.12-.22-.19-.47-.31z"/></svg>
  <span class="float-text">WhatsApp</span>
</a>
</body>
</html>
`;
}

for (const s of [...SERVICIOS, ...ESPECIALIDADES]) {
  const out = join(ROOT, 'public', s.slug, 'index.html');
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, pagina(s));
  console.log('✓', `/${s.slug}/`);
}

// Sitemap: portada + páginas de servicio. Los puentes de WhatsApp (strong-gym/, iron-plan/...)
// NO van: redirigen por JS a /#/ruta y Google los marca como "no indexada".
const urls = [
  ['/', '1.0'],
  ...SERVICIOS.map((s) => [`/${s.slug}/`, '0.9']),
  ...ESPECIALIDADES.map((s) => [`/${s.slug}/`, '0.8']),
  ['/pagina-web-para-dentistas/', '0.8'],
  ['/menu-digital-para-cafeterias/', '0.8'],
  ['/demo-taqueria/', '0.8'],
  ['/demo-antojitos/', '0.8'],
];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([p, pr]) => `  <url><loc>${SITE}${p}</loc><lastmod>${HOY}</lastmod><priority>${pr}</priority></url>`).join('\n')}
</urlset>
`;
writeFileSync(join(ROOT, 'public', 'sitemap.xml'), sitemap);
console.log('✓ sitemap.xml');
readFileSync(join(ROOT, 'public', 'robots.txt'), 'utf8').includes('sitemap.xml') || console.warn('⚠ robots.txt sin Sitemap');

// llms.txt: resumen en texto plano para asistentes de IA (ChatGPT, Claude, Perplexity, Gemini)
const llms = `# Imagine & Stamp

> Agencia digital en Ciudad de México (Iztapalapa) que crea páginas web, menús digitales QR con pedidos por WhatsApp, invitaciones digitales y tarjetas digitales para negocios y familias. Atiende ${ZONAS}. Trabaja a distancia, con atención directa por WhatsApp (+52 56 5046 9993), un solo pago y sin comisiones por pedido.

- Sitio: ${SITE}/
- WhatsApp: https://wa.me/${WA}
- Correo: imagineandstamp@gmail.com
- Horario: lunes a viernes 9:00-19:00, sábado 10:00-15:00 (hora de CDMX)
- Sin local de atención al público: negocio de zona de servicio.

## Servicios

${SERVICIOS.map((s) => `- [${s.h1}](${SITE}/${s.slug}/): ${s.description}`).join('\n')}

## Especialidades

${ESPECIALIDADES.map((s) => `- [${s.h1}](${SITE}/${s.slug}/): ${s.description}`).join('\n')}

## Precios publicados

- Menú digital QR con carrito y pedidos por WhatsApp: $1,650 MXN, un solo pago.
- Agenda de citas por WhatsApp: $1,450 MXN, un solo pago.
- Tarjetas digitales: QR básica $450 MXN · Pro NFC física $650 MXN (+ envío fuera de CDMX/Edomex) · Con Agenda de Citas $1,450 MXN.
- Apps para negocios (app web): Básico desde $1,650 MXN; Profesional con panel de administración desde $3,490 MXN; a la medida por cotización.
- Invitación en imagen: $99 MXN. Interactiva en PDF con mapa y confirmación: $120 MXN. Video animado: $399 MXN. Historia cinemática: $499 MXN. Invitación web: $599 MXN. Protagonista 3D con canción: $699 MXN.
- Páginas web, punto de venta (POS), videos para negocios y hosting: cotización por WhatsApp según el negocio.

## Ejemplos en vivo

${SERVICIOS.flatMap((s) => s.demos).filter((d, i, a) => a.findIndex((x) => x[1] === d[1]) === i).map(([t, h]) => `- [${t}](${h.startsWith('http') ? h : SITE + h})`).join('\n')}
`;
writeFileSync(join(ROOT, 'public', 'llms.txt'), llms);
console.log('✓ llms.txt');

// IndexNow: avisa a Bing (fuente de ChatGPT y Copilot), Yandex y otros cuando cambian las páginas.
// Correr con --avisar DESPUÉS de que el deploy esté en línea.
const INDEXNOW_KEY = 'b7e4c2a9f1d84e6c9a3b5d7f2e8c1a46';
writeFileSync(join(ROOT, 'public', `${INDEXNOW_KEY}.txt`), INDEXNOW_KEY);
if (process.argv.includes('--avisar')) {
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: 'imagineandstamp.site',
      key: INDEXNOW_KEY,
      keyLocation: `${SITE}/${INDEXNOW_KEY}.txt`,
      urlList: [...urls.map(([p]) => `${SITE}${p}`), `${SITE}/llms.txt`],
    }),
  });
  console.log('IndexNow:', res.status, res.status < 300 ? 'aceptado' : await res.text());
}
