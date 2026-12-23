import React, { useState, useMemo, useRef } from 'react';
import { motion, AnimatePresence, MotionConfig, useScroll, useTransform } from 'motion/react';
import {
  MessageCircle, ArrowRight, ArrowUpRight, Check, ChevronDown, Search, Plus, X,
  Heart, Menu
} from 'lucide-react';
import logo from '../logo.webp';
import { CartButton } from '../components/common/CartButton';
import { GlobalFooter } from '../components/common/GlobalFooter';
import { trackMetaEvent } from '../utils/metaPixel';
import { useCartStore } from '../store/useCartStore';
import { Product } from '../data/products';

/*
  Portada de Imagine & Stamp (rediseño 2026-12-22).
  Sigue docs/memoria/estandar-calidad.md: mostrar antes que contar (capturas reales
  de los demos), un solo color de acción (naranja), ritmo distinto en cada sección,
  movimiento medido (ease-out 0.55 s, respeta "reducir movimiento") y precios en
  un solo bloque con pestañas.
*/

interface HomePageProps {
  products: Product[];
  categories: any[];
  favorites: (string | number)[];
  toggleFavorite: (id: string | number) => void;
  addToCart: (product: Product) => void;
}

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
    <div className={`relative rounded-[2.2rem] bg-[#0B1B2E] p-[7px] shadow-[0_30px_60px_-20px_rgba(0,46,93,0.45)] ${className}`}>
      <div className="relative overflow-hidden rounded-[1.8rem] bg-white aspect-[9/19.5]">
        {children ?? <img src={src} alt={alt} loading="lazy" className="w-full h-full object-cover object-top" />}
      </div>
      <div className="absolute top-[11px] left-1/2 -translate-x-1/2 h-[18px] w-[34%] rounded-full bg-[#0B1B2E]" aria-hidden />
    </div>
  );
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

