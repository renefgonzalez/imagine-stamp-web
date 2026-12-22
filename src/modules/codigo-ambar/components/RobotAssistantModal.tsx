import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X, Bot, Shield, Truck, Ambulance, Bike, Warehouse,
  ShieldCheck, MessageCircle, Eye, ShoppingBag, ArrowRight,
} from 'lucide-react';
import { AmbarProduct, UnitId } from '../types';
import { codigoAmbarConfig, DEMO_TAG } from '../config';
import robotPoster from '../assets/video/robot-hero-poster.webp';

interface RobotAssistantModalProps {
  open: boolean;
  products: AmbarProduct[];
  onClose: () => void;
  onSelectUnit: (unit: UnitId) => void;
  onOpenDetail: (product: AmbarProduct) => void;
  onAddToCart: (product: AmbarProduct) => void;
}

type TopicKey = 'patrulla' | 'grua' | 'ambulancia' | 'moto' | 'montacargas' | 'garantia';

const TOPICS: {
  key: TopicKey;
  label: string;
  icon: React.ComponentType<{ size?: number }>;
  reply: string;
  unit?: Exclude<UnitId, 'todos'>;
}[] = [
  {
    key: 'patrulla',
    label: 'Patrulla (Rojo / Azul)',
    icon: Shield,
    unit: 'patrulla',
    reply:
      'Para patrulla te recomiendo una torreta LED de bajo perfil rojo/azul (CA64RB o CA88RB) combinada con sirena de 100 W y bocina de uso rudo. Aquí tienes los más solicitados:',
  },
  {
    key: 'grua',
    label: 'Grúa / Auxilio vial (Ámbar)',
    icon: Truck,
    unit: 'grua',
    reply:
      'Para grúa o auxilio vial necesitas visibilidad ámbar 360° de día y noche. Las opciones más buscadas son la torreta larga CA-TE290, barras LED y alarma de reversa:',
  },
  {
    key: 'ambulancia',
    label: 'Ambulancia / Rescate',
    icon: Ambulance,
    unit: 'ambulancia',
    reply:
      'Para ambulancia manejamos torretas rojas con módulos de alta penetración, luces perimetrales laterales y sirenas electrónicas. Mira estas opciones:',
  },
  {
    key: 'moto',
    label: 'Motopatrulla',
    icon: Bike,
    unit: 'moto',
    reply:
      'Para motocicleta tenemos torretas telescópicas traseras, módulos compactos y sirenas de 30 W resistentes a la lluvia a 12 VDC:',
  },
  {
    key: 'montacargas',
    label: 'Montacargas / Industrial',
    icon: Warehouse,
    unit: 'montacargas',
    reply:
      'Para montacargas y patios industriales lo ideal son mini torretas o burbujas ámbar magnéticas junto con alarma sonora de reversa:',
  },
  {
    key: 'garantia',
    label: 'Garantía, envío y cotizaciones',
    icon: ShieldCheck,
    reply:
      'Todos nuestros equipos cuentan con hasta 5 años de garantía, envío gratis a todo el país y mejoramos cualquier cotización de otro proveedor (puedes pegarla directo en tu carrito).',
  },
];

/**
 * Vista previa interactiva del Asistente Virtual del Robot Código Ámbar (sin costo de API).
 */
