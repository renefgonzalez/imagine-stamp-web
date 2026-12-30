import React, { useEffect, useMemo, useState } from 'react';
import { motion, MotionConfig } from 'motion/react';
import { ArrowLeft, ArrowUpRight, Check, Link2, MessageCircle, Search, Share2 } from 'lucide-react';
import logo from '../logo.webp';
import { LUCES } from '../utils/estiloVivo';

/*
  Catálogo de demos para compartir (#/demos y #/muestras).
  Liga para mandar por WhatsApp (con vista previa): https://imagineandstamp.site/demos/
  Cada demo tiene su liga limpia sin "#" (carpeta puente en public/ con og:image propio).
  Estilo «vivo» (2026-12-29): fondo oscuro con luces y cada demo en una tarjeta con su propio color.
*/

type DemoCategory = 'todos' | 'menus' | 'citas' | 'gym' | 'catalogos' | 'eventos';

interface DemoItem {
  id: string;
  title: string;
  category: Exclude<DemoCategory, 'todos'>;
  giro: string;
  route: string;
  share: string;
  img: string;
  summary: string;
  /** Degradado de la tarjeta, tomado de los colores del demo. */
  tint: string;
  /** Ocupa dos columnas (con 1 ancha, las 15 tarjetas llenan 4 filas exactas). */
  wide?: boolean;
  tag?: string;
}

const WHATSAPP_NUMBER = '5215650469993';
const SITE = 'https://imagineandstamp.site';
const EASE = [0.22, 1, 0.36, 1] as const;

const CATEGORIES: { id: DemoCategory; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'menus', label: 'Comida' },
  { id: 'citas', label: 'Citas y salud' },
  { id: 'gym', label: 'Gimnasios' },
  { id: 'catalogos', label: 'Catálogos' },
  { id: 'eventos', label: 'Tarjetas, invitaciones y video' },
];

const DEMOS: DemoItem[] = [
  { id: 'demo-taqueria', title: 'Taquería El Trompo', category: 'menus', giro: 'Menú digital · Taquería', route: '#/demo-taqueria', share: '/demo-taqueria/', img: 'demo-taqueria', tint: '#D93600, #B8174A', wide: true, tag: 'Más pedido', summary: 'Pedido en 30 segundos con salsas y extras, directo a WhatsApp.' },
  { id: 'demo-menu', title: 'Burger & Co', category: 'menus', giro: 'Menú digital · Restaurante', route: '#/demo-menu', share: '/demo-menu/', img: 'demo-menu', tint: '#B45309, #4A1A08', summary: 'Galería de platillos, promociones, cupones y carrito en 2 pasos.' },
  { id: 'demo-antojitos', title: 'Antojitos Doña Lupe', category: 'menus', giro: 'Menú digital · Antojitos', route: '#/demo-antojitos', share: '/demo-antojitos/', img: 'demo-antojitos', tint: '#6D28D9, #A21C80', summary: 'Categorías claras y pago en efectivo o transferencia.' },
  { id: 'demo-barberia', title: "Gentleman's Cut", category: 'citas', giro: 'Agenda de citas · Barbería', route: '#/demo-barberia', share: '/demo-barberia/', img: 'demo-barberia', tint: '#8A5A00, #1C1A16', tag: 'Nuevo', summary: 'El cliente elige servicio, día y hora, y la cita te llega a WhatsApp.' },
  { id: 'consultorio-dental', title: 'Sonrisa Clara', category: 'citas', giro: 'Agenda de citas · Dental', route: '#/consultorio-dental', share: '/demo-dental/', img: 'consultorio-dental', tint: '#00796B, #00566B', summary: 'Tratamientos, ubicación y solicitud de valoración en un toque.' },
  { id: 'salon-unas', title: 'Uñas Rosé Studio', category: 'citas', giro: 'Agenda de citas · Uñas', route: '#/salon-unas', share: '/demo-unas/', img: 'salon-unas', tint: '#C81E6A, #8E1B5E', summary: 'Catálogo de diseños con precio y reserva directa.' },
  { id: 'lavanderia', title: 'Lavandería Burbuja', category: 'citas', giro: 'Servicios · Lavandería', route: '#/lavanderia', share: '/demo-lavanderia/', img: 'lavanderia', tint: '#0277BD, #0B4F9E', summary: 'Precios por kilo, recolección a domicilio y seguimiento de la orden.' },
  { id: 'demo-gym', title: 'Demo Gym Apex', category: 'gym', giro: 'Gimnasio · Membresías y tienda', route: '#/demo-gym', share: '/demo-gym/', img: 'demo-gym', tint: '#D0142C, #3A060C', summary: 'Venta de membresías y suplementos con pedido por WhatsApp.' },
  { id: 'demo-gym-rutinas', title: 'Iron Plan', category: 'gym', giro: 'App de rutinas · Gimnasio', route: '#/demo-gym-rutinas', share: '/demo-rutinas/', img: 'demo-gym-rutinas', tint: '#C2410C, #4C0519', summary: 'Rutinas por objetivo y tiempo disponible para tus socios.' },
  { id: 'codigo-ambar', title: 'Catálogo industrial', category: 'catalogos', giro: 'Catálogo con panel', route: '#/codigoambar', share: '/#/codigoambar', img: 'codigoambar', tint: '#1D4ED8, #101A3C', tag: 'Avanzado', summary: 'Catálogo por tipo de vehículo, panel de productos y carga desde Excel.' },
  { id: 'etiquetas-escolares', title: 'Etiquetas escolares', category: 'catalogos', giro: 'Catálogo · Personalizados', route: '#/etiquetas-escolares', share: '/demo-etiquetas/', img: 'etiquetas-escolares', tint: '#7C3AED, #B51FC4', summary: 'Elige personaje y paquete, y pide por WhatsApp.' },
  { id: 'tarjeta-veterinaria', title: 'Vita Vet', category: 'eventos', giro: 'Tarjeta digital · Veterinaria', route: '#/tarjeta-veterinaria', share: '/demo-veterinaria/', img: 'tarjeta-veterinaria', tint: '#047857, #063B36', summary: 'Citas, botón de urgencias, servicios y ubicación en un link.' },
  { id: 'demo-xv', title: 'XV de Valentina', category: 'eventos', giro: 'Invitación web · XV años', route: '/demo-xv/', share: '/demo-xv/', img: 'demo-xv', tint: '#A3152F, #0E2A20', tag: 'Nuevo', summary: 'Cuenta regresiva, música, mapa y confirmación por WhatsApp.' },
  { id: 'video-invitaciones', title: 'Invitaciones y video 3D', category: 'eventos', giro: 'Invitaciones digitales', route: '#/videoinvitaciones', share: '/videoinvitaciones/', img: 'videoinvitaciones', tint: '#C4128F, #7A1FD0', summary: 'Invitaciones interactivas y videos animados para fiestas.' },
  { id: 'demo-video', title: 'Video para tu negocio', category: 'eventos', giro: 'Video animado 3D', route: '#/demo-video', share: '/demo-video/', img: 'demo-video', tint: '#4338CA, #7A1FD0', summary: 'Videos animados con voz mexicana para Reels, TikTok y WhatsApp.' },
];

