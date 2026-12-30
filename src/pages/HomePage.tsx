import React, { useState, useMemo, useRef } from 'react';
import { motion, AnimatePresence, MotionConfig, useScroll, useTransform } from 'motion/react';
import {
  MessageCircle, ArrowRight, ArrowUpRight, Check, ChevronDown, Search, Plus, X,
  Heart, Menu
} from 'lucide-react';
import logo from '../logo.webp';
import { LUCES } from '../utils/estiloVivo';
import { CartButton } from '../components/common/CartButton';
import { GlobalFooter } from '../components/common/GlobalFooter';
import { trackMetaEvent } from '../utils/metaPixel';
import { useCartStore } from '../store/useCartStore';
import { Product } from '../data/products';

/*
  Portada de Imagine & Stamp («portada viva», 2026-12-29).
  René pidió color y energía: portada oscura con luces, cada servicio con su color
  y capturas reales de los demos en todas las secciones. Naranja = acción principal,
  verde = WhatsApp. Movimiento medido y respeta "reducir movimiento".
*/

interface HomePageProps {
  products: Product[];
  categories: any[];
  favorites: (string | number)[];
  toggleFavorite: (id: string | number) => void;
  addToCart: (product: Product) => void;
}

/** Color de cada servicio: el mismo en su tarjeta y en su pestaña de precios. */
const COLOR: Record<string, string> = {
  menus: 'linear-gradient(150deg, #D93600, #B8174A)',
  apps: 'linear-gradient(150deg, #5A22E8, #9414B8)',
  webs: 'linear-gradient(150deg, #0059E8, #023A9C)',
  tarjetas: 'linear-gradient(150deg, #00796B, #004D5C)',
  invitaciones: 'linear-gradient(150deg, #C4128F, #7A1FD0)',
  aplicaciones: 'linear-gradient(150deg, #3730A3, #0F1A5C)',
  videos: 'linear-gradient(150deg, #C2410C, #7C1D3F)',
  textil: 'linear-gradient(150deg, #15803D, #064E3B)',
  impresion: 'linear-gradient(150deg, #0E7490, #0B3B66)',
};

const EASE = [0.22, 1, 0.36, 1] as const;
/** Margen lateral que alinea el carrusel con el contenido (max-w-7xl). */
const EDGE = 'max(1.25rem, calc((100vw - 80rem) / 2 + 1.5rem))';
const WA_NUMBER = '525650469993';
const whatsappLink = (msg: string) => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;

/** Foto del taller. Cambiar por una foto REAL del taller cuando René la tenga. */
const TALLER_IMG = '/img-demos/taller.webp';