export const RobotAssistantModal: React.FC<RobotAssistantModalProps> = ({
  open,
  products,
  onClose,
  onSelectUnit,
  onOpenDetail,
  onAddToCart,
}) => {
  const [selectedTopic, setSelectedTopic] = useState<TopicKey>('patrulla');

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const activeTopic = TOPICS.find((t) => t.key === selectedTopic) || TOPICS[0];
  const recommended = activeTopic.unit
    ? products
        .filter((p) => p.active !== false && p.units.includes(activeTopic.unit!))
        .slice(0, 3)
    : [];

  const waHelpUrl = `https://wa.me/${codigoAmbarConfig.whatsappNumber}?text=${encodeURIComponent(
    `${DEMO_TAG} ¡Hola *Código Ámbar*! Estuve hablando con el asistente del catálogo sobre *${activeTopic.label}* y quiero asesoría directa.`
  )}`;

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Asistente Virtual Código Ámbar"
        onClick={onClose}
        className="fixed inset-0 z-[97] flex items-end justify-center bg-slate-900/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      >
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.97 }}
          onClick={(e) => e.stopPropagation()}
          className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border border-[#E5E7EB] bg-[#F6F7F9] text-[#0F172A] shadow-2xl sm:rounded-3xl"
        >
          {/* Cabecera */}
          <div className="flex items-center justify-between border-b border-[#E5E7EB] bg-white px-5 py-3.5">
            <div className="flex items-center gap-3">
              <div className="relative h-11 w-11 overflow-hidden rounded-full border-2 border-[#F59E0B] bg-[#0F172A]">
                <img
                  src={robotPoster}
                  alt="Asistente Robot Código Ámbar"
                  className="h-full w-full object-cover object-[75%_18%]"
                />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span
                    className="text-lg font-extrabold tracking-wide text-[#0F172A] uppercase"
                    style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
                  >
                    Asistente Código Ámbar
                  </span>
                  <span className="h-2 w-2 rounded-full bg-[#059669]" />
                </div>
                <span className="block text-[11px] text-[#475569]">
                  Guía rápida de equipamiento · Demo interactivo
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar asistente"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E5E7EB] bg-[#F6F7F9] text-[#0F172A] hover:bg-white cursor-pointer"
            >
              <X size={20} />
            </button>
          </div>

          {/* Cuerpo conversacional */}
          <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
            {/* Mensaje inicial del robot */}
            <div className="flex items-start gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0F172A] text-[#F59E0B]">
                <Bot size={16} />
              </span>
              <div className="rounded-2xl rounded-tl-sm border border-[#E5E7EB] bg-white p-3.5 text-xs leading-relaxed text-[#0F172A] shadow-2xs sm:text-sm">
                ¡Hola! Soy el asistente virtual de <strong>Código Ámbar</strong>. Selecciona qué unidad quieres equipar o tu duda y te muestro las mejores opciones al instante:
              </div>
            </div>

            {/* Chips de selección rápida */}
            <div className="flex flex-wrap gap-2 pl-10">
              {TOPICS.map((t) => {
                const Icon = t.icon;
                const active = selectedTopic === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setSelectedTopic(t.key)}
                    className={`flex min-h-[40px] items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? 'border-[#F59E0B] bg-[#F59E0B] text-[#0F172A] shadow-xs'
                        : 'border-[#CBD5E1] bg-white text-[#334155] hover:border-[#F59E0B]'
                    }`}
                  >
                    <Icon size={14} />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Respuesta del asistente */}
            <div className="flex items-start gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F59E0B] text-[#0F172A]">
                <Bot size={16} />
              </span>
              <div className="min-w-0 flex-1 space-y-3 rounded-2xl rounded-tl-sm border border-[#E5E7EB] bg-white p-3.5 shadow-2xs">
                <p className="text-xs leading-relaxed text-[#0F172A] sm:text-sm">
                  {activeTopic.reply}
                </p>

                {recommended.length > 0 && (
                  <div className="space-y-2">
                    {recommended.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col gap-2 rounded-xl border border-[#E5E7EB] bg-[#F6F7F9] p-2.5 sm:flex-row sm:items-center sm:gap-3"
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-2.5">
                          <img
                            src={item.images[0]}
                            alt={item.alt}
                            className="h-12 w-14 shrink-0 rounded-lg border border-[#E5E7EB] bg-white p-1 object-contain sm:h-14 sm:w-16"
                          />
                          <div className="min-w-0 flex-1">
                            <span className="block text-[10px] font-bold text-[#B45309] uppercase">
                              {item.sku}
                            </span>
                            <p className="truncate text-xs font-extrabold text-[#0F172A]">
                              {item.name}
                            </p>
                            <span className="text-xs font-black text-[#0F172A]">
                              {item.price !== null
                                ? `$${item.price.toLocaleString('es-MX')} MXN`
                                : 'Cotización directa'}
                            </span>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onOpenDetail(item);
                            }}
                            aria-label={`Ver ficha de ${item.name}`}
                            className="flex h-9 items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-[11px] font-bold text-[#0F172A] hover:border-[#F59E0B] sm:w-9 sm:justify-center sm:px-0 cursor-pointer"
                          >
                            <Eye size={14} />
                            <span className="sm:hidden">Ficha</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onAddToCart(item)}
                            aria-label={`Agregar ${item.name}`}
                            className="flex h-9 items-center gap-1 rounded-lg bg-[#F59E0B] px-3 text-[11px] font-extrabold text-[#0F172A] hover:bg-[#FBBF24] cursor-pointer"
                          >
                            <ShoppingBag size={13} />
                            <span>{item.price !== null ? 'Agregar' : 'Cotizar'}</span>
                          </button>
                        </div>
                      </div>
                    ))}

                    {activeTopic.unit && (
                      <button
                        type="button"
                        onClick={() => {
                          onSelectUnit(activeTopic.unit!);
                          onClose();
                        }}
                        className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-extrabold text-[#B45309] hover:underline cursor-pointer"
                      >
                        <span>Filtrar todo el catálogo para {activeTopic.label}</span>
                        <ArrowRight size={14} />
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Pie del asistente */}
          <div
            className="border-t border-[#E5E7EB] bg-white px-4 py-3 sm:px-5"
            style={{ paddingBottom: 'max(0.85rem, env(safe-area-inset-bottom))' }}
          >
            <a
              href={waHelpUrl}
              target="_blank"
              rel="noreferrer"
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-xs font-extrabold tracking-wide text-[#0F172A] uppercase shadow-xs hover:bg-[#22C55E]"
            >
              <MessageCircle size={17} />
              <span>Continuar con un asesor en WhatsApp</span>
            </a>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