/** Celulares del encabezado. */
const ABANICO = [
  { img: 'salon-unas', left: '0%', top: '22%', rot: '-12deg', z: 1, flota: '' },
  { img: 'demo-barberia', left: '17%', top: '9%', rot: '-6deg', z: 2, flota: 'flota' },
  { img: 'demo-gym', left: '66%', top: '22%', rot: '12deg', z: 1, flota: '' },
  { img: 'demo-antojitos', left: '50%', top: '9%', rot: '6deg', z: 2, flota: 'flota flota-b' },
  { img: 'demo-taqueria', left: '33%', top: '0%', rot: '0deg', z: 3, flota: '' },
];

/** Marco de celular con la captura real de un demo. */
function Telefono({ img, alt }: { img: string; alt: string }) {
  return (
    <div className="rounded-[1.7rem] bg-[#0B1B2E] p-[5px] ring-1 ring-white/25 shadow-[0_24px_50px_-14px_rgba(0,0,0,0.65)]">
      <div className="overflow-hidden rounded-[1.4rem] aspect-[9/19.5] bg-white">
        <img src={`/img-demos/${img}.webp`} alt={alt} loading="lazy" className="w-full h-full object-cover object-top" />
      </div>
    </div>
  );
}

const goTo = (url: string) => { window.location.href = url; };

