import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X, Plus, Minus, Trash2, ShoppingBag, ArrowRight, ArrowLeft,
  Check, Copy, Landmark, CreditCard, MessageCircle, FileSpreadsheet,
  Truck, Wrench, AlertCircle, CheckCircle2, MapPin, Tag,
} from 'lucide-react';
import { CartItem, CouponResult, CustomerCheckoutInfo } from '../types';
import { codigoAmbarConfig, DEMO_TAG, validateDemoCoupon } from '../config';
import { formatBrandLabel } from './ProductCard';
import { createOrder, newFolio } from '../lib/reviewsOrdersApi';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onRemove: (productId: string) => void;
  onClearCart: () => void;
  initialCompetitorQuote?: string;
  onValidateCoupon?: (code: string) => Promise<CouponResult | null>;
}

const INITIAL_CUSTOMER: CustomerCheckoutInfo = {
  name: '',
  phone: '',
  companyOrAgency: '',
  deliveryMethod: 'Envío gratis a domicilio',
  address: '',
  cityState: '',
  locationUrl: '',
  paymentMethod: 'Transferencia SPEI',
  cashAmount: '',
  couponCode: '',
  competitorQuote: '',
  notes: '',
};

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemove,
  onClearCart,
  initialCompetitorQuote = '',
  onValidateCoupon = validateDemoCoupon,
}) => {
  const [step, setStep] = useState<'cart' | 'details' | 'success'>('cart');
  const [customer, setCustomer] = useState<CustomerCheckoutInfo>(INITIAL_CUSTOMER);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [formError, setFormError] = useState<string>('');
  const [locLoading, setLocLoading] = useState(false);
  const [locMessage, setLocMessage] = useState('');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<CouponResult | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState('');

  useEffect(() => {
    if (initialCompetitorQuote) {
      setCustomer((prev) => ({ ...prev, competitorQuote: initialCompetitorQuote }));
    }
  }, [initialCompetitorQuote]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && step !== 'success') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose, step]);

  if (!isOpen) return null;

  const pricedItems = items.filter((i) => i.product.price !== null);
  const quoteItems = items.filter((i) => i.product.price === null);
  const subtotal = pricedItems.reduce(
    (sum, i) => sum + (i.product.price || 0) * i.quantity,
    0
  );
  const discountAmount = appliedCoupon
    ? appliedCoupon.percent
      ? Math.round((subtotal * appliedCoupon.percent) / 100)
      : Math.min(subtotal, appliedCoupon.amount || 0)
    : 0;
  const finalTotal = Math.max(0, subtotal - discountAmount);
  const totalCount = items.reduce((sum, i) => sum + i.quantity, 0);

  const cashNumber = Number(customer.cashAmount.replace(/[^0-9.]/g, '')) || 0;
  const changeAmount = cashNumber > finalTotal ? cashNumber - finalTotal : 0;

  const copyText = (value: string, label: string) => {
    navigator.clipboard?.writeText(value);
    setCopiedField(label);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleUseLocation = () => {
    setLocMessage('');
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setLocMessage('Tu navegador no permite geolocalización; escribe tu dirección abajo.');
      return;
    }
    setLocLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(6);
        const lng = pos.coords.longitude.toFixed(6);
        const mapsUrl = `https://maps.google.com/?q=${lat},${lng}`;
        setCustomer((prev) => ({ ...prev, locationUrl: mapsUrl }));
        setLocLoading(false);
        setLocMessage('Ubicación guardada; se incluirá en tu WhatsApp.');
      },
      () => {
        setLocLoading(false);
        setLocMessage('No se pudo obtener tu ubicación. Escribe tu dirección manualmente.');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleApplyCoupon = async () => {
    setCouponError('');
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setCouponError('Ingresa un código de cupón (ej. DEMO10).');
      return;
    }
    setCouponLoading(true);
    try {
      const res = await onValidateCoupon(code);
      if (!res) {
        setCouponError('Cupón no válido. Prueba con DEMO10.');
        return;
      }
      setAppliedCoupon(res);
      setCustomer((prev) => ({ ...prev, couponCode: res.code }));
    } catch {
      setCouponError('No se pudo validar el cupón. Intenta de nuevo.');
    } finally {
      setCouponLoading(false);
    }
  };

  const handleSubmitWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!customer.name.trim()) {
      setFormError('Por favor ingresa tu nombre o nombre del comprador.');
      return;
    }
    const cleanPhone = customer.phone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      setFormError('Ingresa un número de WhatsApp válido de 10 dígitos.');
      return;
    }
    if (
      customer.deliveryMethod === 'Envío gratis a domicilio' &&
      (!customer.address.trim() || !customer.cityState.trim())
    ) {
      setFormError('Ingresa dirección y ciudad/estado para tu envío gratis.');
      return;
    }
    if (
      customer.paymentMethod === 'Efectivo en mostrador' &&
      finalTotal > 0 &&
      cashNumber > 0 &&
      cashNumber < finalTotal
    ) {
      setFormError('El monto en efectivo debe cubrir el total del pedido.');
      return;
    }

    const folio = newFolio();
    const lines: string[] = [
      `${DEMO_TAG} ¡Hola *Código Ámbar*! Quiero realizar este pedido / cotización desde su catálogo digital:`,
      `*Folio:* ${folio}`,
      '',
    ];

    if (pricedItems.length > 0) {
      lines.push('*EQUIPOS CON PRECIO DIRECTO:*');
      pricedItems.forEach((item) => {
        const lineTotal = (item.product.price || 0) * item.quantity;
        lines.push(
          `• ${item.quantity}x ${item.product.name} (${item.product.sku}) — $${lineTotal.toLocaleString('es-MX')} MXN`
        );
      });
      lines.push(`*Subtotal equipos con precio:* $${subtotal.toLocaleString('es-MX')} MXN`);
      if (appliedCoupon && discountAmount > 0) {
        lines.push(
          `*Cupón aplicado (${appliedCoupon.code}):* -$${discountAmount.toLocaleString('es-MX')} MXN`
        );
        lines.push(`*Total con descuento:* $${finalTotal.toLocaleString('es-MX')} MXN`);
      }
      lines.push('Envío nacional: *GRATIS*');
      lines.push('');
    }

    if (quoteItems.length > 0) {
      lines.push('*EQUIPOS PARA COTIZACIÓN ESPECIAL:*');
      quoteItems.forEach((item) => {
        lines.push(`• ${item.quantity}x ${item.product.name} (${item.product.sku}) — Cotizar`);
      });
      lines.push('');
    }

    if (customer.competitorQuote.trim()) {
      lines.push('*COTIZACIÓN A MEJORAR (GARANTÍA CÓDIGO ÁMBAR):*');
      lines.push(customer.competitorQuote.trim());
      lines.push('');
    }

    lines.push('*DATOS DEL CLIENTE:*');
    lines.push(`• Nombre: ${customer.name.trim()}`);
    lines.push(`• WhatsApp: ${customer.phone.trim()}`);
    if (customer.companyOrAgency.trim()) {
      lines.push(`• Empresa / Corporación: ${customer.companyOrAgency.trim()}`);
    }
    lines.push(`• Entrega: ${customer.deliveryMethod}`);
    if (customer.deliveryMethod === 'Envío gratis a domicilio') {
      lines.push(`• Dirección: ${customer.address.trim()}, ${customer.cityState.trim()}`);
      if (customer.locationUrl) {
        lines.push(`• Ubicación Maps: ${customer.locationUrl}`);
      }
    }
    if (finalTotal > 0) {
      if (customer.paymentMethod === 'Efectivo en mostrador' && cashNumber >= finalTotal) {
        lines.push(
          `• Pago: Efectivo (Paga con $${cashNumber.toLocaleString('es-MX')} | Cambio: $${changeAmount.toLocaleString('es-MX')})`
        );
      } else {
        lines.push(`• Pago: ${customer.paymentMethod}`);
      }
    }
    if (customer.notes.trim()) {
      lines.push(`• Notas adicionales: ${customer.notes.trim()}`);
    }

    const waUrl = `https://wa.me/${codigoAmbarConfig.whatsappNumber}?text=${encodeURIComponent(lines.join('\n'))}`;

    // Se registra en el panel (pestaña Pedidos). Si tarda o falla, el WhatsApp sale igual.
    const itemsSummary = items
      .map((i) => `${i.quantity}x ${i.product.name} (${i.product.sku})${i.product.price ? '' : ' — Cotizar'}`)
      .join('\n');
    const saved = createOrder({
      folio,
      customerName: customer.name,
      customerPhone: customer.phone,
      company: customer.companyOrAgency,
      itemsSummary: customer.competitorQuote.trim()
        ? `${itemsSummary}\n\nCotización a mejorar: ${customer.competitorQuote.trim()}`
        : itemsSummary,
      total: finalTotal > 0 ? finalTotal : null,
      couponCode: appliedCoupon?.code,
      delivery:
        customer.deliveryMethod === 'Envío gratis a domicilio'
          ? `${customer.deliveryMethod}: ${customer.address.trim()}, ${customer.cityState.trim()}${customer.locationUrl ? ` (${customer.locationUrl})` : ''}`
          : customer.deliveryMethod,
      payment: finalTotal > 0 ? customer.paymentMethod : undefined,
      notes: customer.notes,
    }).catch(() => undefined);
    const minWait = new Promise((r) => setTimeout(r, 550));
    const maxWait = new Promise((r) => setTimeout(r, 2500));

    setStep('success');
    void Promise.race([Promise.all([saved, minWait]), maxWait]).then(() => {
      onClearCart();
      setCustomer(INITIAL_CUSTOMER);
      setAppliedCoupon(null);
      setCouponInput('');
      setStep('cart');
      onClose();
      window.location.href = waUrl;
    });
  };

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Carrito y lista de cotización"
        onClick={() => step !== 'success' && onClose()}
        className="fixed inset-0 z-[96] flex justify-end bg-slate-900/55 backdrop-blur-xs"
      >
        <motion.aside
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', stiffness: 320, damping: 32 }}
          onClick={(e) => e.stopPropagation()}
          className="flex h-full w-full max-w-md flex-col border-l border-[#E5E7EB] bg-white text-[#0F172A] shadow-2xl"
        >
          {/* Encabezado */}
          <div className="border-b border-[#E5E7EB] bg-[#F6F7F9] px-5 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag size={20} className="text-[#D97706]" />
                <h2
                  className="text-xl font-extrabold tracking-wide text-[#0F172A] uppercase"
                  style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
                >
                  {step === 'cart'
                    ? `Tu pedido / cotización (${totalCount})`
                    : step === 'details'
                    ? 'Paso 2 · Datos de envío y pago'
                    : 'Enviando a WhatsApp'}
                </h2>
              </div>
              {step !== 'success' && (
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Cerrar carrito"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white text-[#0F172A] hover:bg-[#F6F7F9] cursor-pointer"
                >
                  <X size={18} />
                </button>
              )}
            </div>

            {items.length > 0 && step !== 'success' && (
              <div className="mt-3 grid grid-cols-2 gap-2 text-[11px] font-bold">
                <div
                  className={`rounded-lg px-2.5 py-1.5 text-center ${
                    step === 'cart'
                      ? 'bg-[#F59E0B] text-[#0F172A]'
                      : 'border border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]'
                  }`}
                >
                  1. Equipos y cotización
                </div>
                <div
                  className={`rounded-lg px-2.5 py-1.5 text-center ${
                    step === 'details'
                      ? 'bg-[#F59E0B] text-[#0F172A]'
                      : 'border border-[#E5E7EB] bg-white text-[#475569]'
                  }`}
                >
                  2. Entrega y WhatsApp
                </div>
              </div>
            )}
          </div>

          {/* PASO 3: ÉXITO */}
          {step === 'success' ? (
            <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#ECFDF5] text-[#059669]">
                <CheckCircle2 size={36} />
              </div>
              <h3
                className="mt-4 text-2xl font-extrabold text-[#0F172A] uppercase"
                style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
              >
                ¡Solicitud lista!
              </h3>
              <p className="mt-2 text-sm text-[#475569]">
                Abriendo WhatsApp con tu desglose completo para que un asesor te atienda...
              </p>
            </div>
          ) : items.length === 0 && !customer.competitorQuote.trim() ? (
            <div className="flex flex-1 flex-col justify-between overflow-y-auto p-6">
              <div className="my-auto text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#E5E7EB] bg-[#F6F7F9] text-[#64748B]">
                  <ShoppingBag size={28} />
                </div>
                <h3
                  className="mt-4 text-xl font-extrabold text-[#0F172A] uppercase"
                  style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
                >
                  Aún no agregas equipos
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                  Agrega torretas, sirenas, kits o artículos «Cotizar» para armar tu pedido en segundos.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#F59E0B] px-5 py-2.5 text-xs font-extrabold text-[#0F172A] uppercase cursor-pointer"
                >
                  <span>Explorar equipos</span>
                </button>
              </div>

              <div className="mt-6 rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] p-4">
                <div className="flex items-center gap-2 text-xs font-extrabold text-[#92400E] uppercase">
                  <FileSpreadsheet size={16} />
                  <span>¿Ya tienes cotización de otro proveedor?</span>
                </div>
                <p className="mt-1 text-[11px] text-[#475569]">
                  Pégala aquí abajo y pasa directo al Paso 2: te mejoramos cualquier cotización.
                </p>
                <textarea
                  rows={3}
                  value={customer.competitorQuote}
                  onChange={(e) =>
                    setCustomer((prev) => ({ ...prev, competitorQuote: e.target.value }))
                  }
                  placeholder="Ej. 5 torretas rojo/azul + 5 sirenas 100W en $42,000 con proveedor X..."
                  className="mt-2.5 w-full rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-base text-[#0F172A] placeholder-[#64748B] focus:border-[#F59E0B] focus:outline-none"
                />
                {/* WhatsApp (wa.me) solo lleva texto: el PDF o la foto se manda en el mismo chat. */}
                <p className="mt-1.5 text-[11px] leading-snug text-[#64748B]">
                  ¿La tienes en PDF o foto? Envíala en el mismo chat de WhatsApp después de mandar tu pedido.
                </p>
              </div>
            </div>
          ) : step === 'cart' ? (
            <>
              <div className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">
                {items.map(({ product, quantity }) => (
                  <div
                    key={product.id}
                    className="flex gap-3 rounded-2xl border border-[#E5E7EB] bg-[#F6F7F9] p-3"
                  >
                    <img
                      src={product.images[0]}
                      alt={product.alt}
                      loading="lazy"
                      className="h-18 w-20 shrink-0 rounded-xl border border-[#E5E7EB] bg-white p-1.5 object-contain"
                    />
                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="block text-[10px] font-bold text-[#B45309] uppercase">
                            {formatBrandLabel(product.brand)} · {product.sku}
                          </span>
                          <h4 className="truncate text-xs font-bold text-[#0F172A]">
                            {product.name}
                          </h4>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemove(product.id)}
                          aria-label={`Eliminar ${product.name}`}
                          className="p-1 text-[#64748B] hover:text-[#DC2626] cursor-pointer"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>

                      <div className="mt-2 flex items-center justify-between">
                        <div className="flex items-center rounded-lg border border-[#E5E7EB] bg-white">
                          <button
                            type="button"
                            onClick={() =>
                              quantity > 1 ? onUpdateQty(product.id, -1) : onRemove(product.id)
                            }
                            aria-label="Disminuir cantidad"
                            className="flex h-8 w-8 items-center justify-center text-[#0F172A] hover:text-[#D97706] cursor-pointer"
                          >
                            <Minus size={13} />
                          </button>
                          <span className="w-7 text-center text-xs font-bold text-[#0F172A] tabular-nums">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(product.id, 1)}
                            aria-label="Aumentar cantidad"
                            className="flex h-8 w-8 items-center justify-center text-[#0F172A] hover:text-[#D97706] cursor-pointer"
                          >
                            <Plus size={13} />
                          </button>
                        </div>

                        {product.price !== null ? (
                          <span className="text-sm font-extrabold text-[#0F172A] tabular-nums">
                            ${(product.price * quantity).toLocaleString('es-MX')}
                          </span>
                        ) : (
                          <span className="rounded-md border border-[#FDE68A] bg-[#FFFBEB] px-2 py-0.5 text-xs font-bold text-[#92400E]">
                            Cotizar
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

                <div className="rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] p-3.5">
                  <label
                    htmlFor="competitor-quote-step1"
                    className="flex items-center gap-2 text-xs font-extrabold text-[#92400E] uppercase"
                  >
                    <FileSpreadsheet size={15} />
                    <span>Mejoramos cualquier cotización (opcional)</span>
                  </label>
                  <p className="mt-1 text-[11px] text-[#475569]">
                    Pega aquí la cotización que ya tienes (modelos, cantidades o precios) y viaja directo con tu pedido.
                  </p>
                  <textarea
                    id="competitor-quote-step1"
                    rows={3}
                    value={customer.competitorQuote}
                    onChange={(e) =>
                      setCustomer((prev) => ({ ...prev, competitorQuote: e.target.value }))
                    }
                    placeholder="Pega aquí la cotización que ya tienes..."
                    className="mt-2 w-full rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-base text-[#0F172A] placeholder-[#64748B] focus:border-[#F59E0B] focus:outline-none"
                  />
                </div>
              </div>

              <div
                className="border-t border-[#E5E7EB] bg-[#F6F7F9] p-4 sm:p-5"
                style={{ paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))' }}
              >
                <div className="space-y-1.5 text-xs">
                  {pricedItems.length > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="text-[#475569]">Subtotal equipos con precio:</span>
                      <span className="text-base font-extrabold text-[#0F172A] tabular-nums">
                        ${subtotal.toLocaleString('es-MX')} MXN
                      </span>
                    </div>
                  )}
                  {quoteItems.length > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="text-[#475569]">Equipos por cotizar:</span>
                      <span className="font-bold text-[#B45309]">
                        {quoteItems.reduce((s, i) => s + i.quantity, 0)} pza(s)
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-[#047857]">
                    <span>Envío a todo el país:</span>
                    <span className="font-bold">GRATIS</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setStep('details')}
                  className="mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#F59E0B] px-5 py-3 text-sm font-extrabold tracking-wide text-[#0F172A] uppercase shadow-sm transition-all hover:bg-[#FBBF24] cursor-pointer"
                >
                  <span>Continuar a datos de entrega</span>
                  <ArrowRight size={18} />
                </button>
              </div>
            </>
          ) : (
            <form onSubmit={handleSubmitWhatsApp} className="flex flex-1 flex-col overflow-hidden">
              <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
                {formError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs font-semibold text-[#991B1B]"
                  >
                    <AlertCircle size={16} className="mt-0.5 shrink-0 text-[#DC2626]" />
                    <span>{formError}</span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-[#334155]">
                    Nombre completo *
                  </label>
                  <input
                    type="text"
                    value={customer.name}
                    onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                    placeholder="Ej. Ing. Carlos Ramírez"
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-base text-[#0F172A] placeholder-[#64748B] focus:border-[#F59E0B] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold text-[#334155]">
                      WhatsApp (10 dígitos) *
                    </label>
                    <input
                      type="tel"
                      value={customer.phone}
                      onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                      placeholder="55 1234 5678"
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-base text-[#0F172A] placeholder-[#64748B] focus:border-[#F59E0B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#334155]">
                      Empresa / Municipio (opc.)
                    </label>
                    <input
                      type="text"
                      value={customer.companyOrAgency}
                      onChange={(e) =>
                        setCustomer({ ...customer, companyOrAgency: e.target.value })
                      }
                      placeholder="Grúas / Corporación"
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-base text-[#0F172A] placeholder-[#64748B] focus:border-[#F59E0B] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-bold text-[#334155]">
                    Modalidad de entrega *
                  </span>
                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setCustomer({ ...customer, deliveryMethod: 'Envío gratis a domicilio' })
                      }
                      className={`flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-all cursor-pointer ${
                        customer.deliveryMethod === 'Envío gratis a domicilio'
                          ? 'border-[#F59E0B] bg-[#FFFBEB] text-[#92400E]'
                          : 'border-[#E5E7EB] bg-[#F6F7F9] text-[#475569]'
                      }`}
                    >
                      <Truck size={15} />
                      <span>Envío gratis</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setCustomer({
                          ...customer,
                          deliveryMethod: 'Recoger en CDMX con cita',
                        })
                      }
                      className={`flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-all cursor-pointer ${
                        customer.deliveryMethod === 'Recoger en CDMX con cita'
                          ? 'border-[#F59E0B] bg-[#FFFBEB] text-[#92400E]'
                          : 'border-[#E5E7EB] bg-[#F6F7F9] text-[#475569]'
                      }`}
                    >
                      <Wrench size={15} />
                      <span>Cita en CDMX</span>
                    </button>
                  </div>
                </div>

                {customer.deliveryMethod === 'Envío gratis a domicilio' && (
                  <div className="space-y-3 rounded-xl border border-[#E5E7EB] bg-[#F6F7F9] p-3">
                    <div className="flex items-center justify-between gap-2">
                      <label className="block text-xs font-bold text-[#334155]">
                        Calle, número y colonia *
                      </label>
                      <button
                        type="button"
                        onClick={handleUseLocation}
                        disabled={locLoading}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#F59E0B] bg-[#FFFBEB] px-2.5 py-1 text-[11px] font-bold text-[#92400E] hover:bg-[#F59E0B] hover:text-[#0F172A] cursor-pointer"
                      >
                        <MapPin size={13} />
                        <span>{locLoading ? 'Ubicando...' : 'Usar mi ubicación'}</span>
                      </button>
                    </div>
                    <input
                      type="text"
                      value={customer.address}
                      onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                      placeholder="Av. Insurgentes Sur 1240, Col. Del Valle"
                      className="min-h-[44px] w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-base text-[#0F172A] placeholder-[#64748B] focus:border-[#F59E0B] focus:outline-none"
                    />
                    {locMessage && (
                      <div className="flex items-center justify-between gap-2 rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-[11px] text-[#334155]">
                        <span>{locMessage}</span>
                        {customer.locationUrl && (
                          <a
                            href={customer.locationUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="shrink-0 font-bold text-[#1D4ED8] underline"
                          >
                            Ver mapa
                          </a>
                        )}
                      </div>
                    )}
                    <div>
                      <label className="block text-xs font-bold text-[#334155]">
                        Ciudad, Estado y C.P. *
                      </label>
                      <input
                        type="text"
                        value={customer.cityState}
                        onChange={(e) => setCustomer({ ...customer, cityState: e.target.value })}
                        placeholder="Querétaro, Qro. C.P. 76000"
                        className="mt-1 min-h-[44px] w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-base text-[#0F172A] placeholder-[#64748B] focus:border-[#F59E0B] focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {/* Cupón de descuento */}
                {subtotal > 0 && (
                  <div className="rounded-xl border border-[#E5E7EB] bg-[#F6F7F9] p-3 text-xs">
                    <label
                      htmlFor="ca-coupon-input"
                      className="flex items-center gap-1.5 font-bold text-[#334155]"
                    >
                      <Tag size={14} className="text-[#D97706]" />
                      <span>Cupón de descuento (ej. DEMO10)</span>
                    </label>
                    {appliedCoupon ? (
                      <div className="mt-2 flex items-center justify-between rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-2">
                        <div>
                          <span className="font-extrabold text-[#047857]">
                            {appliedCoupon.code} aplicado
                          </span>
                          <span className="ml-2 text-[#065F46]">
                            (-${discountAmount.toLocaleString('es-MX')} MXN)
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setAppliedCoupon(null);
                            setCouponInput('');
                            setCustomer((prev) => ({ ...prev, couponCode: '' }));
                          }}
                          className="text-xs font-bold text-[#991B1B] underline cursor-pointer"
                        >
                          Quitar
                        </button>
                      </div>
                    ) : (
                      <div className="mt-1.5 flex gap-2">
                        <input
                          id="ca-coupon-input"
                          type="text"
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value)}
                          placeholder="DEMO10"
                          className="min-h-[44px] flex-1 rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-base uppercase text-[#0F172A] placeholder-[#64748B] focus:border-[#F59E0B] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleApplyCoupon}
                          disabled={couponLoading}
                          className="min-h-[44px] rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-extrabold text-white uppercase hover:bg-[#1E293B] disabled:opacity-50 cursor-pointer"
                        >
                          {couponLoading ? '...' : 'Aplicar'}
                        </button>
                      </div>
                    )}
                    {couponError && (
                      <p className="mt-1.5 font-semibold text-[#991B1B]">{couponError}</p>
                    )}
                  </div>
                )}

                <div>
                  <span className="block text-xs font-bold text-[#334155]">Forma de pago *</span>
                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setCustomer({ ...customer, paymentMethod: 'Transferencia SPEI' })
                      }
                      className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold cursor-pointer ${
                        customer.paymentMethod === 'Transferencia SPEI'
                          ? 'border-[#F59E0B] bg-[#FFFBEB] text-[#92400E]'
                          : 'border-[#E5E7EB] bg-[#F6F7F9] text-[#475569]'
                      }`}
                    >
                      <Landmark size={14} />
                      <span>Transferencia SPEI</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setCustomer({ ...customer, paymentMethod: 'Efectivo en mostrador' })
                      }
                      className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold cursor-pointer ${
                        customer.paymentMethod === 'Efectivo en mostrador'
                          ? 'border-[#F59E0B] bg-[#FFFBEB] text-[#92400E]'
                          : 'border-[#E5E7EB] bg-[#F6F7F9] text-[#475569]'
                      }`}
                    >
                      <span>Efectivo (Cita)</span>
                    </button>
                  </div>

                  <div className="mt-2 rounded-xl border border-[#E5E7EB] bg-[#F6F7F9] p-2.5">
                    <button
                      type="button"
                      disabled
                      className="flex min-h-[38px] w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-bold text-[#64748B]"
                    >
                      <CreditCard size={14} />
                      <span>Pagar con tarjeta</span>
                    </button>
                    <p className="mt-1 text-center text-[11px] text-[#475569]">
                      Se activa al contratar el pago con tarjeta
                    </p>
                  </div>
                </div>

                {customer.paymentMethod === 'Transferencia SPEI' && (
                  <div className="space-y-2 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-3.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold text-[#0F172A]">Datos de transferencia</span>
                      <span className="rounded bg-white px-2 py-0.5 text-[10px] font-bold text-[#1D4ED8] uppercase">
                        Datos de ejemplo
                      </span>
                    </div>

                    {[
                      { key: 'bank', label: 'Banco', val: codigoAmbarConfig.bankInfo.bankName },
                      { key: 'holder', label: 'Titular', val: codigoAmbarConfig.bankInfo.accountHolder },
                      { key: 'clabe', label: 'CLABE SPEI', val: codigoAmbarConfig.bankInfo.clabe, mono: true },
                      { key: 'account', label: 'Cuenta', val: codigoAmbarConfig.bankInfo.accountNumber, mono: true },
                    ].map((row) => (
                      <div
                        key={row.key}
                        className="flex items-center justify-between gap-2 rounded-lg border border-[#DBEAFE] bg-white px-3 py-2"
                      >
                        <div className="min-w-0">
                          <span className="block text-[10px] text-[#475569]">{row.label}</span>
                          <span
                            className={`block truncate text-xs font-bold text-[#0F172A] ${
                              row.mono ? 'font-mono text-[#1D4ED8]' : ''
                            }`}
                          >
                            {row.val}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyText(row.val, row.key)}
                          className="flex min-h-[34px] shrink-0 items-center gap-1 rounded-lg bg-[#0F172A] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#1E293B] cursor-pointer"
                        >
                          {copiedField === row.key ? <Check size={13} /> : <Copy size={13} />}
                          <span>{copiedField === row.key ? '¡Copiado!' : 'Copiar'}</span>
                        </button>
                      </div>
                    ))}

                    <p className="text-[11px] text-[#475569]">
                      {codigoAmbarConfig.bankInfo.note}
                    </p>
                  </div>
                )}

                {customer.paymentMethod === 'Efectivo en mostrador' && finalTotal > 0 && (
                  <div className="rounded-xl border border-[#E5E7EB] bg-[#F6F7F9] p-3 text-xs">
                    <label className="block font-bold text-[#334155]">
                      ¿Con cuánto vas a pagar? (para preparar tu cambio)
                    </label>
                    <input
                      type="number"
                      min={finalTotal}
                      value={customer.cashAmount}
                      onChange={(e) => setCustomer({ ...customer, cashAmount: e.target.value })}
                      placeholder={`Ej. ${Math.ceil(finalTotal / 500) * 500}`}
                      className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-base text-[#0F172A] focus:border-[#F59E0B] focus:outline-none"
                    />
                    {cashNumber >= finalTotal && finalTotal > 0 && (
                      <p className="mt-1.5 font-bold text-[#047857]">
                        Cambio a entregar: ${changeAmount.toLocaleString('es-MX')} MXN
                      </p>
                    )}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-[#92400E]">
                    Pega aquí la cotización que ya tienes (opcional)
                  </label>
                  <textarea
                    rows={2}
                    value={customer.competitorQuote}
                    onChange={(e) =>
                      setCustomer({ ...customer, competitorQuote: e.target.value })
                    }
                    placeholder="Si tienes precio de otro proveedor, pégalo y lo mejoramos..."
                    className="mt-1 w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-base text-[#0F172A] placeholder-[#64748B] focus:border-[#F59E0B] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#334155]">
                    Notas o comentarios para tu asesor (opcional)
                  </label>
                  <input
                    type="text"
                    value={customer.notes}
                    onChange={(e) => setCustomer({ ...customer, notes: e.target.value })}
                    placeholder="Ej. Unidad 12V o 24V, color de módulos requerido..."
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-base text-[#0F172A] placeholder-[#64748B] focus:border-[#F59E0B] focus:outline-none"
                  />
                </div>
              </div>

              <div
                className="border-t border-[#E5E7EB] bg-[#F6F7F9] p-4 sm:p-5"
                style={{ paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))' }}
              >
                {subtotal > 0 && (
                  <div className="mb-3 space-y-1 text-xs">
                    <div className="flex items-center justify-between text-[#475569]">
                      <span>Subtotal equipos:</span>
                      <span className="font-bold text-[#0F172A] tabular-nums">
                        ${subtotal.toLocaleString('es-MX')} MXN
                      </span>
                    </div>
                    {appliedCoupon && discountAmount > 0 && (
                      <div className="flex items-center justify-between text-[#047857]">
                        <span>Descuento ({appliedCoupon.code}):</span>
                        <span className="font-bold tabular-nums">
                          -${discountAmount.toLocaleString('es-MX')} MXN
                        </span>
                      </div>
                    )}
                    <div className="flex items-center justify-between border-t border-[#E5E7EB] pt-1 text-sm font-black text-[#0F172A]">
                      <span>Total estimado:</span>
                      <span className="tabular-nums">
                        ${finalTotal.toLocaleString('es-MX')} MXN
                      </span>
                    </div>
                  </div>
                )}
                <div className="flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => setStep('cart')}
                    className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-4 py-3 text-xs font-bold text-[#0F172A] hover:bg-[#F6F7F9] cursor-pointer"
                  >
                    <ArrowLeft size={16} />
                    <span>Atrás</span>
                  </button>
                  <button
                    type="submit"
                    className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3 text-sm font-extrabold tracking-wide text-[#0F172A] uppercase shadow-sm transition-all hover:bg-[#22C55E] cursor-pointer"
                  >
                    <MessageCircle size={18} />
                    <span>Enviar por WhatsApp</span>
                  </button>
                </div>
              </div>
            </form>
          )}
        </motion.aside>
      </div>
    </AnimatePresence>
  );
};