type Plan = { name: string; price: string; note?: string; items: string[]; featured?: boolean; msg: string };
const PRECIOS: { id: string; label: string; intro: string; plans: Plan[] }[] = [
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
      { name: 'Interactiva', price: '$99', items: ['Botones a WhatsApp y Google Maps', 'Hecha para el celular', 'Lista en 24 horas'], msg: 'Hola René, me interesa la invitación interactiva de $99' },
      { name: 'Video animado', price: '$399', featured: true, items: ['Video vertical HD', 'Con la foto del festejado', 'Música y efectos'], msg: 'Hola René, me interesa el video animado de $399' },
      { name: 'Historia cinemática', price: '$499', items: ['Historia en 3 actos', 'Animaciones del tema que elijas', 'Voz profesional mexicana'], msg: 'Hola René, me interesa la historia cinemática de $499' },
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
    a: 'Menús y tarjetas: de 24 a 48 horas después de recibir tu información. Agenda de citas: de 2 a 3 días. Páginas web: de 3 a 7 días hábiles, según las secciones.',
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
  const [priceTab, setPriceTab] = useState('menus');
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
    const map: Record<string, string> = { preguntas: 'faq', aplicaciones: 'apps' };
    if (['apps', 'aplicaciones', 'menus', 'webs', 'tarjetas', 'invitaciones', 'taller', 'faq', 'preguntas', 'precios', 'servicios'].includes(cleanId)) {
      setTimeout(() => document.getElementById(map[cleanId] ?? cleanId)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 400);
    }
  }, []);

  const navItems: [string, string][] = [
    ['Servicios', 'servicios'],
    ['Precios', 'precios'],
    ['Impresión', 'taller'],
    ['Preguntas', 'faq'],
  ];

  const tab = PRECIOS.find((t) => t.id === priceTab)!;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F9F7F2] text-[#1A1C1C] font-body selection:bg-secondary/20 selection:text-primary">
        {/* ── Encabezado ─────────────────────────────────────────── */}
        <header className="fixed top-0 inset-x-0 z-50 bg-[#F9F7F2]/85 backdrop-blur-xl border-b border-primary/[0.06]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-[72px] flex items-center justify-between gap-4">
            <a href="#/" className="flex items-center gap-2.5 shrink-0" aria-label="Imagine & Stamp, inicio">
              <img src={logo} alt="" className="h-10 w-10 rounded-xl bg-white p-1 border border-primary/10 object-contain" />
              <span className="font-headline font-extrabold text-[17px] text-primary tracking-tight leading-none">
                Imagine <span className="text-secondary">&amp;</span> Stamp
              </span>
            </a>

            <nav className="hidden lg:flex items-center gap-7" aria-label="Secciones">
              {navItems.map(([label, id]) => (
                <button key={id} onClick={() => scrollToSection(id)} className="text-sm font-semibold text-primary/70 hover:text-primary transition-colors duration-200">
                  {label}
                </button>
              ))}
              <a href="#/demos" className="text-sm font-semibold text-primary/70 hover:text-primary transition-colors duration-200">
                Demos
              </a>
            </nav>

            <div className="flex items-center gap-2.5">
              <a
                href={whatsappLink('Hola René, vengo de la página de Imagine & Stamp y quiero cotizar un proyecto')}
                target="_blank"
                rel="noreferrer"
                onClick={() => trackMetaEvent('Contact')}
                className="hidden sm:inline-flex items-center gap-2 bg-secondary hover:bg-[#E67E00] text-white px-4 py-2.5 rounded-full text-sm font-bold transition-colors duration-200"
              >
                <MessageCircle size={16} />
                Cotizar
              </a>
              {cartCount > 0 && <CartButton />}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden w-11 h-11 rounded-full hover:bg-primary/5 flex items-center justify-center text-primary"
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
                className="lg:hidden border-t border-primary/[0.06] bg-[#F9F7F2] px-4 pt-2 pb-5"
              >
                {navItems.map(([label, id]) => (
                  <button key={id} onClick={() => scrollToSection(id)} className="w-full text-left py-3.5 px-2 text-base font-semibold text-primary border-b border-primary/[0.06]">
                    {label}
                  </button>
                ))}
                <a href="#/demos" onClick={() => setMobileMenuOpen(false)} className="block py-3.5 px-2 text-base font-semibold text-primary border-b border-primary/[0.06]">
                  Demos en vivo
                </a>
                <a
                  href={whatsappLink('Hola René, quiero cotizar un proyecto con Imagine & Stamp')}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => trackMetaEvent('Contact')}
                  className="mt-4 w-full py-3.5 bg-secondary text-white rounded-full font-bold text-sm flex items-center justify-center gap-2"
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
          <section ref={heroRef} className="relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-5 sm:px-6 pt-12 sm:pt-20 pb-16 sm:pb-24 grid lg:grid-cols-[1.05fr_0.95fr] gap-12 lg:gap-8 items-center">
              <div>
                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease: EASE }}
                  className="flex items-center gap-2 text-sm font-semibold text-primary/60 mb-5"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-secondary" />
                  Estudio digital y taller en CDMX · Trabajamos para todo México
                </motion.p>

                <motion.h1
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: EASE, delay: 0.06 }}
                  className="font-headline font-extrabold text-primary tracking-[-0.03em] leading-[1.02] text-[2.6rem] sm:text-6xl lg:text-[4.4rem]"
                >
                  Tus clientes piden. <br className="hidden sm:block" />
                  <span className="text-secondary">Tú lo recibes en WhatsApp.</span>
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: EASE, delay: 0.12 }}
                  className="mt-6 text-lg sm:text-xl text-primary/75 leading-relaxed max-w-xl"
                >
                  Hacemos menús digitales, agendas de citas y páginas web para negocios locales.
                  Pagas una vez, sin comisión por pedido, y hablas directo con quien lo hace.
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: EASE, delay: 0.18 }}
                  className="mt-9 flex flex-col sm:flex-row gap-3"
                >
                  <a
                    href="#/demos"
                    className="group inline-flex items-center justify-center gap-2 bg-secondary hover:bg-[#E67E00] text-white px-7 py-4 rounded-full font-bold text-base transition-colors duration-200"
                  >
                    Prueba un demo en tu celular
                    <ArrowRight size={18} className="transition-transform duration-200 group-hover:translate-x-0.5" />
                  </a>
                  <a
                    href={whatsappLink('Hola René, vengo de la página y quiero saber cómo funcionaría para mi negocio')}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => trackMetaEvent('Contact')}
                    className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full font-bold text-base text-primary border border-primary/20 hover:border-primary/40 hover:bg-white transition-colors duration-200"
                  >
                    <MessageCircle size={18} className="text-[#25D366]" />
                    Escríbenos
                  </a>
                </motion.div>

                <motion.ul
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.6, delay: 0.3 }}
                  className="mt-9 flex flex-wrap gap-x-6 gap-y-2 text-[15px] text-primary/70"
                >
                  {['Un solo pago', '0% de comisión por pedido', 'Ves tu demo antes de pagar'].map((t) => (
                    <li key={t} className="flex items-center gap-2">
                      <Check size={16} className="text-secondary" strokeWidth={3} />
                      {t}
                    </li>
                  ))}
                </motion.ul>
              </div>

              {/* Celulares con demos reales */}
              <div className="relative h-[520px] sm:h-[600px] lg:h-[640px]">
                <motion.div style={{ y: backY }} className="absolute right-[2%] sm:right-[12%] lg:right-[2%] top-10 w-[190px] sm:w-[230px] rotate-[6deg] opacity-95">
                  <Phone src="/img-demos/demo-barberia.webp" alt="Demo de agenda de citas para barbería" />
                </motion.div>

                <motion.div
                  style={{ y: frontY }}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, ease: EASE, delay: 0.15 }}
                  className="absolute left-[4%] sm:left-[18%] lg:left-[8%] top-0 w-[230px] sm:w-[270px] -rotate-[3deg]"
                >
                  <Phone alt="Demo de menú digital de taquería">
                    <img
                      src="/img-demos/demo-taqueria-full.webp"
                      alt="Menú digital de taquería desplazándose"
                      className="phone-autoscroll w-full h-auto"
                    />
                  </Phone>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 16, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.5, ease: EASE, delay: 1.1 }}
                  className="absolute left-0 sm:left-[6%] lg:left-[-4%] bottom-6 sm:bottom-10 w-[250px] rounded-2xl bg-white shadow-[0_20px_40px_-15px_rgba(0,46,93,0.35)] border border-primary/[0.08] p-4"
                >
                  <div className="flex items-center gap-2.5 mb-2.5">
                    <span className="h-8 w-8 rounded-full bg-[#25D366] flex items-center justify-center">
                      <MessageCircle size={16} className="text-white" />
                    </span>
                    <div className="leading-tight">
                      <p className="text-[13px] font-bold text-primary">Pedido nuevo</p>
                      <p className="text-[11px] text-primary/50">Taquería El Trompo · demo</p>
                    </div>
                  </div>
                  <p className="text-[13px] text-primary/80 leading-snug">
                    2 × Taco al Pastor · $60<br />1 × Agua de Horchata · $28
                  </p>
                  <p className="mt-2 pt-2 border-t border-primary/[0.08] text-[13px] font-bold text-primary flex justify-between">
                    <span>Total</span><span>$88</span>
                  </p>
                </motion.div>
              </div>
            </div>

            <div className="border-y border-primary/[0.08] bg-white/50">
              <div className="max-w-7xl mx-auto px-5 sm:px-6 py-5 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6 text-[15px]">
                <span className="text-primary/50 shrink-0">En uso hoy:</span>
                <div className="flex flex-wrap gap-x-6 gap-y-1 font-headline font-bold text-primary/80">
                  <a href="https://takeros-cdmx.imagineandstamp.site" target="_blank" rel="noreferrer" className="hover:text-secondary transition-colors">Takero's CDMX</a>
                  <a href="https://candymar.imagineandstamp.site" target="_blank" rel="noreferrer" className="hover:text-secondary transition-colors">Candymar Seafood &amp; Grill</a>
                  <span>Conocimiento de la Montaña · Izta-Popo</span>
                </div>
              </div>
            </div>
          </section>

          {/* ── Servicios (mosaico) ───────────────────────────────── */}
          <section id="servicios" className="scroll-mt-20 max-w-7xl mx-auto px-5 sm:px-6 py-20 sm:py-28">
            <Reveal className="max-w-2xl mb-12">
              <h2 className="font-headline font-extrabold text-primary text-4xl sm:text-5xl tracking-[-0.02em] leading-[1.05]">
                Lo que hacemos
              </h2>
              <p className="mt-4 text-lg text-primary/70">Todo pensado para el celular de tu cliente y para que el pedido o la cita llegue a tu WhatsApp.</p>
            </Reveal>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {/* Menús: tarjeta grande */}
              <Reveal className="lg:col-span-2 lg:row-span-2">
                <article id="menus" className="scroll-mt-24 h-full rounded-[28px] bg-primary text-white overflow-hidden grid sm:grid-cols-2">
                  <div className="p-8 sm:p-10 flex flex-col">
                    <p className="text-sm font-semibold text-secondary">Lo que más nos piden</p>
                    <h3 className="mt-3 font-headline font-extrabold text-3xl sm:text-[2.5rem] leading-[1.05] tracking-[-0.02em]">
                      Menú digital con pedidos a WhatsApp
                    </h3>
                    <p className="mt-4 text-white/75 leading-relaxed">
                      Tu cliente escanea el QR, elige salsas y extras, y el pedido te llega ordenado. Sin pagar el 30% a las apps de reparto.
                    </p>
                    <ul className="mt-6 space-y-2.5 text-[15px] text-white/85">
                      {['Cambias precios sin volver a imprimir', 'Calcula el cambio o copia tu CLABE', 'Taquerías, pizzerías, cafeterías y más'].map((t) => (
                        <li key={t} className="flex gap-2.5"><Check size={18} className="text-secondary shrink-0 mt-0.5" />{t}</li>
                      ))}
                    </ul>
                    <div className="mt-auto pt-8 flex flex-wrap items-center gap-4">
                      <p className="font-headline font-extrabold text-3xl">$1,650 <span className="text-base font-semibold text-white/60">un solo pago</span></p>
                      <a href="/menu-digital/" className="inline-flex items-center gap-1.5 text-sm font-bold text-white hover:text-secondary transition-colors">
                        Ver detalles <ArrowUpRight size={16} />
                      </a>
                    </div>
                  </div>
                  <div className="relative min-h-[380px] sm:min-h-0 bg-gradient-to-br from-[#0A3A6E] to-[#001F3F]">
                    <div className="absolute left-[8%] top-10 w-[46%] -rotate-[4deg]">
                      <Phone src="/img-demos/demo-antojitos.webp" alt="Demo de menú de antojitos" />
                    </div>
                    <div className="absolute right-[6%] top-24 w-[46%] rotate-[5deg]">
                      <Phone src="/img-demos/demo-menu.webp" alt="Demo de menú de hamburguesas" />
                    </div>
                  </div>
                </article>
              </Reveal>

              {[
                { id: 'apps', title: 'Agenda de citas', text: 'Barberías, consultorios, salones y gimnasios. Tu cliente elige servicio, día y hora.', price: 'Desde $1,450', img: '/img-demos/demo-barberia.webp', href: '/agenda-de-citas/' },
                { id: 'webs', title: 'Páginas web', text: 'Rápidas, hechas para el celular y listas para que te encuentren en Google.', price: 'Desde $1,450', img: '/img-demos/web-gym-desktop.webp', href: '/paginas-web/', wide: true },
                { id: 'tarjetas', title: 'Tarjetas digitales', text: 'Tus servicios, precios, ubicación y contacto en un link o una tarjeta NFC.', price: 'Desde $450', img: '/img-demos/tarjeta-veterinaria.webp', href: '/tarjetas-digitales/' },
                { id: 'invitaciones', title: 'Invitaciones y video 3D', text: 'Para cumpleaños y fiestas, listas para mandar por WhatsApp.', price: 'Desde $99', img: '/img-demos/videoinvitaciones.webp', href: '#/videoinvitaciones' },
              ].map((s, i) => (
                <Reveal key={s.id} delay={0.05 * i}>
                  <a href={s.href} id={s.id} className="group scroll-mt-24 block h-full rounded-[28px] bg-white border border-primary/[0.08] overflow-hidden hover:shadow-[0_20px_40px_-20px_rgba(0,46,93,0.3)] transition-shadow duration-300">
                    <div className="relative h-48 bg-[#EEF1F5] overflow-hidden">
                      <img
                        src={s.img}
                        alt={s.title}
                        loading="lazy"
                        className={`absolute left-1/2 -translate-x-1/2 top-6 rounded-t-2xl shadow-lg object-cover object-top transition-transform duration-500 ease-out group-hover:-translate-y-1.5 ${s.wide ? 'w-[88%]' : 'w-[52%]'}`}
                      />
                    </div>
                    <div className="p-6">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-headline font-extrabold text-xl text-primary">{s.title}</h3>
                        <ArrowUpRight size={20} className="text-primary/30 group-hover:text-secondary transition-colors shrink-0" />
                      </div>
                      <p className="mt-2 text-[15px] text-primary/70 leading-relaxed">{s.text}</p>
                      <p className="mt-4 font-headline font-bold text-primary">{s.price}</p>
                    </div>
                  </a>
                </Reveal>
              ))}

              <Reveal delay={0.2}>
                <a
                  href={whatsappLink('Hola René, necesito algo a la medida para mi negocio')}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => trackMetaEvent('Contact')}
                  className="group h-full min-h-[260px] rounded-[28px] bg-secondary text-white p-7 flex flex-col justify-between"
                >
                  <div>
                    <h3 className="font-headline font-extrabold text-2xl leading-tight">¿Necesitas algo distinto?</h3>
                    <p className="mt-3 text-[15px] text-white/90 leading-relaxed">
                      Punto de venta para tu mostrador, catálogo con panel, varias sucursales o una app a tu medida.
                    </p>
                  </div>
                  <span className="mt-6 inline-flex items-center gap-2 font-bold">
                    Cotización según tu negocio <ArrowRight size={18} className="transition-transform duration-200 group-hover:translate-x-1" />
                  </span>
                </a>
              </Reveal>
            </div>
          </section>

          {/* ── Demos ─────────────────────────────────────────────── */}
          <section className="bg-[#0B1B2E] text-white py-20 sm:py-28 overflow-hidden">
            <div className="max-w-7xl mx-auto px-5 sm:px-6">
              <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
                <div className="max-w-xl">
                  <h2 className="font-headline font-extrabold text-4xl sm:text-5xl tracking-[-0.02em] leading-[1.05]">
                    Pruébalos antes de decidir
                  </h2>
                  <p className="mt-4 text-lg text-white/70">Son demos que funcionan de verdad. Ábrelos en tu celular, agrega al carrito, agenda una cita.</p>
                </div>
                <a href="#/demos" className="inline-flex items-center gap-2 text-base font-bold text-secondary hover:text-white transition-colors shrink-0">
                  Ver todos los demos <ArrowRight size={18} />
                </a>
              </Reveal>
            </div>

            <div
              className="flex gap-5 overflow-x-auto snap-x snap-mandatory hide-scrollbar pb-4"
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
                  <p className="mt-4 text-sm text-white/50">{d.giro}</p>
                  <p className="font-headline font-bold text-white group-hover:text-secondary transition-colors">{d.name}</p>
                </motion.a>
              ))}
            </div>
          </section>

          {/* ── Cómo trabajamos ───────────────────────────────────── */}
          <section className="max-w-7xl mx-auto px-5 sm:px-6 py-20 sm:py-28">
            <Reveal>
              <h2 className="font-headline font-extrabold text-primary text-4xl sm:text-5xl tracking-[-0.02em] leading-[1.05] max-w-2xl">
                Así trabajamos contigo
              </h2>
            </Reveal>
            <ol className="mt-12 grid md:grid-cols-3 gap-10 md:gap-8">
              {[
                ['Nos mandas tu información', 'Por WhatsApp: tu menú o lista de servicios, tu logo y tu número. Nada más.'],
                ['Te mostramos tu demo', 'En menos de 3 días lo ves funcionando en tu celular, con tus productos y tus precios.'],
                ['Te gusta y lo publicamos', 'Das el 50% de anticipo, hacemos los ajustes y te entregamos tu link y tu QR.'],
              ].map(([t, d], i) => (
                <Reveal key={t} delay={i * 0.08}>
                  <li className="border-t-2 border-primary pt-6">
                    <span className="font-headline font-extrabold text-6xl text-secondary/90 leading-none">{i + 1}</span>
                    <h3 className="mt-4 font-headline font-extrabold text-2xl text-primary">{t}</h3>
                    <p className="mt-2 text-[17px] text-primary/70 leading-relaxed">{d}</p>
                  </li>
                </Reveal>
              ))}
            </ol>
          </section>

          {/* ── Precios con pestañas ─────────────────────────────── */}
          <section id="precios" className="scroll-mt-20 bg-white border-y border-primary/[0.06] py-20 sm:py-28">
            <div className="max-w-7xl mx-auto px-5 sm:px-6">
              <Reveal className="max-w-2xl">
                <h2 className="font-headline font-extrabold text-primary text-4xl sm:text-5xl tracking-[-0.02em] leading-[1.05]">Precios claros</h2>
                <p className="mt-4 text-lg text-primary/70">Un solo pago, sin mensualidades obligatorias. Precios en pesos mexicanos.</p>
              </Reveal>

              <div role="tablist" aria-label="Tipo de servicio" className="mt-10 flex gap-2 overflow-x-auto hide-scrollbar -mx-5 px-5 sm:mx-0 sm:px-0">
                {PRECIOS.map((t) => (
                  <button
                    key={t.id}
                    role="tab"
                    aria-selected={priceTab === t.id}
                    onClick={() => setPriceTab(t.id)}
                    className={`shrink-0 px-5 py-2.5 rounded-full text-[15px] font-semibold transition-colors duration-200 ${
                      priceTab === t.id ? 'bg-primary text-white' : 'bg-primary/[0.05] text-primary/70 hover:bg-primary/10'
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
                        className={`relative rounded-3xl p-7 flex flex-col ${p.featured ? 'bg-primary text-white' : 'bg-[#F9F7F2] text-primary border border-primary/[0.08]'}`}
                      >
                        {p.featured && (
                          <span className="absolute top-6 right-6 text-xs font-bold text-secondary">El más pedido</span>
                        )}
                        <h3 className="font-headline font-bold text-lg">{p.name}</h3>
                        <p className="mt-3 font-headline font-extrabold text-4xl tracking-tight">
                          {p.price}
                          {p.note && <span className={`block text-sm font-semibold mt-1 ${p.featured ? 'text-white/60' : 'text-primary/50'}`}>{p.note}</span>}
                        </p>
                        <ul className={`mt-6 space-y-2.5 text-[15px] ${p.featured ? 'text-white/85' : 'text-primary/75'}`}>
                          {p.items.map((it) => (
                            <li key={it} className="flex gap-2.5"><Check size={17} className="text-secondary shrink-0 mt-0.5" strokeWidth={2.5} />{it}</li>
                          ))}
                        </ul>
                        <a
                          href={whatsappLink(p.msg)}
                          target="_blank"
                          rel="noreferrer"
                          onClick={() => trackMetaEvent('Contact')}
                          className={`mt-8 pt-0 inline-flex items-center justify-center gap-2 rounded-full py-3 font-bold text-[15px] transition-colors duration-200 ${
                            p.featured ? 'bg-secondary hover:bg-[#E67E00] text-white' : 'border border-primary/20 hover:border-secondary hover:text-secondary'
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
          <section id="taller" className="scroll-mt-20 max-w-7xl mx-auto px-5 sm:px-6 py-20 sm:py-28">
            <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
              <Reveal>
                <div className="rounded-[28px] overflow-hidden aspect-[4/3] bg-primary/5">
                  <img src={TALLER_IMG} alt="Taller de Imagine & Stamp con plancha de sublimación, vinil y playeras" loading="lazy" className="w-full h-full object-cover" />
                </div>
              </Reveal>
              <Reveal delay={0.08}>
                <p className="text-sm font-semibold text-secondary">Del celular a la mesa</p>
                <h2 className="mt-3 font-headline font-extrabold text-primary text-4xl sm:text-5xl tracking-[-0.02em] leading-[1.05]">
                  También lo imprimimos
                </h2>
                <p className="mt-5 text-lg text-primary/70 leading-relaxed">
                  Tenemos taller propio de sublimación, DTF y vinil. Tu QR no llega en un archivo: llega pegado en la mesa.
                </p>
                <ul className="mt-7 grid sm:grid-cols-2 gap-x-6 gap-y-3 text-[16px] text-primary/85">
                  {['Stickers QR para mesa, contra agua y grasa', 'Displays de acrílico para barra', 'Playeras y mandiles con tu logo', 'Etiquetas escolares'].map((t) => (
                    <li key={t} className="flex gap-2.5"><Check size={18} className="text-secondary shrink-0 mt-0.5" strokeWidth={2.5} />{t}</li>
                  ))}
                </ul>
                <div className="mt-9 flex flex-col sm:flex-row gap-3">
                  <a
                    href={whatsappLink('Hola René, quiero cotizar stickers QR, displays o playeras')}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full font-bold text-[15px] bg-secondary hover:bg-[#E67E00] text-white transition-colors duration-200"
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
                  <div className="mt-12 bg-white rounded-[28px] p-6 sm:p-10 border border-primary/[0.08]">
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
                            selectedPhysicalCat === cat.id ? 'bg-primary text-white' : 'bg-primary/[0.05] text-primary/70 hover:bg-primary/10'
                          }`}
                        >
                          {cat.name}
                        </button>
                      ))}
                    </div>
                    {filteredPhysicalProducts.length > 0 ? (
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                        {filteredPhysicalProducts.slice(0, 12).map((prod) => (
                          <div key={prod.id} className="bg-[#F9F7F2] rounded-2xl p-3 border border-primary/[0.08] flex flex-col justify-between group">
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
                            <p className="text-xs text-primary/60 line-clamp-1 mb-3">{prod.description}</p>
                            <div className="flex items-center justify-between mt-auto">
                              <span className="font-headline font-extrabold text-sm text-primary">${prod.price} MXN</span>
                              <button onClick={() => addToCart(prod)} className="p-2 rounded-lg bg-secondary hover:bg-[#E67E00] text-white transition-colors" aria-label={`Agregar ${prod.name} al carrito`}>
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
          </section>

          {/* ── Preguntas frecuentes ──────────────────────────────── */}
          <section id="faq" className="scroll-mt-20 bg-white border-y border-primary/[0.06] py-20 sm:py-28">
            <div className="max-w-7xl mx-auto px-5 sm:px-6 grid lg:grid-cols-[0.8fr_1.2fr] gap-10 lg:gap-16">
              <Reveal>
                <h2 className="font-headline font-extrabold text-primary text-4xl sm:text-5xl tracking-[-0.02em] leading-[1.05]">Preguntas frecuentes</h2>
                <p className="mt-4 text-lg text-primary/70">¿Te quedó otra duda? Escríbenos y te contesta una persona, no un robot.</p>
                <a
                  href={whatsappLink('Hola René, tengo una duda sobre sus servicios')}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-6 inline-flex items-center gap-2 font-bold text-secondary hover:text-primary transition-colors"
                >
                  Preguntar por WhatsApp <ArrowRight size={18} />
                </a>
              </Reveal>
              <div className="divide-y divide-primary/[0.08] border-y border-primary/[0.08]">
                {FAQS.map((f, i) => {
                  const open = openFaqIndex === i;
                  return (
                    <div key={f.q}>
                      <button
                        onClick={() => setOpenFaqIndex(open ? null : i)}
                        aria-expanded={open}
                        className="w-full text-left py-5 flex items-center justify-between gap-6 font-headline font-bold text-lg text-primary hover:text-secondary transition-colors duration-200"
                      >
                        {f.q}
                        <ChevronDown size={20} className={`shrink-0 text-primary/40 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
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
                            <p className="pb-6 text-[16px] text-primary/70 leading-relaxed max-w-2xl">{f.a}</p>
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
          <section className="max-w-7xl mx-auto px-5 sm:px-6 py-20 sm:py-28">
            <Reveal>
              <div className="rounded-[32px] bg-primary text-white px-7 py-14 sm:px-16 sm:py-20 grid lg:grid-cols-[1.3fr_0.7fr] gap-10 items-end">
                <div>
                  <h2 className="font-headline font-extrabold text-4xl sm:text-6xl tracking-[-0.03em] leading-[1.02]">
                    Platícanos de tu negocio.
                  </h2>
                  <p className="mt-5 text-lg text-white/75 max-w-xl">
                    Cuéntanos qué vendes y en menos de 3 días te mostramos cómo se vería funcionando en tu celular.
                  </p>
                </div>
                <div className="flex flex-col gap-3 lg:items-end">
                  <a
                    href={whatsappLink('Hola René, me gustaría platicar sobre un proyecto para mi negocio')}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => trackMetaEvent('Contact')}
                    className="inline-flex items-center justify-center gap-2 bg-secondary hover:bg-[#E67E00] text-white px-8 py-4 rounded-full font-bold text-base transition-colors duration-200"
                  >
                    <MessageCircle size={19} />
                    Escribir al 56 5046 9993
                  </a>
                  <span className="text-sm text-white/50">Lunes a viernes 9:00 a 18:00 · Sábado 10:00 a 14:00</span>
                </div>
              </div>
            </Reveal>

            <nav aria-label="Servicios" className="mt-12 flex flex-wrap gap-x-8 gap-y-3 justify-center text-[15px] font-semibold text-primary/60">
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
                <a key={href} href={href} className="hover:text-secondary transition-colors">{label}</a>
              ))}
            </nav>
          </section>
        </main>

        <GlobalFooter description="Menús digitales, agendas de citas, páginas web y videos para negocios locales. Pedidos y citas directo a tu WhatsApp, por un solo pago y sin comisiones." />
      </div>
    </MotionConfig>
  );
}