export default function DemosShowcase() {
  const [category, setCategory] = useState<DemoCategory>('todos');
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Demos en vivo · Imagine & Stamp';
    window.scrollTo(0, 0);
  }, []);

  const filtered = useMemo(() => {
    const norm = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const q = norm(search.trim());
    return DEMOS.filter((d) => {
      if (category !== 'todos' && d.category !== category) return false;
      if (!q) return true;
      return norm(`${d.title} ${d.giro} ${d.summary}`).includes(q);
    });
  }, [category, search]);

  const catalogUrl = `${SITE}/demos/`;

  const copyLink = async (id: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      /* el navegador no dejó copiar */
    }
  };

  /** En celular abre el menú de compartir del teléfono; en computadora copia la liga. */
  const shareDemo = async (item: DemoItem) => {
    const url = `${SITE}${item.share}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: `${item.title} · Demo de Imagine & Stamp`, text: item.summary, url });
        return;
      } catch {
        /* el usuario canceló */
        return;
      }
    }
    void copyLink(item.id, url);
  };

  const shareCatalogOnWhatsApp = () => {
    const text = `Hola, te comparto nuestros demos en vivo para que los pruebes desde tu celular:\n\n${catalogUrl}\n\n¿Cuál se parece más a lo que necesitas?`;
    goTo(`https://wa.me/?text=${encodeURIComponent(text)}`);
  };

  const askForDemo = (item: DemoItem) => {
    const text = `Hola René, vi el demo "${item.title}" (${SITE}${item.share}) y quiero uno así para mi negocio.`;
    goTo(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#0B0B45] text-white font-body">
        <header className="sticky top-0 z-40 border-b border-white/10 bg-[#06103D]/95 backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 h-16">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <a href="#/" aria-label="Volver al inicio" className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center text-white hover:bg-white/10">
                <ArrowLeft size={20} />
              </a>
              <a href="#/" className="flex items-center gap-2.5 min-w-0">
                <img src={logo} alt="" className="h-11 w-11 shrink-0 rounded-full bg-white p-1 object-contain" />
                <span className="font-headline font-extrabold text-[16px] text-white tracking-tight truncate">
                  Imagine <span className="text-secondary">&amp;</span> Stamp
                </span>
              </a>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void copyLink('all', catalogUrl)}
                className="hidden sm:inline-flex h-10 items-center gap-2 rounded-full border border-white/30 px-4 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
              >
                {copiedId === 'all' ? <Check size={16} className="text-[#3CF07F]" /> : <Link2 size={16} />}
                {copiedId === 'all' ? 'Liga copiada' : 'Copiar liga'}
              </button>
              <button
                type="button"
                onClick={shareCatalogOnWhatsApp}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-[#25D366] hover:bg-[#4BE584] px-4 text-sm font-bold text-[#032510] transition-colors"
              >
                <MessageCircle size={16} />
                <span className="hidden min-[400px]:inline">Enviar por WhatsApp</span>
                <span className="min-[400px]:hidden">Enviar</span>
              </button>
            </div>
          </div>
        </header>

        <section className="overflow-hidden" style={LUCES}>
          <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-10 sm:pt-14 pb-8 sm:pb-10">
            <div className="grid lg:grid-cols-[1.05fr_0.95fr] gap-8 items-center">
              <div>
                <motion.h1
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, ease: EASE }}
                  className="font-headline font-extrabold text-[3.1rem] sm:text-7xl xl:text-[5.2rem] tracking-[-0.04em] leading-[0.96]"
                >
                  Demos en vivo. <span className="text-[#FFA52E]">Pruébalos en tu celular.</span>
                </motion.h1>
                <motion.p
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, ease: EASE, delay: 0.06 }}
                  className="mt-6 text-lg sm:text-xl leading-relaxed text-[#E3E8FF] max-w-xl"
                >
                  Agrega al carrito, agenda una cita, mira cómo llega el mensaje. Cualquiera se adapta a tu marca, tus fotos y tus precios.
                </motion.p>
              </div>

              {/* Abanico de demos reales */}
              <div className="relative h-[215px] sm:h-[400px] w-full max-w-[560px] mx-auto" aria-hidden>
                {ABANICO.map((f) => (
                  <div key={f.img} className="absolute w-[30%] sm:w-[34%]" style={{ left: f.left, top: f.top, zIndex: f.z }}>
                    <div className={f.flota}>
                      <div style={{ rotate: f.rot }}>
                        <Telefono img={f.img} alt="" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 sm:px-6 pt-8 pb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex gap-2 overflow-x-auto hide-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap" role="tablist" aria-label="Filtrar por giro">
              {CATEGORIES.map((c) => {
                const active = category === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategory(c.id)}
                    className={`shrink-0 h-11 px-5 rounded-full text-[15px] font-semibold transition-colors duration-200 ${
                      active ? 'bg-[#FFB02E] text-[#241300]' : 'bg-white/15 text-white hover:bg-white/25'
                    }`}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>
            <div className="relative w-full lg:w-72">
              <Search size={16} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-primary/60" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Busca: tacos, dental, gym…"
                aria-label="Buscar demo por giro"
                className="h-11 w-full rounded-full border border-primary/15 bg-white pl-11 pr-4 text-[15px] text-primary placeholder:text-primary/65 outline-none focus:border-secondary"
              />
            </div>
          </div>
        </section>

        <main className="mx-auto max-w-7xl px-4 sm:px-6 pb-24">
          {filtered.length === 0 ? (
            <div className="rounded-3xl bg-white p-12 text-center">
              <p className="text-lg font-bold text-primary">No tenemos un demo de “{search}” todavía.</p>
              <p className="mt-2 text-primary/80">Escríbenos y te armamos uno de tu giro.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {filtered.map((item, i) => {
                const copied = copiedId === item.id;
                return (
                  <motion.article
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, ease: EASE, delay: Math.min(i, 8) * 0.04 }}
                    className={`group relative flex flex-col overflow-hidden rounded-[24px] sm:rounded-[28px] ${item.wide ? 'col-span-2' : ''}`}
                    style={{ background: `linear-gradient(155deg, ${item.tint})` }}
                  >
                    <a href={item.route} className="flex-1 flex flex-col p-4 sm:p-6 pb-0 sm:pb-0" aria-label={`Abrir demo ${item.title}`}>
                      <div className={item.wide ? 'max-w-[52%]' : ''}>
                        {item.tag && (
                          <span className="inline-block mb-2.5 rounded-full bg-[#FFB02E] px-3 py-1 text-[13px] font-bold text-[#241300]">{item.tag}</span>
                        )}
                        <h2 className={`font-headline font-extrabold leading-[1.05] tracking-[-0.02em] ${item.wide ? 'text-3xl sm:text-5xl' : 'text-[1.3rem] sm:text-[1.6rem]'}`}>{item.title}</h2>
                        <p className="mt-1.5 text-sm sm:text-[15px] font-semibold leading-snug">{item.giro}</p>
                        <p className={`mt-2 leading-relaxed ${item.wide ? 'text-[15px] sm:text-lg' : 'hidden sm:block text-[15px]'}`}>{item.summary}</p>
                      </div>
                      <div className={item.wide ? 'min-h-[90px] sm:min-h-[150px]' : 'relative mt-auto pt-4 h-[210px] sm:h-[310px]'}>
                        <div
                          className={`absolute transition-transform duration-300 ease-out group-hover:-translate-y-2 ${
                            item.wide ? 'right-[5%] top-8 w-[38%] max-w-[250px]' : 'left-1/2 -translate-x-1/2 top-5 w-[86%] max-w-[210px]'
                          }`}
                        >
                          <div className={i % 2 ? 'rotate-[4deg]' : '-rotate-[4deg]'}>
                            <Telefono img={item.img} alt={`Captura del demo ${item.title}`} />
                          </div>
                        </div>
                      </div>
                    </a>

                    <div className="relative z-10 p-3 sm:p-4 bg-[#06103D]">
                      <div className="flex items-center gap-2">
                        <a
                          href={item.route}
                          className="flex-1 inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-secondary hover:bg-[#FFA333] text-[#1B0D00] text-[15px] font-bold transition-colors"
                        >
                          Abrir <ArrowUpRight size={16} />
                        </a>
                        <button
                          type="button"
                          onClick={() => void shareDemo(item)}
                          aria-label={`Compartir liga del demo ${item.title}`}
                          title="Compartir liga"
                          className="w-11 h-11 shrink-0 inline-flex items-center justify-center rounded-full bg-white/15 hover:bg-white/30 transition-colors"
                        >
                          {copied ? <Check size={17} className="text-[#3CF07F]" /> : <Share2 size={17} />}
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => askForDemo(item)}
                        className="mt-1 w-full h-11 -mb-1.5 inline-flex items-center justify-center gap-2 text-[15px] font-bold text-[#3CF07F] hover:text-white transition-colors"
                      >
                        <MessageCircle size={16} /> Quiero uno así
                      </button>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}

          <div className="mt-14 sm:mt-20 rounded-[28px] bg-[#FFB02E] text-[#241300] px-7 py-12 sm:px-12 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <h2 className="font-headline font-extrabold text-4xl sm:text-6xl tracking-[-0.035em] leading-none">¿No ves tu giro?</h2>
              <p className="mt-3 text-lg font-medium">Cuéntanos qué vendes y en menos de 3 días te mostramos tu demo.</p>
            </div>
            <button
              type="button"
              onClick={() => goTo(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Hola René, vi los demos y quiero uno para mi negocio')}`)}
              className="shrink-0 inline-flex h-14 items-center justify-center gap-2 rounded-full bg-[#06103D] hover:bg-[#0059E8] text-white text-lg px-8 font-bold transition-colors"
            >
              <MessageCircle size={18} />
              Escríbenos
            </button>
          </div>
        </main>
      </div>
    </MotionConfig>
  );
}