function Reveal({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.55, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

/** Marco de celular con la captura real de un demo. */
function Phone({ src, alt, className = '', children }: { src?: string; alt: string; className?: string; children?: React.ReactNode }) {
  return (
    <div className={`relative rounded-[2.2rem] bg-[#0B1B2E] p-[7px] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.6)] ring-1 ring-white/25 ${className}`}>
      <div className="relative overflow-hidden rounded-[1.8rem] bg-white aspect-[9/19.5]">
        {children ?? <img src={src} alt={alt} loading="lazy" className="w-full h-full object-cover object-top" />}
      </div>
    </div>
  );
}

/** Video corto sin sonido: carga y corre solo al estar a la vista; con «reducir movimiento» queda la foto. */
function VideoEnVista({ src, poster }: { src: string; poster: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  React.useEffect(() => {
    const v = ref.current;
    if (!v || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.3 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return <video ref={ref} src={src} poster={poster} muted loop playsInline preload="none" className="w-full h-full object-cover" aria-label="Personaje animado 3D presentando una hamburguesa" />;
}

const SERVICIOS_DEMOS = [
  { img: 'demo-taqueria', giro: 'Taquería', name: 'Taquería El Trompo', route: '#/demo-taqueria' },
  { img: 'demo-barberia', giro: 'Barbería con agenda', name: "Gentleman's Cut", route: '#/demo-barberia' },
  { img: 'consultorio-dental', giro: 'Consultorio dental', name: 'Sonrisa Clara', route: '#/consultorio-dental' },
  { img: 'demo-antojitos', giro: 'Antojitos', name: 'Antojitos Doña Lupe', route: '#/demo-antojitos' },
  { img: 'salon-unas', giro: 'Salón de uñas', name: 'Uñas Rosé Studio', route: '#/salon-unas' },
  { img: 'demo-gym', giro: 'Gimnasio', name: 'Demo Gym Apex', route: '#/demo-gym' },
  { img: 'lavanderia', giro: 'Lavandería', name: 'Lavandería Burbuja', route: '#/lavanderia' },
  { img: 'tarjeta-veterinaria', giro: 'Veterinaria', name: 'Vita Vet', route: '#/tarjeta-veterinaria' },
  { img: 'demo-menu', giro: 'Hamburguesas', name: 'Burger & Co', route: '#/demo-menu' },
];

type Plan = { name: string; price: string; note?: string; items: string[]; featured?: boolean; tag?: string; msg: string };
const PRECIOS: { id: string; label: string; intro: string; plans: Plan[] }[] = [
  {
    id: 'webs',
    label: 'Páginas web',
    intro: 'Hospedaje, dominio y certificado de seguridad del primer año incluidos. Tú no haces ningún trámite.',
    plans: [
      {
        name: 'Express', price: '$1,450',
        items: ['Una sola página, clara y directa', '2 correos con tu marca', 'Lista en 3 días hábiles', 'Botón directo a WhatsApp'],
        msg: 'Hola René, me interesa la página web Express de $1,450',
      },
      {
        name: 'Negocio', price: '$1,850', featured: true,
        items: ['Hasta 4 secciones', 'Catálogo de tus servicios', '5 correos con tu marca', 'Lista para aparecer en Google Maps'],
        msg: 'Hola René, me interesa la página web Negocio de $1,850',
      },
      {
        name: 'Profesional', price: '$2,900',
        items: ['Hasta 8 secciones', 'Estructura para posicionarte en Google', '10 correos con tu marca', 'Medición de visitas y anuncios instalada'],
        msg: 'Hola René, me interesa la página web Profesional de $2,900',
      },
      {
        name: 'Tienda en línea', price: '$4,200',
        items: ['Carrito de compras', 'Pagos con tarjeta, Mercado Pago y OXXO', 'Tú subes productos y fotos', 'Aviso de cada pedido a tu WhatsApp'],
        msg: 'Hola René, me interesa la tienda en línea de $4,200',
      },
    ],
  },
  {
    id: 'menus',
    label: 'Menús y apps',
    intro: 'Menú, catálogo o agenda que tus clientes abren con un QR o un link. Los pedidos llegan a tu WhatsApp.',
    plans: [
      {
        name: 'Menú o catálogo', price: '$1,650', featured: true,
        items: ['Hasta 50 productos (+$250 por cada 25 más)', 'Carrito y pedido directo a tu WhatsApp', 'Código QR en alta resolución', 'Cambios después: $150 a $250'],
        msg: 'Hola René, me interesa el menú digital de $1,650',
      },
      {
        name: 'Con panel para ti', price: '$3,490',
        items: ['Cambias precios y productos tú mismo', 'Historial de pedidos de tus clientes', 'Dominio propio el primer año', 'Display acrílico QR para tu mostrador'],
        msg: 'Hola René, me interesa la app con panel de $3,490',
      },
      {
        name: 'A tu medida', price: 'Cotización', note: 'según tu negocio',
        items: ['Varias sucursales', 'Punto de venta para tu mostrador', 'Cobros con tarjeta y SPEI', 'Cupones y programa de lealtad'],
        msg: 'Hola René, quiero cotizar una app a la medida para mi negocio',
      },
    ],
  },
  {
    id: 'videos',
    label: 'Videos',
    intro: 'Videos verticales para Reels, TikTok, Shorts y anuncios. El precio depende de la duración y de lo que necesites contar.',
    plans: [
      {
        name: 'Video de tu negocio', price: 'Cotización', note: 'según tu negocio',
        items: ['Muestra tu producto, local o servicio', 'Texto en pantalla y música', 'Llamado directo a tu WhatsApp'],
        msg: 'Hola René, quiero cotizar un video para mi negocio',
      },
      {
        name: 'Personaje animado 3D', price: 'Cotización', note: 'según tu negocio', featured: true, tag: 'El más llamativo',
        items: ['Personaje con tu logo en la ropa', 'Voz en español mexicano', 'Explica lo que vendes'],
        msg: 'Hola René, quiero cotizar un video con personaje animado 3D',
      },
      {
        name: 'Varios videos', price: 'Cotización', note: 'según la cantidad',
        items: ['Distintos temas con el mismo estilo', 'Listos para publicar', 'Pensados para tu giro'],
        msg: 'Hola René, quiero cotizar varios videos para mis redes',
      },
    ],
  },
  {
    id: 'impresion',
    label: 'Impresión DTF',
    intro: 'Pliego de 58 × 100 cm sobre pedido. Mandas tu diseño listo en PNG sin fondo y lo imprimimos. El envío se cobra aparte.',
    plans: [
      {
        name: 'DTF textil', price: '$180', note: 'pliego de 58 × 100 cm',
        items: ['Para playeras, sudaderas, gorras y bolsas', 'Se fija con plancha de calor', 'Colores vivos en tela clara u oscura'],
        msg: 'Hola René, quiero cotizar impresión DTF textil',
      },
      {
        name: 'DTF UV', price: '$445', note: 'pliego de 58 × 100 cm', featured: true, tag: 'Sin plancha',
        items: ['Para termos, vasos, vidrio y acrílico', 'Se pega a mano, sin calor', 'Acabado brillante con relieve'],
        msg: 'Hola René, quiero cotizar impresión DTF UV',
      },
      {
        name: 'Producto terminado', price: 'Cotización', note: 'según la cantidad',
        items: ['Playeras, mandiles y uniformes con tu logo', 'Stickers QR para tus mesas', 'Displays de acrílico para tu barra'],
        msg: 'Hola René, quiero cotizar productos impresos con mi logo',
      },
    ],
  },
  {
    id: 'tarjetas',
    label: 'Tarjetas digitales',
    intro: 'Tu negocio en un link: servicios, precios, ubicación y contacto en un toque.',
    plans: [
      {
        name: 'Básica con QR', price: '$450',
        items: ['Link y código QR', 'Botones a WhatsApp, mapa y redes', 'Hasta 10 servicios con precio', 'Lista en 24 a 48 horas'],
        msg: 'Hola René, me interesa la tarjeta digital básica de $450',
      },
      {
        name: 'Pro NFC', price: '$650', note: 'digital + física',
        items: ['Todo lo de la básica', 'Tarjeta física: la acercas al celular y abre', 'Entrega en CDMX y Edomex cercano', 'Fuera de zona, el envío va por tu cuenta'],
        msg: 'Hola René, me interesa la tarjeta Pro NFC de $650',
      },
      {
        name: 'Con agenda de citas', price: '$1,450', featured: true,
        items: ['Tu cliente elige servicio, día y hora', 'La cita te llega lista a WhatsApp', '100% digital', 'Lista en 2 a 3 días'],
        msg: 'Hola René, me interesa la tarjeta con agenda de citas de $1,450',
      },
    ],
  },
  {
    id: 'invitaciones',
    label: 'Invitaciones',
    intro: 'Para cumpleaños y fiestas. Formato vertical, listo para mandar por WhatsApp y subir a estados.',
    plans: [
      { name: 'Imagen', price: '$99', items: ['Diseño con tu tema', 'Datos completos del evento', 'Lista en 24 horas'], msg: 'Hola René, me interesa la invitación en imagen de $99' },
      { name: 'Interactiva en PDF', price: '$120', items: ['Botón con el mapa', 'Confirmación por WhatsApp', 'Lista en 24 horas'], msg: 'Hola René, me interesa la invitación interactiva de $120' },
      { name: 'Video animado', price: '$399', featured: true, items: ['Video vertical HD', 'Con la foto del festejado', 'Música y efectos'], msg: 'Hola René, me interesa el video animado de $399' },
      { name: 'Historia cinemática', price: '$499', items: ['Historia en 3 actos', 'Animaciones del tema que elijas', 'Voz profesional mexicana'], msg: 'Hola René, me interesa la historia cinemática de $499' },
      { name: 'Invitación web', price: '$599', items: ['Cuenta regresiva, fotos y música', 'Mapa y mesa de regalos', 'Confirmación por WhatsApp'], msg: 'Hola René, me interesa la invitación web de $599' },
      { name: 'Protagonista 3D', price: '$699', items: ['Su cara en un personaje animado 3D', 'Canción con su nombre', 'El personaje habla'], msg: 'Hola René, me interesa el Protagonista 3D de $699' },
    ],
  },
];

const FAQS = [
  {
    q: '¿Tengo que pagar mensualidades?',
    a: 'No. Pagas una sola vez y es tuyo. No cobramos comisión por pedido ni renta mensual obligatoria. En páginas web, el hospedaje y el dominio del primer año van incluidos.',
  },
  {
    q: '¿Cómo me llegan los pedidos o las citas?',
    a: 'Directo al WhatsApp de tu negocio, ya ordenados: productos, extras, dirección y forma de pago (efectivo con cambio o transferencia). Las citas llegan con servicio, día y hora.',
  },
  {
    q: '¿Mis clientes tienen que descargar una app?',
    a: 'No. La abren con un QR o un link. Si quieren, la agregan a la pantalla de inicio de su celular y se abre como cualquier app, en iPhone o Android.',
  },
  {
    q: '¿Cuánto tardan?',
    a: 'Menús: menos de 3 días después de recibir tu información. Tarjetas: de 24 a 48 horas. Agenda de citas: de 2 a 3 días. Páginas web: de 3 a 7 días hábiles, según las secciones.',
  },
  {
    q: '¿Qué necesito para empezar?',
    a: 'Una foto o PDF de tu menú o lista de servicios, tu logo y el número de WhatsApp donde quieres recibir los pedidos. Primero te mostramos tu demo funcionando y, si te gusta, arrancamos con el 50% de anticipo.',
  },
  {
    q: '¿También imprimen los QR para las mesas?',
    a: 'Sí. Tenemos taller propio: stickers QR de vinil laminado que aguantan agua y grasa, displays de acrílico para barra y uniformes con tu logo.',
  },
];

export default function HomePage({ products, categories, favorites, toggleFavorite, addToCart }: HomePageProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showPhysicalCatalog] = useState(true);
  const [catalogSearch, setCatalogSearch] = useState('');
  const [selectedPhysicalCat, setSelectedPhysicalCat] = useState('all');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [priceTab, setPriceTab] = useState('webs');
  const cartCount = useCartStore((s) => s.totalItems());

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const frontY = useTransform(scrollYProgress, [0, 1], [0, -90]);
  const backY = useTransform(scrollYProgress, [0, 1], [0, -30]);

  // Catálogo de impresión: sin páginas web (ya están en toda la portada) y con nombres que entiende el cliente.
  const normCat = (t: string) => (t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const esWeb = (c: any) => /pagina|web|app/.test(normCat(c?.name)) || /pagina|web|app/.test(normCat(c?.id));
  const catalogCats = useMemo(
    () =>
      categories
        .filter((c) => !esWeb(c))
        .map((c) => (normCat(c.name) === 'empresarial' ? { ...c, name: 'Lonas y vinil' } : c)),
    [categories]
  );
  const webCatIds = useMemo(
    () => categories.filter(esWeb).flatMap((c) => [normCat(c.id), normCat(c.name)]),
    [categories]
  );

  const filteredPhysicalProducts = useMemo(() => {
    let list = products.filter((p) => !webCatIds.includes(normCat(p.category)));
    if (selectedPhysicalCat !== 'all') {
      list = list.filter((p) => p.category?.toLowerCase() === selectedPhysicalCat.toLowerCase());
    }
    if (catalogSearch.trim() !== '') {
      const norm = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const q = norm(catalogSearch);
      list = list.filter((p) => norm(p.name || '').includes(q) || norm(p.description || '').includes(q));
    }
    return list;
  }, [products, webCatIds, selectedPhysicalCat, catalogSearch]);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  React.useEffect(() => {
    const raw = window.location.hash || window.location.pathname;
    const cleanId = raw.replace(/^#\/?/, '').replace(/\/$/, '').toLowerCase();
    const map: Record<string, string> = { preguntas: 'faq', impresion: 'taller', dtf: 'taller' };
    if (['apps', 'aplicaciones', 'menus', 'webs', 'tarjetas', 'invitaciones', 'taller', 'videos', 'impresion', 'dtf', 'faq', 'preguntas', 'precios', 'servicios'].includes(cleanId)) {
      setTimeout(() => document.getElementById(map[cleanId] ?? cleanId)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 400);
    }
  }, []);

  const navItems: [string, string][] = [
    ['Servicios', 'servicios'],
    ['Aplicaciones', 'aplicaciones'],
    ['Videos', 'videos'],
    ['Impresión DTF', 'taller'],
    ['Precios', 'precios'],
    ['Preguntas', 'faq'],
  ];

  const tab = PRECIOS.find((t) => t.id === priceTab)!;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-white text-[#1A1C1C] font-body selection:bg-secondary/20 selection:text-primary">
        {/* ── Encabezado ─────────────────────────────────────────── */}
        <header className="fixed top-0 inset-x-0 z-50 bg-[#06103D]/95 backdrop-blur-xl border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-[72px] flex items-center justify-between gap-4">
            <a href="#/" className="flex items-center gap-2.5 shrink-0" aria-label="Imagine & Stamp, inicio">
              <img src={logo} alt="" className="h-11 w-11 sm:h-12 sm:w-12 rounded-full bg-white p-1 object-contain" />
              <span className="font-headline font-extrabold text-[17px] text-white tracking-tight leading-none">
                Imagine <span className="text-secondary">&amp;</span> Stamp
              </span>
            </a>

            <nav className="hidden lg:flex items-center gap-5 xl:gap-7" aria-label="Secciones">
              {navItems.map(([label, id]) => (
                <button key={id} onClick={() => scrollToSection(id)} className="text-sm font-semibold text-white/85 hover:text-white transition-colors duration-200">
                  {label}
                </button>
              ))}
              <a href="#/demos" className="text-sm font-semibold text-white/85 hover:text-white transition-colors duration-200">
                Demos
              </a>
            </nav>

            <div className="flex items-center gap-2.5">
              <a
                href={whatsappLink('Hola René, vengo de la página de Imagine & Stamp y quiero cotizar un proyecto')}
                target="_blank"
                rel="noreferrer"
                onClick={() => trackMetaEvent('Contact')}
                className="hidden sm:inline-flex items-center gap-2 bg-secondary hover:bg-[#FFA333] text-[#1B0D00] px-4 py-2.5 rounded-full text-sm font-bold transition-colors duration-200"
              >
                <MessageCircle size={16} />
                Cotizar
              </a>
              {cartCount > 0 && <CartButton />}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden w-11 h-11 rounded-full hover:bg-white/10 flex items-center justify-center text-white"
                aria-label="Abrir menú"
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: EASE }}
                className="lg:hidden border-t border-white/10 bg-[#06103D] px-4 pt-2 pb-5"
              >
                {navItems.map(([label, id]) => (
                  <button key={id} onClick={() => scrollToSection(id)} className="w-full text-left py-3.5 px-2 text-base font-semibold text-white border-b border-white/10">
                    {label}
                  </button>
                ))}
                <a href="#/demos" onClick={() => setMobileMenuOpen(false)} className="block py-3.5 px-2 text-base font-semibold text-white border-b border-white/10">
                  Demos en vivo
                </a>
                <a
                  href={whatsappLink('Hola René, quiero cotizar un proyecto con Imagine & Stamp')}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => trackMetaEvent('Contact')}
                  className="mt-4 w-full py-3.5 bg-secondary text-[#1B0D00] rounded-full font-bold text-sm flex items-center justify-center gap-2"
                >
                  <MessageCircle size={18} />
                  Escríbenos por WhatsApp
                </a>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        <main className="pt-16 sm:pt-[72px]">
          {/* ── Hero ─────────────────────────────────────────────── */}
          <section ref={heroRef} className="relative overflow-hidden text-white" style={LUCES}>
            <div className="max-w-7xl mx-auto px-5 sm:px-6 pt-10 sm:pt-16 pb-14 sm:pb-20 grid lg:grid-cols-[1.05fr_0.95fr] gap-10 lg:gap-8 items-center">
              <div>
                <motion.h1
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, ease: EASE }}
                  className="font-headline font-extrabold tracking-[-0.04em] leading-[0.96] text-[3.3rem] sm:text-7xl xl:text-[5.4rem]"
                >
                  Hacemos que tu negocio <span className="text-[#FFA52E]">se vea</span> y <span className="text-[#3CF07F]">venda.</span>
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, ease: EASE, delay: 0.08 }}
                  className="mt-6 text-lg sm:text-xl text-[#E3E8FF] leading-relaxed max-w-xl"
                >
                  Páginas web, aplicaciones, menús digitales, videos e impresión DTF. Todo con la misma persona, sin mensualidades obligatorias y directo por WhatsApp.
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, ease: EASE, delay: 0.14 }}
                  className="mt-8 flex flex-col sm:flex-row gap-3"
                >
                  <a href="#/demos" className="group inline-flex items-center justify-center gap-2 bg-secondary hover:bg-[#FFA333] text-[#1B0D00] px-7 py-4 rounded-full font-bold text-base shadow-[0_10px_40px_#FF8C0073] transition-colors duration-200">
                    Prueba un demo en tu celular
                    <ArrowRight size={18} className="transition-transform duration-200 group-hover:translate-x-0.5" />
                  </a>
                  <a
                    href={whatsappLink('Hola René, vengo de la página y quiero saber cómo funcionaría para mi negocio')}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => trackMetaEvent('Contact')}
                    className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full font-bold text-base bg-[#25D366] hover:bg-[#4BE584] text-[#032510] transition-colors duration-200"
                  >
                    <MessageCircle size={18} />
                    Escríbenos
                  </a>
                </motion.div>

                <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[15px] font-semibold">
                  {['Un solo pago', 'Sin comisión por pedido', 'Ves tu demo antes de pagar'].map((t) => (
                    <li key={t} className="flex items-center gap-2">
                      <Check size={17} className="text-[#3CF07F]" strokeWidth={3} />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Celulares con demos reales */}
              <div className="relative h-[540px] sm:h-[640px] w-full max-w-[540px] mx-auto">
                <motion.div style={{ y: backY }} className="absolute left-[2%] right-[2%] top-3 sm:top-0">
                  <div className="rotate-[2deg] rounded-xl overflow-hidden border-[5px] border-[#0B1B2E] ring-1 ring-white/30 shadow-2xl">
                    <img src="/img-demos/web-gym-desktop.webp" alt="Página web de gimnasio en computadora" className="w-full h-auto" />
                  </div>
                </motion.div>
                <motion.div style={{ y: backY }} className="absolute right-0 top-[165px] sm:top-[190px] w-[165px] sm:w-[222px]">
                  <div className="rotate-[7deg]">
                    <Phone src="/img-demos/video-3d.webp" alt="Video con personaje animado 3D" />
                  </div>
                </motion.div>
                <motion.div style={{ y: frontY }} className="absolute left-3 sm:left-10 top-[130px] sm:top-[125px] w-[188px] sm:w-[246px]">
                  <div className="-rotate-[6deg]">
                    <Phone alt="Demo de menú digital de taquería">
                      <img src="/img-demos/demo-taqueria-full.webp" alt="Menú digital de taquería desplazándose" className="phone-autoscroll w-full h-auto" />
                    </Phone>
                  </div>
                </motion.div>
                <img src="/img-demos/dtf-mariposa.webp" alt="Diseño de mariposa para impresión DTF" className="flota absolute left-[36%] sm:left-[40%] -bottom-2 sm:bottom-0 w-36 sm:w-48 drop-shadow-[0_14px_18px_rgba(0,0,0,0.6)]" />

                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4, ease: EASE, delay: 0.9 }}
                  className="absolute -left-2 sm:-left-4 top-[350px] sm:top-[390px] rounded-[20px] rounded-bl-[4px] bg-[#25D366] text-[#032510] px-4 py-3 shadow-2xl"
                >
                  <p className="font-headline font-extrabold text-base sm:text-lg leading-tight">¡Nuevo pedido!</p>
                  <p className="text-sm font-medium">2 pastor + 1 horchata · $88</p>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4, ease: EASE, delay: 1.3 }}
                  className="absolute right-0 top-[118px] sm:top-[130px] rounded-[20px] rounded-br-[4px] bg-[#FFB02E] text-[#241300] px-4 py-3 shadow-2xl"
                >
                  <p className="font-headline font-extrabold text-base sm:text-lg leading-tight">Cita agendada</p>
                  <p className="text-sm font-medium">Mañana 17:30</p>
                </motion.div>
              </div>
            </div>

            <div className="bg-[#FFB02E] text-[#241300]">
              <div className="max-w-7xl mx-auto px-5 sm:px-6 py-5 flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-6 text-base">
                <span className="shrink-0 font-medium">En uso hoy:</span>
                <div className="flex flex-wrap gap-x-7 gap-y-1 font-headline font-extrabold">
                  <a href="https://takeros-cdmx.imagineandstamp.site" target="_blank" rel="noreferrer" className="hover:underline">Takero's CDMX</a>
                  <a href="https://candymar.imagineandstamp.site" target="_blank" rel="noreferrer" className="hover:underline">Candymar Seafood &amp; Grill</a>
                  <span>Conocimiento de la Montaña · Izta-Popo</span>
                </div>
              </div>
            </div>
          </section>

          {/* ── Servicios: cada uno con su color ───────────────────── */}
          <section id="servicios" className="scroll-mt-20 max-w-7xl mx-auto px-5 sm:px-6 py-16 sm:py-24">
            <Reveal className="mb-9 sm:mb-12">
              <h2 className="font-headline font-extrabold text-[2.6rem] sm:text-6xl tracking-[-0.035em] leading-[1] text-[#06103D]">¿Qué necesita tu negocio?</h2>
            </Reveal>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              <Reveal className="col-span-2 lg:row-span-2">
                <article id="webs" className="scroll-mt-24 h-full flex flex-col rounded-[28px] text-white overflow-hidden p-7 pb-0 sm:p-10 sm:pb-0" style={{ background: COLOR.webs }}>
                  <h3 className="font-headline font-extrabold text-4xl sm:text-6xl leading-[1] tracking-[-0.03em]">Páginas web que trabajan por ti</h3>
                  <p className="mt-4 text-[17px] sm:text-lg leading-relaxed max-w-md">
                    Que te encuentren en Google, vean lo que haces y te escriban. Con hospedaje, dominio y correos el primer año.
                  </p>
                  <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
                    <p className="font-headline font-extrabold text-3xl"><span className="text-base font-semibold">Desde</span> $1,450</p>
                    <a href="/paginas-web/" className="inline-flex items-center gap-1.5 rounded-full bg-white text-[#023A9C] px-5 py-2.5 text-[15px] font-bold hover:bg-[#DCE8FF] transition-colors">
                      Ver páginas web <ArrowUpRight size={16} />
                    </a>
                  </div>
                  <div className="relative flex-1 min-h-[230px] sm:min-h-[400px] mt-9 -mx-7 sm:-mx-10">
                    <div className="absolute left-[7%] top-0 w-[88%] -rotate-[3deg] rounded-xl overflow-hidden border-[6px] border-[#0B1B2E] ring-1 ring-white/30 shadow-2xl">
                      <img src="/img-demos/web-gym-desktop.webp" alt="Página web de gimnasio" loading="lazy" className="w-full" />
                    </div>
                    <div className="absolute right-[6%] top-16 sm:top-24 w-[27%] rotate-[5deg]">
                      <Phone src="/img-demos/demo-gym.webp" alt="La misma página en celular" />
                    </div>
                  </div>
                </article>
              </Reveal>

              {[
                { id: 'menus', title: 'Menú digital', text: 'El pedido llega ordenado a tu WhatsApp.', price: '$1,650 un solo pago', img: '/img-demos/demo-taqueria.webp', href: '/menu-digital/' },
                { id: 'apps-negocio', color: 'aplicaciones', title: 'Aplicaciones para tu negocio', text: 'Se abren con un link, sin tiendas de apps.', price: 'Desde $1,450', img: '/img-demos/demo-gym-rutinas.webp', href: '/aplicaciones-para-negocios/' },
                { id: 'apps', title: 'Agenda de citas', text: 'Tu cliente elige servicio, día y hora.', price: 'Desde $1,450', img: '/img-demos/demo-barberia.webp', href: '/agenda-de-citas/' },
                { id: 'video-negocio', color: 'videos', title: 'Videos para tu negocio', text: 'Para Reels, TikTok y anuncios.', price: 'Cotización', img: '/img-demos/video-3d.webp', href: '/videos-para-negocios/' },
                { id: 'dtf-textil', color: 'textil', title: 'Impresión DTF textil', text: 'Para playeras, gorras y bolsas.', price: '$180 el pliego', img: '/img-demos/dtf-textil.webp', href: '#taller', suelto: true },
                { id: 'dtf-uv', color: 'impresion', title: 'Impresión DTF UV', text: 'Para termos, vasos y vidrio.', price: '$445 el pliego', img: '/img-demos/dtf-uv.webp', href: '#taller', suelto: true },
                { id: 'tarjetas', title: 'Tarjetas digitales', text: 'Servicios, mapa y contacto en un link.', price: 'Desde $450', img: '/img-demos/tarjeta-veterinaria.webp', href: '/tarjetas-digitales/' },
                { id: 'invitaciones', title: 'Invitaciones y video 3D', text: 'Para mandar por WhatsApp.', price: 'Desde $99', img: '/img-demos/videoinvitaciones.webp', href: '#/videoinvitaciones' },
              ].map((s, i) => (
                <Reveal key={s.id} delay={0.05 * i}>
                  <a href={s.href} id={s.id} onClick={s.href === '#taller' ? (e) => { e.preventDefault(); scrollToSection('taller'); } : undefined} className="group relative scroll-mt-24 flex flex-col h-full min-h-[310px] sm:min-h-[390px] rounded-[24px] sm:rounded-[28px] text-white overflow-hidden" style={{ background: COLOR[s.color ?? s.id] }}>
                    <div className="p-4 sm:p-6 pb-0">
                      <h3 className="font-headline font-extrabold text-[1.35rem] sm:text-[1.7rem] leading-[1.05] tracking-[-0.02em]">{s.title}</h3>
                      <p className="mt-2 text-sm sm:text-[15px] leading-snug">{s.text}</p>
                      <p className="mt-2 font-headline font-extrabold text-base sm:text-lg">{s.price}</p>
                    </div>
                    <div className="relative flex-1 min-h-[150px] mt-5 overflow-hidden">
                      {s.suelto ? (
                        <img src={s.img} alt={`Diseños para ${s.title}`} loading="lazy" className="absolute left-1/2 top-2 w-[88%] max-w-[270px] -translate-x-1/2 -rotate-[4deg] rounded-xl bg-white p-2.5 shadow-2xl transition-transform duration-300 ease-out group-hover:-translate-y-2" />
                      ) : (
                        <div className="absolute left-1/2 top-3 w-[66%] max-w-[190px] -translate-x-1/2 -rotate-[5deg] transition-transform duration-300 ease-out group-hover:-translate-y-2">
                          <Phone src={s.img} alt={s.title} />
                        </div>
                      )}
                    </div>
                  </a>
                </Reveal>
              ))}

              <Reveal className="col-span-2 lg:col-span-4">
                <a
                  href="/punto-de-venta/"
                  className="group rounded-[28px] bg-[#FFB02E] text-[#241300] p-7 sm:p-9 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                >
                  <div>
                    <h3 className="font-headline font-extrabold text-3xl sm:text-4xl leading-tight tracking-[-0.02em]">Punto de venta y sistemas a tu medida</h3>
                    <p className="mt-2 text-[17px]">Cobra, imprime tickets y controla tus productos. También catálogos con panel y varias sucursales.</p>
                  </div>
                  <span className="shrink-0 inline-flex items-center gap-2 font-bold text-lg">
                    Ver cómo funciona <ArrowRight size={20} className="transition-transform duration-200 group-hover:translate-x-1" />
                  </span>
                </a>
              </Reveal>
            </div>
          </section>

          {/* ── Aplicaciones ──────────────────────────────────────── */}
          <section id="aplicaciones" className="scroll-mt-16 text-white overflow-hidden" style={{ background: 'radial-gradient(700px 520px at 90% 15%, #00A3C7, transparent 70%), linear-gradient(140deg, #1E1B7A, #2B1070)' }}>
            <div className="max-w-7xl mx-auto px-5 sm:px-6 py-16 sm:py-24 grid lg:grid-cols-[1.05fr_0.95fr] gap-12 lg:gap-16 items-center">
              <Reveal>
                <h2 className="font-headline font-extrabold text-[2.6rem] sm:text-6xl tracking-[-0.035em] leading-[1]">También hacemos aplicaciones</h2>
                <p className="mt-5 text-lg sm:text-xl leading-relaxed max-w-xl">
                  Tus clientes la abren con un QR o un link y la guardan en su pantalla, sin descargar nada de una tienda. Toca una y pruébala:
                </p>
                <ul className="mt-7 grid grid-cols-2 gap-2.5 sm:gap-3 max-w-xl">
                  {[
                    ['Restaurantes', 'Pedidos a WhatsApp', '#/demo-taqueria'],
                    ['Barberías', 'Agenda de citas', '#/demo-barberia'],
                    ['Consultorios', 'Citas y servicios', '#/consultorio-dental'],
                    ['Gimnasios', 'Rutinas para socios', '#/demo-gym-rutinas'],
                    ['Lavanderías', 'Recolección y órdenes', '#/lavanderia'],
                    ['Tiendas', 'Catálogo de productos', '#/etiquetas-escolares'],
                  ].map(([t, d, href]) => (
                    <li key={t}>
                      <a href={href} className="group flex h-full items-center justify-between gap-2 rounded-2xl bg-white/15 hover:bg-white/25 px-4 py-3.5 transition-colors duration-200">
                        <span>
                          <span className="block font-headline font-extrabold text-[17px] sm:text-xl leading-tight">{t}</span>
                          <span className="block mt-0.5 text-sm sm:text-[15px] leading-snug">{d}</span>
                        </span>
                        <ArrowUpRight size={18} className="shrink-0 text-[#FFB02E]" />
                      </a>
                    </li>
                  ))}
                </ul>
                <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
                  <a
                    href={whatsappLink('Hola René, quiero cotizar una aplicación para mi negocio')}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => trackMetaEvent('Contact')}
                    className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full font-bold text-base bg-[#25D366] hover:bg-[#4BE584] text-[#032510] transition-colors duration-200"
                  >
                    <MessageCircle size={18} /> Cotizar mi aplicación
                  </a>
                  <p className="font-headline font-extrabold text-xl">Desde $1,450 <span className="block text-sm font-medium font-body">¿Otra idea? La cotizamos a tu medida.</span></p>
                </div>
              </Reveal>
              <div className="relative h-[430px] sm:h-[600px] w-full max-w-[520px] mx-auto">
                <div className="absolute left-0 top-16 sm:top-24 w-[40%] -rotate-[9deg]"><Phone src="/img-demos/lavanderia.webp" alt="App para lavandería" /></div>
                <div className="absolute right-0 top-16 sm:top-24 w-[40%] rotate-[9deg]"><Phone src="/img-demos/demo-gym-rutinas.webp" alt="App de rutinas para gimnasio" /></div>
                <div className="absolute left-1/2 -translate-x-1/2 top-0 w-[46%]"><Phone src="/img-demos/demo-barberia.webp" alt="App de citas para barbería" /></div>
              </div>
            </div>
          </section>

          {/* ── Videos para negocios ──────────────────────────────── */}
          <section id="videos" className="scroll-mt-16 text-white overflow-hidden" style={{ background: 'radial-gradient(650px 500px at 15% 20%, #FF7A00, transparent 70%), linear-gradient(140deg, #A8320A, #6B1238)' }}>
            <div className="max-w-7xl mx-auto px-5 sm:px-6 py-16 sm:py-24 grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
              <Reveal className="lg:order-2">
                <h2 className="font-headline font-extrabold text-[2.6rem] sm:text-6xl tracking-[-0.035em] leading-[1]">Videos que explican lo que vendes</h2>
                <p className="mt-5 text-lg sm:text-xl leading-relaxed max-w-lg">
                  Un personaje con tu logo, tu producto en pantalla o tu servicio paso a paso. Verticales y listos para Reels, TikTok y anuncios.
                </p>
                <div className="mt-8 flex flex-col sm:flex-row gap-3">
                  <a
                    href={whatsappLink('Hola René, quiero cotizar un video para mi negocio')}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => trackMetaEvent('Contact')}
                    className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full font-bold text-base bg-[#25D366] hover:bg-[#4BE584] text-[#032510] transition-colors duration-200"
                  >
                    <MessageCircle size={18} /> Cotizar mi video
                  </a>
                  <a href="#/demo-video" className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full font-bold text-base bg-white text-[#7C1D3F] hover:bg-[#FFE9DF] transition-colors duration-200">
                    Ver el ejemplo con voz <ArrowRight size={18} />
                  </a>
                </div>
              </Reveal>
              <div className="relative h-[470px] sm:h-[600px] w-full max-w-[480px] mx-auto">
                <div className="absolute left-1/2 -translate-x-1/2 top-0 w-[215px] sm:w-[275px] -rotate-[3deg]">
                  <Phone alt="Video con personaje animado 3D"><VideoEnVista src="/media/video-3d-portada.mp4" poster="/img-demos/video-3d.webp" /></Phone>
                </div>
                <img src="/img-demos/platillo-costra.webp" alt="" loading="lazy" className="flota absolute left-0 bottom-6 w-28 sm:w-36 aspect-square rounded-full object-cover border-4 border-white shadow-2xl" />
                <img src="/img-demos/platillo-costillas.webp" alt="" loading="lazy" className="flota flota-b absolute right-0 top-14 w-24 sm:w-32 aspect-square rounded-full object-cover border-4 border-white shadow-2xl" />
              </div>
            </div>
          </section>

          {/* ── Demos ─────────────────────────────────────────────── */}
          <section
            className="text-white py-16 sm:py-24 overflow-hidden"
            style={{ background: 'radial-gradient(700px 500px at 90% 100%, #C4128F99, transparent 70%), radial-gradient(800px 500px at 10% 0%, #5A22E8, transparent 75%), #1B0B52' }}
          >
            <div className="max-w-7xl mx-auto px-5 sm:px-6">
              <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
                <div className="max-w-xl">
                  <h2 className="font-headline font-extrabold text-[2.6rem] sm:text-6xl tracking-[-0.035em] leading-[1]">
                    Pruébalos antes de decidir
                  </h2>
                  <p className="mt-4 text-lg text-white/90">Son demos que funcionan de verdad. Ábrelos en tu celular, agrega al carrito, agenda una cita.</p>
                </div>
                <a href="#/demos" className="inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-base font-bold bg-secondary hover:bg-[#FFA333] text-[#1B0D00] transition-colors shrink-0 self-start sm:self-auto">
                  Ver todos los demos <ArrowRight size={18} />
                </a>
              </Reveal>
            </div>

            <div
              className="flex gap-5 overflow-x-auto snap-x snap-mandatory hide-scrollbar pt-3 pb-4"
              style={{ paddingInline: EDGE, scrollPaddingInline: EDGE }}
            >
              {SERVICIOS_DEMOS.map((d, i) => (
                <motion.a
                  key={d.img}
                  href={d.route}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, ease: EASE, delay: Math.min(i, 5) * 0.06 }}
                  className="group snap-start shrink-0 w-[200px] sm:w-[220px]"
                >
                  <Phone src={`/img-demos/${d.img}.webp`} alt={`Demo ${d.name}`} className="transition-transform duration-300 ease-out group-hover:-translate-y-2" />
                  <p className="mt-4 text-sm text-white/80">{d.giro}</p>
                  <p className="font-headline font-bold text-lg text-white group-hover:text-[#FFB02E] transition-colors">{d.name}</p>
                </motion.a>
              ))}
            </div>
          </section>

          {/* ── Cómo trabajamos ───────────────────────────────────── */}
          <section className="bg-[#FFB02E] text-[#241300] overflow-hidden">
            <div className="max-w-7xl mx-auto px-5 sm:px-6 py-16 sm:py-24">
              <Reveal>
                <h2 className="font-headline font-extrabold text-[2.6rem] sm:text-6xl tracking-[-0.035em] leading-[1]">De tu idea a tu negocio en 3 pasos</h2>
              </Reveal>
              <ol className="mt-10 sm:mt-14 grid md:grid-cols-3 gap-12 md:gap-8">
                {[
                  ['Nos mandas tu información', 'Por WhatsApp: lo que vendes, tu logo y tu número. Nada más.'],
                  ['Te mostramos tu demo', 'En páginas, menús y apps lo ves funcionando antes de pagar.'],
                  ['Te gusta y lo publicamos', 'Das el 50% de anticipo, hacemos los ajustes y te lo entregamos listo.'],
                ].map(([t, d], i) => (
                  <li key={t}>
                    <Reveal delay={i * 0.08}>
                      <div className="relative h-56 overflow-hidden rounded-[28px] mb-6" style={{ background: [COLOR.tarjetas, COLOR.apps, COLOR.menus][i] }}>
                        {i === 0 && (
                          <div className="p-5 space-y-2.5 text-[15px] font-medium" aria-hidden>
                            <p className="w-fit ml-auto rounded-2xl rounded-br-[4px] bg-[#D9FDD3] text-[#0B2B14] px-4 py-2.5">Hola, este es mi menú</p>
                            <img src="/img-demos/platillo-costra.webp" alt="" loading="lazy" className="ml-auto h-20 w-28 object-cover rounded-2xl rounded-br-[4px] border-4 border-[#D9FDD3]" />
                            <p className="w-fit rounded-2xl rounded-bl-[4px] bg-white text-[#1A1C1C] px-4 py-2.5">¡Recibido! Te preparo tu demo</p>
                          </div>
                        )}
                        {i === 1 && (
                          <div className="absolute left-1/2 -translate-x-1/2 top-7 w-[180px] rotate-[5deg]"><Phone src="/img-demos/demo-taqueria.webp" alt="Demo de menú en el celular" /></div>
                        )}
                        {i === 2 && (
                          <>
                            <div className="absolute left-[8%] top-9 w-[150px] -rotate-[6deg]"><Phone src="/img-demos/salon-unas.webp" alt="Demo de salón de uñas" /></div>
                            <div className="absolute right-[8%] top-16 w-[150px] rotate-[6deg]"><Phone src="/img-demos/lavanderia.webp" alt="Demo de lavandería" /></div>
                          </>
                        )}
                      </div>
                      <div className="flex gap-4">
                        <span className="font-headline font-extrabold text-7xl leading-[0.8] tracking-[-0.05em]">{i + 1}</span>
                        <div>
                          <h3 className="font-headline font-extrabold text-2xl leading-tight">{t}</h3>
                          <p className="mt-2 text-[17px] leading-relaxed">{d}</p>
                        </div>
                      </div>
                    </Reveal>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* ── Precios con pestañas ─────────────────────────────── */}
          <section id="precios" className="scroll-mt-20 bg-white py-16 sm:py-24">
            <div className="max-w-7xl mx-auto px-5 sm:px-6">
              <Reveal className="max-w-2xl">
                <h2 className="font-headline font-extrabold text-[2.6rem] sm:text-6xl tracking-[-0.035em] leading-[1] text-[#06103D]">Precios claros</h2>
                <p className="mt-4 text-lg text-primary/70">Un solo pago, sin mensualidades obligatorias. Precios en pesos mexicanos.</p>
              </Reveal>

              <div role="tablist" aria-label="Tipo de servicio" className="mt-10 flex gap-2 overflow-x-auto hide-scrollbar -mx-5 px-5 sm:mx-0 sm:px-0">
                {PRECIOS.map((t) => (
                  <button
                    key={t.id}
                    role="tab"
                    aria-selected={priceTab === t.id}
                    onClick={() => setPriceTab(t.id)}
                    style={priceTab === t.id ? { background: COLOR[t.id] } : undefined}
                    className={`shrink-0 px-5 py-2.5 rounded-full text-[15px] font-semibold transition-colors duration-200 ${
                      priceTab === t.id ? 'text-white' : 'bg-primary/[0.05] text-primary/70 hover:bg-primary/10'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={tab.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25, ease: EASE }}
                >
                  <p className="mt-6 text-primary/70 max-w-2xl">{tab.intro}</p>
                  <div className={`mt-8 grid gap-5 sm:grid-cols-2 ${tab.plans.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
                    {tab.plans.map((p) => (
                      <div
                        key={p.name}
                        className={`relative rounded-3xl p-7 flex flex-col ${p.featured ? 'text-white' : 'bg-[#F1F3FF] text-[#06103D]'}`}
                        style={p.featured ? { background: COLOR[tab.id] } : undefined}
                      >
                        {p.featured && (
                          <span className="self-start mb-3 rounded-full bg-[#FFB02E] text-[#241300] px-3 py-1 text-sm font-bold">{p.tag ?? 'El más pedido'}</span>
                        )}
                        <h3 className="font-headline font-bold text-lg">{p.name}</h3>
                        <p className="mt-3 font-headline font-extrabold text-5xl tracking-[-0.03em]">
                          {p.price}
                          {p.note && <span className={`block text-sm font-semibold tracking-normal mt-1.5 ${p.featured ? 'text-white/90' : 'text-primary/75'}`}>{p.note}</span>}
                        </p>
                        <ul className={`mt-6 mb-8 space-y-2.5 text-[15px] ${p.featured ? 'text-white' : 'text-primary/85'}`}>
                          {p.items.map((it) => (
                            <li key={it} className="flex gap-2.5"><Check size={17} className={`shrink-0 mt-0.5 ${p.featured ? 'text-[#FFD08A]' : 'text-[#0059E8]'}`} strokeWidth={3} />{it}</li>
                          ))}
                        </ul>
                        <a
                          href={whatsappLink(p.msg)}
                          target="_blank"
                          rel="noreferrer"
                          onClick={() => trackMetaEvent('Contact')}
                          className={`mt-auto inline-flex items-center justify-center gap-2 rounded-full py-3 font-bold text-[15px] transition-colors duration-200 ${
                            p.featured ? 'bg-secondary hover:bg-[#FFA333] text-[#1B0D00]' : 'bg-[#06103D] hover:bg-[#0059E8] text-white'
                          }`}
                        >
                          Lo quiero <ArrowRight size={16} />
                        </a>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </section>

          {/* ── Taller ────────────────────────────────────────────── */}
          <section id="taller" className="scroll-mt-20 text-white overflow-hidden" style={{ background: 'radial-gradient(700px 500px at 95% 5%, #00A3C7, transparent 70%), linear-gradient(160deg, #0059E8, #023A9C)' }}>
            <div className="max-w-7xl mx-auto px-5 sm:px-6 py-16 sm:py-24">
            <Reveal className="mb-9 sm:mb-12">
              <h2 className="font-headline font-extrabold text-[2.6rem] sm:text-6xl tracking-[-0.035em] leading-[1]">Impresión DTF textil y DTF UV</h2>
              <p className="mt-4 text-lg sm:text-xl max-w-2xl leading-relaxed">Para tu negocio o para vender tus propios productos. Pliegos de 58 × 100 cm con todos los diseños que quepan. El envío se cobra aparte.</p>
            </Reveal>
            <div className="grid md:grid-cols-2 gap-4 sm:gap-5 mb-14 sm:mb-20">
              {[
                { t: 'DTF textil', p: '$180', d: 'Playeras, sudaderas, gorras y bolsas. Se fija con plancha de calor.', img: '/img-demos/dtf-textil.webp', c: COLOR.textil, m: 'Hola René, quiero cotizar impresión DTF textil' },
                { t: 'DTF UV', p: '$445', d: 'Termos, vasos, vidrio y acrílico. Se pega a mano, sin calor.', img: '/img-demos/dtf-uv.webp', c: COLOR.invitaciones, m: 'Hola René, quiero cotizar impresión DTF UV' },
              ].map((x) => (
                <Reveal key={x.t}>
                  <div className="h-full rounded-[28px] overflow-hidden p-6 sm:p-9 flex flex-col" style={{ background: x.c }}>
                    <img src={x.img} alt={`Diseños de muestra para ${x.t}`} loading="lazy" className="h-60 sm:h-80 w-full object-contain rounded-2xl bg-white p-4 sm:p-6" />
                    <div className="mt-7 flex items-end justify-between gap-4">
                      <h3 className="font-headline font-extrabold text-3xl sm:text-4xl tracking-[-0.03em]">{x.t}</h3>
                      <p className="font-headline font-extrabold text-3xl sm:text-4xl tracking-[-0.03em] text-right leading-none">{x.p}<span className="block mt-1.5 text-sm font-semibold tracking-normal">por pliego</span></p>
                    </div>
                    <p className="mt-2 mb-6 text-[17px] leading-relaxed">{x.d}</p>
                    <a href={whatsappLink(x.m)} target="_blank" rel="noreferrer" onClick={() => trackMetaEvent('Contact')} className="mt-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full font-bold text-base bg-secondary hover:bg-[#FFA333] text-[#1B0D00] transition-colors duration-200">
                      Pedir {x.t} <ArrowRight size={17} />
                    </a>
                  </div>
                </Reveal>
              ))}
            </div>
            <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
              <Reveal>
                <div className="rounded-[28px] overflow-hidden aspect-[4/3] border-[6px] border-white -rotate-2 shadow-2xl">
                  <img src={TALLER_IMG} alt="Taller de Imagine & Stamp con plancha de sublimación, vinil y playeras" loading="lazy" className="w-full h-full object-cover" />
                </div>
              </Reveal>
              <Reveal delay={0.08}>
                <h2 className="font-headline font-extrabold text-[2.6rem] sm:text-6xl tracking-[-0.035em] leading-[1]">
                  Y tus productos con tu logo
                </h2>
                <p className="mt-5 text-lg text-white leading-relaxed">
                  Playeras para tu equipo, stickers QR para tus mesas y displays para tu barra, ya terminados.
                </p>
                <ul className="mt-7 grid sm:grid-cols-2 gap-x-6 gap-y-3 text-[16px] font-medium">
                  {['Stickers QR para mesa, contra agua y grasa', 'Displays de acrílico para barra', 'Playeras y mandiles con tu logo', 'Etiquetas escolares'].map((t) => (
                    <li key={t} className="flex gap-2.5"><Check size={18} className="text-[#FFB02E] shrink-0 mt-0.5" strokeWidth={2.5} />{t}</li>
                  ))}
                </ul>
                <div className="mt-9 flex flex-col sm:flex-row gap-3">
                  <a
                    href={whatsappLink('Hola René, quiero cotizar stickers QR, displays o playeras')}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full font-bold text-[15px] bg-secondary hover:bg-[#FFA333] text-[#1B0D00] transition-colors duration-200"
                  >
                    Cotizar impresión
                  </a>
                </div>
              </Reveal>
            </div>

            <AnimatePresence>
              {showPhysicalCatalog && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.35, ease: EASE }}
                  className="overflow-hidden"
                >
                  <div className="mt-14 bg-white text-[#1A1C1C] rounded-[28px] p-6 sm:p-10 border border-primary/[0.08]">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                      <h3 className="font-headline font-extrabold text-2xl text-primary">Catálogo de artículos</h3>
                      <div className="relative w-full md:w-72">
                        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-primary/40" />
                        <input
                          type="text"
                          value={catalogSearch}
                          onChange={(e) => setCatalogSearch(e.target.value)}
                          placeholder="Buscar playeras, tazas, stickers..."
                          aria-label="Buscar en el catálogo"
                          className="w-full pl-10 pr-4 py-3 rounded-full bg-primary/[0.04] text-sm border border-primary/10 focus:outline-none focus:border-secondary"
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar pb-4 mb-4">
                      {catalogCats.map((cat) => (
                        <button
                          key={cat.id}
                          onClick={() => setSelectedPhysicalCat(cat.id)}
                          className={`px-4 py-2 rounded-full text-sm font-semibold shrink-0 transition-colors ${
                            selectedPhysicalCat === cat.id ? 'bg-[#0059E8] text-white' : 'bg-primary/[0.05] text-primary/70 hover:bg-primary/10'
                          }`}
                        >
                          {cat.name}
                        </button>
                      ))}
                    </div>
                    {filteredPhysicalProducts.length > 0 ? (
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                        {filteredPhysicalProducts.slice(0, 12).map((prod) => (
                          <div key={prod.id} className="bg-[#F1F3FF] rounded-2xl p-3 flex flex-col justify-between group">
                            <div className="relative aspect-square rounded-xl overflow-hidden mb-3 bg-white">
                              <img src={prod.image} alt={prod.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                              <button
                                onClick={() => toggleFavorite(prod.id)}
                                aria-label="Guardar en favoritos"
                                className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/90 flex items-center justify-center text-secondary shadow-sm"
                              >
                                <Heart size={16} fill={favorites.includes(prod.id) ? 'currentColor' : 'none'} />
                              </button>
                            </div>
                            <h4 className="font-headline font-bold text-sm text-primary truncate">{prod.name}</h4>
                            <p className="text-sm text-primary/75 line-clamp-1 mb-3">{prod.description}</p>
                            <div className="flex items-center justify-between mt-auto">
                              <span className="font-headline font-extrabold text-sm text-primary">${prod.price} MXN</span>
                              <button onClick={() => addToCart(prod)} className="p-2 rounded-lg bg-secondary hover:bg-[#FFA333] text-[#1B0D00] transition-colors" aria-label={`Agregar ${prod.name} al carrito`}>
                                <Plus size={14} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-center py-12 text-primary/50 text-sm">No encontramos artículos con esa búsqueda.</p>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            </div>
          </section>

          {/* ── Preguntas frecuentes ──────────────────────────────── */}
          <section id="faq" className="scroll-mt-20 bg-[#F3EDFF] py-16 sm:py-24">
            <div className="max-w-7xl mx-auto px-5 sm:px-6 grid lg:grid-cols-[0.8fr_1.2fr] gap-10 lg:gap-16">
              <Reveal>
                <h2 className="font-headline font-extrabold text-[2.6rem] sm:text-6xl tracking-[-0.035em] leading-[1] text-[#2A0E73]">Preguntas frecuentes</h2>
                <p className="mt-4 text-lg text-[#2A0E73]">¿Te quedó otra duda? Escríbenos y te contesta una persona, no un robot.</p>
                <a
                  href={whatsappLink('Hola René, tengo una duda sobre sus servicios')}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#25D366] hover:bg-[#4BE584] text-[#032510] px-6 py-3.5 font-bold transition-colors"
                >
                  Preguntar por WhatsApp <ArrowRight size={18} />
                </a>
              </Reveal>
              <div className="space-y-3">
                {FAQS.map((f, i) => {
                  const open = openFaqIndex === i;
                  return (
                    <div key={f.q} className={`rounded-3xl px-5 sm:px-7 transition-colors duration-200 ${open ? 'text-white' : 'bg-white text-[#2A0E73]'}`} style={open ? { background: COLOR.apps } : undefined}>
                      <button
                        onClick={() => setOpenFaqIndex(open ? null : i)}
                        aria-expanded={open}
                        className="w-full text-left py-5 flex items-center justify-between gap-6 font-headline font-bold text-lg"
                      >
                        {f.q}
                        <ChevronDown size={20} className={`shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
                      </button>
                      <AnimatePresence initial={false}>
                        {open && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25, ease: EASE }}
                            className="overflow-hidden"
                          >
                            <p className="pb-6 text-[17px] text-white leading-relaxed max-w-2xl">{f.a}</p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* ── Cierre ────────────────────────────────────────────── */}
          <section className="text-white overflow-hidden" style={LUCES}>
            <div className="max-w-7xl mx-auto px-5 sm:px-6 pt-16 sm:pt-24 pb-10">
              <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-12 items-center">
                <Reveal>
                  <h2 className="font-headline font-extrabold text-[3.3rem] sm:text-7xl tracking-[-0.04em] leading-[0.96]">
                    Platícanos de tu <span className="text-[#FFA52E]">negocio.</span>
                  </h2>
                  <p className="mt-6 text-lg sm:text-xl text-[#E3E8FF] max-w-xl leading-relaxed">
                    Cuéntanos qué vendes y en menos de 3 días te mostramos cómo se vería funcionando en tu celular.
                  </p>
                  <a
                    href={whatsappLink('Hola René, me gustaría platicar sobre un proyecto para mi negocio')}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => trackMetaEvent('Contact')}
                    className="mt-8 inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#4BE584] text-[#032510] px-8 py-4 rounded-full font-bold text-lg transition-colors duration-200"
                  >
                    <MessageCircle size={20} />
                    Escribir al 56 5046 9993
                  </a>
                  <p className="mt-4 text-[15px] text-white/85">Lunes a viernes 9:00 a 18:00 · Sábado 10:00 a 14:00</p>
                </Reveal>
                <div className="relative h-[330px] sm:h-[400px] w-full max-w-[520px] mx-auto overflow-hidden">
                  <div className="absolute left-[5%] top-20 w-[34%] -rotate-[8deg]"><Phone src="/img-demos/consultorio-dental.webp" alt="Demo de consultorio dental" /></div>
                  <div className="absolute right-[5%] top-20 w-[34%] rotate-[8deg]"><Phone src="/img-demos/demo-gym.webp" alt="Demo de gimnasio" /></div>
                  <div className="absolute left-1/2 -translate-x-1/2 top-3 w-[40%]"><Phone src="/img-demos/demo-taqueria.webp" alt="Demo de taquería" /></div>
                </div>
              </div>

            <nav aria-label="Servicios" className="pt-8 border-t border-white/25 flex flex-wrap gap-x-8 gap-y-3 lg:justify-center text-[15px] font-semibold text-white/90">
              {[
                ['Páginas web', '/paginas-web/'],
                ['Apps para negocios', '/aplicaciones-para-negocios/'],
                ['Menús digitales QR', '/menu-digital/'],
                ['Agenda de citas', '/agenda-de-citas/'],
                ['Punto de venta', '/punto-de-venta/'],
                ['Tarjetas digitales', '/tarjetas-digitales/'],
                ['Invitaciones digitales', '/invitaciones-digitales/'],
                ['Videos para negocios', '/videos-para-negocios/'],
                ['Hosting y dominio', '/hosting-y-dominio/'],
              ].map(([label, href]) => (
                <a key={href} href={href} className="hover:text-[#FFB02E] transition-colors">{label}</a>
              ))}
            </nav>
            </div>
          </section>
        </main>

        <GlobalFooter description="Menús digitales, agendas de citas, páginas web y videos para negocios locales. Pedidos y citas directo a tu WhatsApp, por un solo pago y sin comisiones." />
      </div>
    </MotionConfig>
  );
}
