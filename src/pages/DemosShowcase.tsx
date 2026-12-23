import React, { useEffect, useMemo, useState } from 'react';
import { motion, MotionConfig } from 'motion/react';
import { ArrowLeft, ArrowUpRight, Check, Link2, MessageCircle, Search, Share2 } from 'lucide-react';
import logo from '../logo.webp';

/*
  Catálogo de demos para compartir (#/demos y #/muestras).
  Liga para mandar por WhatsApp (con vista previa): https://imagineandstamp.site/demos/
  Cada demo tiene su liga limpia sin "#" (carpeta puente en public/ con og:image propio).
  Rediseño 2026-12-22 con docs/memoria/estandar-calidad.md: tarjeta con la captura real.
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
  tint: string;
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
  { id: 'demo-taqueria', title: 'Taquería El Trompo', category: 'menus', giro: 'Menú digital · Taquería', route: '#/demo-taqueria', share: '/demo-taqueria/', img: 'demo-taqueria', tint: '#FDEBD8', tag: 'Más pedido', summary: 'Pedido en 30 segundos con salsas y extras, directo a WhatsApp.' },
  { id: 'demo-menu', title: 'Burger & Co', category: 'menus', giro: 'Menú digital · Restaurante', route: '#/demo-menu', share: '/demo-menu/', img: 'demo-menu', tint: '#2A1A12', summary: 'Galería de platillos, promociones, cupones y carrito en 2 pasos.' },
  { id: 'demo-antojitos', title: 'Antojitos Doña Lupe', category: 'menus', giro: 'Menú digital · Antojitos', route: '#/demo-antojitos', share: '/demo-antojitos/', img: 'demo-antojitos', tint: '#EFE4F6', summary: 'Categorías claras y pago en efectivo o transferencia.' },
  { id: 'demo-barberia', title: "Gentleman's Cut", category: 'citas', giro: 'Agenda de citas · Barbería', route: '#/demo-barberia', share: '/demo-barberia/', img: 'demo-barberia', tint: '#1C1A16', tag: 'Nuevo', summary: 'El cliente elige servicio, día y hora, y la cita te llega a WhatsApp.' },
  { id: 'consultorio-dental', title: 'Sonrisa Clara', category: 'citas', giro: 'Agenda de citas · Dental', route: '#/consultorio-dental', share: '/demo-dental/', img: 'consultorio-dental', tint: '#DDF3EE', summary: 'Tratamientos, ubicación y solicitud de valoración en un toque.' },
  { id: 'salon-unas', title: 'Uñas Rosé Studio', category: 'citas', giro: 'Agenda de citas · Uñas', route: '#/salon-unas', share: '/demo-unas/', img: 'salon-unas', tint: '#F8E3EA', summary: 'Catálogo de diseños con precio y reserva directa.' },
  { id: 'lavanderia', title: 'Lavandería Burbuja', category: 'citas', giro: 'Servicios · Lavandería', route: '#/lavanderia', share: '/demo-lavanderia/', img: 'lavanderia', tint: '#DFF0FA', summary: 'Precios por kilo, recolección a domicilio y seguimiento de la orden.' },
  { id: 'demo-gym', title: 'Demo Gym Apex', category: 'gym', giro: 'Gimnasio · Membresías y tienda', route: '#/demo-gym', share: '/demo-gym/', img: 'demo-gym', tint: '#1E0F10', summary: 'Venta de membresías y suplementos con pedido por WhatsApp.' },
  { id: 'demo-gym-rutinas', title: 'Iron Plan', category: 'gym', giro: 'App de rutinas · Gimnasio', route: '#/demo-gym-rutinas', share: '/demo-rutinas/', img: 'demo-gym-rutinas', tint: '#1E0F10', summary: 'Rutinas por objetivo y tiempo disponible para tus socios.' },
  { id: 'codigo-ambar', title: 'Catálogo industrial', category: 'catalogos', giro: 'Catálogo con panel', route: '#/codigoambar', share: '/#/codigoambar', img: 'codigoambar', tint: '#14161C', tag: 'Avanzado', summary: 'Catálogo por tipo de vehículo, panel de productos y carga desde Excel.' },
  { id: 'etiquetas-escolares', title: 'Etiquetas escolares', category: 'catalogos', giro: 'Catálogo · Personalizados', route: '#/etiquetas-escolares', share: '/demo-etiquetas/', img: 'etiquetas-escolares', tint: '#F1E8FB', summary: 'Elige personaje y paquete, y pide por WhatsApp.' },
  { id: 'tarjeta-veterinaria', title: 'Vita Vet', category: 'eventos', giro: 'Tarjeta digital · Veterinaria', route: '#/tarjeta-veterinaria', share: '/demo-veterinaria/', img: 'tarjeta-veterinaria', tint: '#0E3B36', summary: 'Citas, botón de urgencias, servicios y ubicación en un link.' },
  { id: 'video-invitaciones', title: 'Invitaciones y video 3D', category: 'eventos', giro: 'Invitaciones digitales', route: '#/videoinvitaciones', share: '/videoinvitaciones/', img: 'videoinvitaciones', tint: '#FBEAF3', summary: 'Invitaciones interactivas y videos animados para fiestas.' },
  { id: 'demo-video', title: 'Video para tu negocio', category: 'eventos', giro: 'Video animado 3D', route: '#/demo-video', share: '/demo-video/', img: 'demo-video', tint: '#141533', summary: 'Videos animados con voz mexicana para Reels, TikTok y WhatsApp.' },
];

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
      <div className="min-h-screen bg-[#F9F7F2] text-[#1A1C1C] font-body">
        <header className="sticky top-0 z-40 border-b border-primary/[0.06] bg-[#F9F7F2]/85 backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 h-16">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <a href="#/" aria-label="Volver al inicio" className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center text-primary hover:bg-primary/5">
                <ArrowLeft size={20} />
              </a>
              <a href="#/" className="flex items-center gap-2.5 min-w-0">
                <img src={logo} alt="" className="h-9 w-9 shrink-0 rounded-xl bg-white p-1 border border-primary/10 object-contain" />
                <span className="font-headline font-extrabold text-[16px] text-primary tracking-tight truncate">
                  Imagine <span className="text-secondary">&amp;</span> Stamp
                </span>
              </a>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void copyLink('all', catalogUrl)}
                className="hidden sm:inline-flex h-10 items-center gap-2 rounded-full border border-primary/15 px-4 text-sm font-semibold text-primary hover:border-primary/35 transition-colors"
              >
                {copiedId === 'all' ? <Check size={16} className="text-emerald-600" /> : <Link2 size={16} />}
                {copiedId === 'all' ? 'Liga copiada' : 'Copiar liga'}
              </button>
              <button
                type="button"
                onClick={shareCatalogOnWhatsApp}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-secondary hover:bg-[#E67E00] px-4 text-sm font-bold text-white transition-colors"
              >
                <MessageCircle size={16} />
                <span className="hidden min-[400px]:inline">Enviar por WhatsApp</span>
                <span className="min-[400px]:hidden">Enviar</span>
              </button>
            </div>
          </div>
        </header>

        <section className="mx-auto max-w-7xl px-4 sm:px-6 pt-10 sm:pt-16 pb-8">
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE }}
            className="font-headline font-extrabold text-primary text-[2.4rem] sm:text-6xl tracking-[-0.03em] leading-[1.03] max-w-3xl"
          >
            Demos en vivo. <span className="text-secondary">Pruébalos en tu celular.</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE, delay: 0.06 }}
            className="mt-5 text-lg text-primary/70 max-w-2xl"
          >
            Agrega al carrito, agenda una cita, mira cómo llega el mensaje. Cualquiera se adapta a tu marca, tus fotos y tus precios.
          </motion.p>

          <div className="mt-9 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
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
                    className={`shrink-0 h-10 px-4 rounded-full text-[15px] font-semibold transition-colors duration-200 ${
                      active ? 'bg-primary text-white' : 'bg-primary/[0.05] text-primary/70 hover:bg-primary/10'
                    }`}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>
            <div className="relative w-full lg:w-72">
              <Search size={16} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-primary/40" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Busca tu giro: tacos, dental, gym…"
                aria-label="Buscar demo por giro"
                className="h-11 w-full rounded-full border border-primary/15 bg-white pl-11 pr-4 text-[15px] text-primary placeholder:text-primary/40 outline-none focus:border-secondary"
              />
            </div>
          </div>
        </section>

        <main className="mx-auto max-w-7xl px-4 sm:px-6 pb-24">
          {filtered.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-primary/20 bg-white p-12 text-center">
              <p className="text-lg font-bold text-primary">No tenemos un demo de “{search}” todavía.</p>
              <p className="mt-2 text-primary/60">Escríbenos y te armamos uno de tu giro.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10">
              {filtered.map((item, i) => {
                const copied = copiedId === item.id;
                return (
                  <motion.article
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, ease: EASE, delay: Math.min(i, 8) * 0.04 }}
                    className="group flex flex-col"
                  >
                    <a
                      href={item.route}
                      className="relative block rounded-[24px] overflow-hidden aspect-[4/5]"
                      style={{ backgroundColor: item.tint }}
                      aria-label={`Abrir demo ${item.title}`}
                    >
                      {item.tag && (
                        <span className="absolute top-3 left-3 z-10 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-primary shadow-sm">
                          {item.tag}
                        </span>
                      )}
                      <div className="absolute left-1/2 -translate-x-1/2 top-[9%] w-[64%] rounded-[1.6rem] bg-[#0B1B2E] p-[5px] shadow-[0_24px_40px_-18px_rgba(0,0,0,0.55)] transition-transform duration-500 ease-out group-hover:-translate-y-2">
                        <div className="overflow-hidden rounded-[1.3rem] aspect-[9/19.5] bg-white">
                          <img src={`/img-demos/${item.img}.webp`} alt={`Captura del demo ${item.title}`} loading="lazy" className="w-full h-full object-cover object-top" />
                        </div>
                      </div>
                    </a>

                    <div className="mt-4 flex-1 flex flex-col">
                      <p className="text-[13px] text-primary/50">{item.giro}</p>
                      <h2 className="font-headline font-extrabold text-[17px] sm:text-lg text-primary leading-snug">{item.title}</h2>
                      <p className="mt-1.5 text-sm text-primary/65 leading-relaxed hidden sm:block">{item.summary}</p>

                      <div className="mt-auto pt-4 flex items-center gap-2">
                        <a
                          href={item.route}
                          className="flex-1 inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-primary hover:bg-[#002244] text-white text-sm font-bold transition-colors"
                        >
                          Abrir <ArrowUpRight size={15} />
                        </a>
                        <button
                          type="button"
                          onClick={() => void shareDemo(item)}
                          aria-label={`Compartir liga del demo ${item.title}`}
                          title="Compartir liga"
                          className="w-10 h-10 shrink-0 inline-flex items-center justify-center rounded-full border border-primary/15 text-primary hover:border-primary/40 transition-colors"
                        >
                          {copied ? <Check size={16} className="text-emerald-600" /> : <Share2 size={16} />}
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => askForDemo(item)}
                        className="mt-2.5 text-left text-sm font-semibold text-secondary hover:text-primary transition-colors"
                      >
                        Quiero uno así →
                      </button>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}

          <div className="mt-20 rounded-[28px] bg-primary text-white px-7 py-12 sm:px-12 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <h2 className="font-headline font-extrabold text-3xl sm:text-4xl tracking-[-0.02em]">¿No ves tu giro?</h2>
              <p className="mt-2 text-white/75 text-lg">Cuéntanos qué vendes y en menos de 3 días te mostramos tu demo.</p>
            </div>
            <button
              type="button"
              onClick={() => goTo(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Hola René, vi los demos y quiero uno para mi negocio')}`)}
              className="shrink-0 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-secondary hover:bg-[#E67E00] px-7 font-bold transition-colors"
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
