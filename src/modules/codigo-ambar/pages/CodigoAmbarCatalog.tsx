import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ScrollRail } from '../components/ScrollRail';
import { AnimatePresence, motion } from 'motion/react';
import {
  Search, X, Heart, ShoppingBag, Volume2, VolumeX, QrCode,
  SlidersHorizontal, RotateCcw, ChevronDown, FileSpreadsheet,
  LayoutGrid, Layers, Siren, Bell, Radio, Wrench, ShieldAlert, Zap, Bot,
} from 'lucide-react';
import {
  AmbarProduct,
  BrandName,
  CartItem,
  CategoryId,
  LightGlowMode,
  ReviewItem,
  UnitId,
} from '../types';
import {
  BRANDS,
  CATEGORIES,
  DEMO_REVIEW_ITEMS,
  UNIT_SCENES,
  validateDemoCoupon,
} from '../config';
import { INITIAL_PRODUCTS } from '../data/products';
import { useAmbarProducts } from '../lib/catalogApi';
import { DEFAULT_COUPONS, fetchAdminSetting, type AdminCoupon } from '../lib/adminSettingsApi';
import { fetchApprovedReviews, submitReview } from '../lib/reviewsOrdersApi';
import { loadLiveSettings } from '../lib/liveSiteSettings';
import type { AdminPromoConfig } from '../lib/adminSettingsApi';
import { robotVoice } from '../utils/robotVoice';
import logoEscudo from '../assets/logo-escudo.webp';

import { IntroOverlay } from '../components/IntroOverlay';
import { HeroAndUnitSelector, TrustGuaranteeStrip } from '../components/HeroAndUnitSelector';
import { FeaturedCarousel } from '../components/FeaturedCarousel';
import { KitsShowcase } from '../components/KitsShowcase';
import { ProductCard } from '../components/ProductCard';
import { ProductModal } from '../components/ProductModal';
import { CartDrawer } from '../components/CartDrawer';
import { CompareFloatingBar, CompareModal } from '../components/CompareModal';
import { FloatingActions } from '../components/FloatingActions';
import { ReviewsModal } from '../components/ReviewsModal';
import { RobotAssistantModal } from '../components/RobotAssistantModal';
import {
  CodigoAmbarFooter,
  FavoritesModal,
  LeadCaptureBlocks,
  NotifyModal,
  PrivacyModal,
  PromoModal,
  QRModal,
  ReviewsSection,
} from '../components/LeadBlocksAndModals';

const LS_CART_KEY = 'codigo_ambar_demo_cart_v1';
const LS_FAVS_KEY = 'codigo_ambar_demo_favs_v1';

type PriceFilter = 'all' | 'under1500' | '1500to4500' | 'over4500' | 'quote';
type SortOption = 'relevance' | 'price-asc' | 'price-desc';

const CATEGORY_ICONS: Record<CategoryId, React.ComponentType<{ size?: number }>> = {
  all: LayoutGrid,
  kits: Layers,
  torretas: Siren,
  'mini-burbujas': Zap,
  'sirenas-bocinas': Volume2,
  'visera-parrilla-estrobos': ShieldAlert,
  'barras-controladores': Wrench,
  'alarmas-reversa': Bell,
  'radios-bici': Radio,
};

const LIGHT_COLOR_FILTERS: { id: LightGlowMode; label: string; dotStyle: string }[] = [
  { id: 'amber', label: 'Ámbar', dotStyle: '#F59E0B' },
  { id: 'red-blue', label: 'Rojo / Azul', dotStyle: 'linear-gradient(90deg, #DC2626 50%, #1D4ED8 50%)' },
  { id: 'red', label: 'Rojo', dotStyle: '#DC2626' },
  { id: 'blue', label: 'Azul', dotStyle: '#1D4ED8' },
  { id: 'red-white', label: 'Rojo / Blanco', dotStyle: 'linear-gradient(90deg, #DC2626 50%, #F8FAFC 50%)' },
];

const normalizeText = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

export default function CodigoAmbarCatalog() {
  // ── Productos: Supabase propio de Código Ámbar (lib/supabaseClient.ts); mientras carga,
  //    o si la base está vacía / sin conexión, usa los de ejemplo. Sin useCartStore global.
  const { products, loading: productsLoading } = useAmbarProducts();
  const categoryStripRef = useRef<HTMLDivElement>(null);
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return !window.location.hash.includes('nointro=1');
  });
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(false);
  const [heroRestartSignal, setHeroRestartSignal] = useState<number>(0);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  // Filtros y navegación del catálogo
  const [selectedUnit, setSelectedUnit] = useState<UnitId>('todos');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const [selectedBrand, setSelectedBrand] = useState<BrandName | 'all'>('all');
  const [selectedBadge, setSelectedBadge] = useState<string>('all');
  const [selectedLightColor, setSelectedLightColor] = useState<LightGlowMode | 'all'>('all');
  const [isCategoryGridOpen, setIsCategoryGridOpen] = useState<boolean>(false);
  const [priceFilter, setPriceFilter] = useState<PriceFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('relevance');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showMoreFilters, setShowMoreFilters] = useState<boolean>(false);
  const [showOnlyFavorites, setShowOnlyFavorites] = useState<boolean>(false);
  const [visibleCount, setVisibleCount] = useState<number>(10);

  // Carrito propio, favoritos y comparador (hasta 3)
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(LS_CART_KEY);
      if (!raw) return [];
      const parsed: { id: string; quantity: number }[] = JSON.parse(raw);
      return parsed
        .map((row) => {
          const found = INITIAL_PRODUCTS.find((p) => p.id === row.id);
          return found ? { product: found, quantity: row.quantity } : null;
        })
        .filter((x): x is CartItem => x !== null);
    } catch {
      return [];
    }
  });

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(LS_FAVS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [compareList, setCompareList] = useState<AmbarProduct[]>([]);

  // Carrito guardado tal cual (ids), para recuperar productos que solo existen en Supabase
  // y todavía no llegaban cuando se restauró el carrito con los de ejemplo.
  const savedCartRef = useRef<{ id: string; quantity: number }[] | null>(null);
  if (savedCartRef.current === null) {
    try {
      savedCartRef.current = JSON.parse(localStorage.getItem(LS_CART_KEY) || '[]');
    } catch {
      savedCartRef.current = [];
    }
  }

  // Modales y UI
  const [activeProductModal, setActiveProductModal] = useState<AmbarProduct | null>(null);
  const [notifyProduct, setNotifyProduct] = useState<AmbarProduct | null>(null);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isFavoritesModalOpen, setIsFavoritesModalOpen] = useState<boolean>(false);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState<boolean>(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState<boolean>(false);
  const [isAssistantModalOpen, setIsAssistantModalOpen] = useState<boolean>(false);
  const [isQRModalOpen, setIsQRModalOpen] = useState<boolean>(false);
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState<boolean>(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [showScrollTop, setShowScrollTop] = useState<boolean>(false);
  const [adminCoupons, setAdminCoupons] = useState<AdminCoupon[]>(DEFAULT_COUPONS);
  const [approvedReviews, setApprovedReviews] = useState<ReviewItem[]>([]);
  const [livePromo, setLivePromo] = useState<AdminPromoConfig | null>(null);
  const [, setSettingsVersion] = useState(0);

  useEffect(() => {
    fetchAdminSetting<AdminCoupon[]>('coupons', DEFAULT_COUPONS)
      .then((list) => Array.isArray(list) && setAdminCoupons(list))
      .catch(() => undefined);
    fetchApprovedReviews()
      .then(setApprovedReviews)
      .catch(() => undefined);
    // Ajustes, categorías y promo del panel → vuelve a pintar con los datos nuevos.
    loadLiveSettings()
      .then(({ promo }) => {
        setLivePromo(promo);
        setSettingsVersion((v) => v + 1);
      })
      .catch(() => undefined);
  }, []);

  const catalogRef = useRef<HTMLElement | null>(null);
  const leadBlocksRef = useRef<HTMLElement | null>(null);

  const scene = UNIT_SCENES[selectedUnit];

  // Cargar tipografía Barlow Condensed + título + prefers-reduced-motion
  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'Código Ámbar | Torretas LED, Sirenas y Equipo de Emergencia';

    const fontId = 'codigo-ambar-google-fonts';
    if (!document.getElementById(fontId)) {
      const link = document.createElement('link');
      link.id = fontId;
      link.rel = 'stylesheet';
      link.href =
        'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Inter:wght@400;500;600;700&display=swap';
      document.head.appendChild(link);
    }

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onMq = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', onMq);

    const onScroll = () => setShowScrollTop(window.scrollY > 520);
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      document.title = prevTitle;
      mq.removeEventListener?.('change', onMq);
      window.removeEventListener('scroll', onScroll);
      robotVoice.stop();
    };
  }, []);

  // Mantiene limpia la referencia de robotVoice sin reproducir audio duplicado encima del video.
  useEffect(() => {
    robotVoice.markMuted();
    robotVoice.stop();
  }, []);

  // Al llegar los productos de Supabase: refrescar carrito, comparador y ficha abierta con los
  // datos nuevos (precio, stock, fotos) y quitar lo que el cliente ya borró u ocultó.
  useEffect(() => {
    const byId = new Map(products.map((p) => [p.id, p]));
    setCart((prev) => {
      const next: CartItem[] = [];
      for (const item of prev) {
        const fresh = byId.get(item.product.id);
        if (fresh) next.push({ ...item, product: fresh });
      }
      for (const saved of savedCartRef.current ?? []) {
        const fresh = byId.get(saved.id);
        if (fresh && !next.some((i) => i.product.id === saved.id)) {
          next.push({ product: fresh, quantity: saved.quantity });
        }
      }
      return next;
    });
    if (!productsLoading) savedCartRef.current = [];
    setCompareList((prev) =>
      prev.map((p) => byId.get(p.id)).filter((p): p is AmbarProduct => !!p)
    );
    setActiveProductModal((prev) => (prev ? byId.get(prev.id) ?? null : prev));
  }, [products, productsLoading]);

  // Persistencia aislada
  useEffect(() => {
    try {
      localStorage.setItem(
        LS_CART_KEY,
        JSON.stringify(cart.map((c) => ({ id: c.product.id, quantity: c.quantity })))
      );
    } catch {}
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_FAVS_KEY, JSON.stringify(favorites));
    } catch {}
  }, [favorites]);

  // Reiniciar paginación de 10 en 10 al cambiar filtros
  useEffect(() => {
    setVisibleCount(10);
  }, [
    selectedUnit,
    selectedCategory,
    selectedBrand,
    selectedBadge,
    selectedLightColor,
    priceFilter,
    sortBy,
    searchQuery,
    showOnlyFavorites,
  ]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((curr) => (curr === msg ? null : curr));
    }, 2800);
  };

  const handleToggleAudio = () => {
    setIsAudioPlaying((prev) => {
      const next = !prev;
      if (next) setHeroRestartSignal((n) => n + 1);
      return next;
    });
  };

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(id);
      showToast(exists ? 'Eliminado de favoritos' : 'Guardado en tus favoritos');
      return exists ? prev.filter((f) => f !== id) : [...prev, id];
    });
  };

  const toggleCompare = (product: AmbarProduct) => {
    setCompareList((prev) => {
      if (prev.some((p) => p.id === product.id)) {
        return prev.filter((p) => p.id !== product.id);
      }
      if (prev.length >= 3) {
        showToast('Puedes comparar hasta 3 productos a la vez');
        return prev;
      }
      showToast(`${product.sku} agregado al comparador (${prev.length + 1}/3)`);
      return [...prev, product];
    });
  };

  const addToCart = (product: AmbarProduct) => {
    if (product.outOfStock) {
      setNotifyProduct(product);
      return;
    }
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    showToast(
      product.price !== null
        ? `Agregado al carrito: ${product.name}`
        : `Agregado a tu cotización: ${product.name}`
    );
  };

  const updateCartQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev.map((i) =>
        i.product.id === productId
          ? { ...i, quantity: Math.max(1, i.quantity + delta) }
          : i
      )
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const handleShareProduct = async (product: AmbarProduct) => {
    const shareUrl = `${window.location.origin}${window.location.pathname}#/codigoambar`;
    const shareData = {
      title: `${product.name} · Código Ámbar`,
      text: `${product.name} (${product.sku}) — ${product.shortDescription}`,
      url: shareUrl,
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }
      await navigator.clipboard?.writeText(`${shareData.title}\n${shareUrl}`);
      showToast(`Enlace copiado para compartir ${product.sku}`);
    } catch {
      /* usuario canceló diálogo nativo */
    }
  };

  // Conteos por unidad
  const unitCounts = useMemo(() => {
    const counts: Record<UnitId, number> = {
      todos: products.length,
      patrulla: 0,
      ambulancia: 0,
      moto: 0,
      grua: 0,
      montacargas: 0,
      seguridad: 0,
      bicicleta: 0,
    };
    products.forEach((p) => {
      p.units.forEach((u) => {
        counts[u] = (counts[u] || 0) + 1;
      });
    });
    return counts;
  }, [products]);

  const availableBadges = useMemo(() => {
    const seen = new Set<string>();
    products.forEach((p) => {
      if (p.active !== false && p.badge) seen.add(p.badge);
    });
    return Array.from(seen);
  }, [products]);

  const featuredProducts = useMemo(
    () => products.filter((p) => p.active !== false && !!p.badge).slice(0, 8),
    [products]
  );

  const displayedKits = useMemo(() => {
    const allKits = products.filter((p) => p.isKit);
    if (selectedUnit === 'todos') return allKits;
    const matching = allKits.filter((k) => k.units.includes(selectedUnit));
    return matching.length > 0 ? matching : allKits;
  }, [products, selectedUnit]);

  const categoryCounts = useMemo(() => {
    const pool = products.filter(
      (p) => p.active !== false && (selectedUnit === 'todos' || p.units.includes(selectedUnit))
    );
    const counts: Record<string, number> = { all: pool.length };
    for (const p of pool) counts[p.category] = (counts[p.category] ?? 0) + 1;
    return counts;
  }, [products, selectedUnit]);

  const activeFilterCount =
    (selectedBrand !== 'all' ? 1 : 0) +
    (priceFilter !== 'all' ? 1 : 0) +
    (sortBy !== 'relevance' ? 1 : 0) +
    (selectedBadge !== 'all' ? 1 : 0) +
    (selectedLightColor !== 'all' ? 1 : 0);

  const filteredProducts = useMemo(() => {
    let list = products.filter((p) => p.active !== false);

    // Los kits ya se muestran en su sección de arriba: en la vista general no se repiten.
    if (selectedCategory === 'all' && !searchQuery.trim() && !showOnlyFavorites && displayedKits.length > 0) {
      list = list.filter((p) => !p.isKit);
    }

    if (showOnlyFavorites) {
      list = list.filter((p) => favorites.includes(p.id));
    }

    if (selectedUnit !== 'todos') {
      list = list.filter((p) => p.units.includes(selectedUnit));
    }

    if (selectedCategory !== 'all') {
      list = list.filter((p) => p.category === selectedCategory);
    }

    if (selectedBrand !== 'all') {
      list = list.filter((p) => p.brand === selectedBrand);
    }

    if (selectedBadge !== 'all') {
      list = list.filter((p) => p.badge === selectedBadge);
    }

    if (selectedLightColor !== 'all') {
      list = list.filter((p) => p.lightMode === selectedLightColor);
    }

    if (priceFilter !== 'all') {
      list = list.filter((p) => {
        if (priceFilter === 'quote') return p.price === null;
        if (p.price === null) return false;
        if (priceFilter === 'under1500') return p.price < 1500;
        if (priceFilter === '1500to4500') return p.price >= 1500 && p.price <= 4500;
        if (priceFilter === 'over4500') return p.price > 4500;
        return true;
      });
    }

    if (searchQuery.trim() !== '') {
      const q = normalizeText(searchQuery.trim());
      list = list.filter(
        (p) =>
          normalizeText(p.name).includes(q) ||
          normalizeText(p.sku).includes(q) ||
          normalizeText(p.brand).includes(q) ||
          normalizeText(p.shortDescription).includes(q) ||
          normalizeText(p.description).includes(q)
      );
    }

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => {
        if (a.price === null && b.price === null) return 0;
        if (a.price === null) return 1;
        if (b.price === null) return -1;
        return a.price - b.price;
      });
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => {
        if (a.price === null && b.price === null) return 0;
        if (a.price === null) return 1;
        if (b.price === null) return -1;
        return b.price - a.price;
      });
    }

    return list;
  }, [
    products,
    showOnlyFavorites,
    favorites,
    selectedUnit,
    selectedCategory,
    selectedBrand,
    selectedBadge,
    selectedLightColor,
    priceFilter,
    searchQuery,
    sortBy,
    displayedKits,
  ]);

  const visibleProducts = filteredProducts.slice(0, visibleCount);
  const favoriteProducts = useMemo(
    () => products.filter((p) => favorites.includes(p.id)),
    [products, favorites]
  );

  const totalCartItems = cart.reduce((s, i) => s + i.quantity, 0);
  const totalCartSubtotal = cart.reduce(
    (s, i) => s + (i.product.price || 0) * i.quantity,
    0
  );
  const hasOnlyQuoteItems =
    cart.length > 0 && cart.every((i) => i.product.price === null);

  const anyModalOpen =
    showIntro ||
    isCartOpen ||
    !!activeProductModal ||
    isFavoritesModalOpen ||
    isCompareModalOpen ||
    isReviewModalOpen ||
    isAssistantModalOpen ||
    !!notifyProduct ||
    isQRModalOpen ||
    isPrivacyModalOpen;

  const resetFilters = () => {
    setSelectedUnit('todos');
    setSelectedCategory('all');
    setSelectedBrand('all');
    setSelectedBadge('all');
    setSelectedLightColor('all');
    setPriceFilter('all');
    setSortBy('relevance');
    setSearchQuery('');
    setShowOnlyFavorites(false);
  };

  return (
    <div
      className="min-h-screen bg-[#F6F7F9] text-[#0F172A] selection:bg-[#F59E0B] selection:text-[#0F172A]"
      style={{ fontFamily: "'Inter', system-ui, sans-serif" }}
    >
      {/* Franja superior sutil de escena */}
      <div
        className="h-1 w-full"
        style={{
          background: `linear-gradient(90deg, ${scene.beamLeftHex}, ${scene.beamRightHex})`,
        }}
      />

      {/* 1. INTRO CON VIDEO DEL ROBOT Y AUDIO APAGADO POR DEFECTO */}
      <AnimatePresence>
        {showIntro && (
          <IntroOverlay
            onEnter={() => {
              setShowIntro(false);
              setHeroRestartSignal((n) => n + 1);
              setIsAudioPlaying(true);
            }}
            isAudioPlaying={isAudioPlaying}
            onToggleAudio={handleToggleAudio}
            reducedMotion={reducedMotion}
          />
        )}
      </AnimatePresence>

      {/* 2. PROMO MODAL AL ENTRAR (UNA VEZ POR SESIÓN) */}
      <PromoModal
        promo={livePromo}
        enabled={!showIntro}
        onPasteQuoteClick={() => setIsCartOpen(true)}
      />

      {/* 3. HEADER BLANCO TRANSLÚCIDO CON BLUR */}
      <header className="sticky top-0 z-40 border-b border-[#E5E7EB] bg-white/88 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <img
              src={logoEscudo}
              alt="Escudo Código Ámbar"
              className="h-9 w-9 object-contain sm:h-10 sm:w-10"
            />
            <div>
              <span
                className="block text-xl leading-none font-extrabold tracking-wider text-[#0F172A] uppercase sm:text-2xl"
                style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
              >
                CÓDIGO <span className="text-[#D97706]">ÁMBAR</span>
              </span>
              <span className="hidden text-[11px] text-[#475569] sm:block">
                Torretas · Sirenas · Iluminación LED
              </span>
            </div>
          </button>

          {/* Navegación: una sola fila, sin botones que compitan con «Pedido» */}
          <nav aria-label="Secciones" className="hidden items-center gap-1 md:flex">
            {[
              { id: 'ca-catalogo', label: 'Catálogo' },
              { id: 'ca-unidades', label: 'Unidades' },
              { id: 'ca-kits', label: 'Kits' },
              { id: 'ca-contacto', label: 'Contacto' },
            ].map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => document.getElementById(l.id)?.scrollIntoView({ behavior: 'smooth' })}
                className="rounded-lg px-3 py-2 text-sm font-semibold text-[#334155] transition-colors hover:bg-[#F6F7F9] hover:text-[#0F172A] cursor-pointer"
              >
                {l.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setIsFavoritesModalOpen(true)}
              aria-label={`Ver favoritos (${favorites.length})`}
              className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-[#E5E7EB] bg-[#F6F7F9] text-[#334155] hover:border-[#DC2626] hover:text-[#DC2626] cursor-pointer"
            >
              <Heart
                size={18}
                className={favorites.length > 0 ? 'text-[#DC2626]' : ''}
                fill={favorites.length > 0 ? 'currentColor' : 'none'}
              />
              {favorites.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#DC2626] px-1 text-[10px] font-extrabold text-white">
                  {favorites.length}
                </span>
              )}
            </button>

            {/* Botón de carrito siempre en ámbar con texto oscuro #0F172A */}
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label={`Abrir carrito y cotización (${totalCartItems} artículos)`}
              className="flex h-11 items-center gap-2 rounded-xl bg-[#F59E0B] px-3.5 text-xs font-extrabold tracking-wide text-[#0F172A] uppercase shadow-xs transition-all hover:bg-[#FBBF24] cursor-pointer"
            >
              <ShoppingBag size={17} />
              <span className="hidden sm:inline">Pedido</span>
              <span className="rounded-md bg-[#0F172A]/12 px-1.5 py-0.5 text-xs tabular-nums">
                {totalCartItems}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* 4. SELECTOR DE UNIDAD EN DOUBLE-BEZEL (SIN REPETIR EL VIDEO DEL INTRO) */}
      <HeroAndUnitSelector
        selectedUnit={selectedUnit}
        onSelectUnit={(u) => setSelectedUnit(u)}
        selectedBrand={selectedBrand}
        onSelectBrand={(b) => {
          setSelectedBrand(b);
          catalogRef.current?.scrollIntoView({ behavior: 'smooth' });
        }}
        onScrollToCatalog={() =>
          catalogRef.current?.scrollIntoView({ behavior: 'smooth' })
        }
        onScrollToCall10Min={() =>
          leadBlocksRef.current?.scrollIntoView({ behavior: 'smooth' })
        }
        onOpenAssistant={() => setIsAssistantModalOpen(true)}
        isHeroAudioPlaying={isAudioPlaying}
        heroRestartSignal={heroRestartSignal}
        onToggleHeroAudio={handleToggleAudio}
        onHeroAudioEnded={() => setIsAudioPlaying(false)}
        reducedMotion={reducedMotion}
        unitCounts={unitCounts}
        featuredSlot={
          <FeaturedCarousel
            products={featuredProducts}
            reducedMotion={reducedMotion}
            onAddToCart={addToCart}
            onOpenDetail={setActiveProductModal}
          />
        }
      />

      {/* 6. CATÁLOGO INTERACTIVO CLARO */}
      <main
        id="ca-catalogo"
        ref={catalogRef}
        className="mx-auto max-w-7xl scroll-mt-20 px-4 pt-10 pb-12 sm:px-6 lg:px-8"
      >
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <div className="mb-1 inline-flex items-center gap-2 text-xs font-bold uppercase">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: scene.beamLeftHex }}
              />
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: scene.beamRightHex }}
              />
              <span className="text-[#475569]">Escena: {scene.label}</span>
            </div>
            <h2
              className="text-3xl font-extrabold tracking-tight text-[#0F172A] uppercase sm:text-4xl"
              style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
            >
              Catálogo de equipos · {scene.label}
            </h2>
            <p className="mt-1 text-xs text-[#475569] sm:text-sm">
              Toca el foquito de cualquier equipo para verlo encendido como de noche; tócalo otra vez para apagarlo.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-xl border-2 border-[#F59E0B] bg-[#FFFBEB] px-4 py-2 text-xs font-extrabold text-[#0F172A] uppercase transition-all hover:bg-[#F59E0B] cursor-pointer"
          >
            <FileSpreadsheet size={15} className="text-[#B45309]" />
            <span>¿Ya tienes cotización? Pégala aquí</span>
          </button>
        </div>

        {/* Catálogo: categorías a la izquierda (escritorio) y productos a la derecha */}
        <div className="lg:grid lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-8">
          <aside className="hidden lg:block" aria-label="Categorías">
            <div className="sticky top-24">
              <p className="mb-2 px-3 text-[11px] font-extrabold tracking-widest text-[#64748B] uppercase">Categorías</p>
              <ul className="space-y-0.5">
                {CATEGORIES.map((cat) => {
                  const active = selectedCategory === cat.id;
                  const count = categoryCounts[cat.id] ?? 0;
                  if (cat.id !== 'all' && count === 0) return null;
                  return (
                    <li key={cat.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedCategory(cat.id)}
                        aria-current={active ? 'true' : undefined}
                        className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-sm transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#0F172A] font-bold text-white'
                            : 'font-medium text-[#334155] hover:bg-white hover:text-[#0F172A]'
                        }`}
                      >
                        <span>{cat.label}</span>
                        <span className={`text-xs tabular-nums ${active ? 'text-[#FBBF24]' : 'text-[#94A3B8]'}`}>{count}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </aside>

          <div className="min-w-0">
            {/* Búsqueda + favoritos + un solo botón de filtros */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search
                  size={18}
                  className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#64748B]"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar por modelo, SKU o tipo de equipo"
                  aria-label="Buscar equipos en el catálogo"
                  className="min-h-[46px] w-full rounded-xl border border-[#CBD5E1] bg-white pr-10 pl-10 text-base text-[#0F172A] placeholder-[#64748B] focus:border-[#F59E0B] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Limpiar búsqueda"
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => setShowOnlyFavorites((v) => !v)}
                aria-pressed={showOnlyFavorites}
                aria-label={`Solo favoritos (${favorites.length})`}
                className={`flex min-h-[46px] shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-all cursor-pointer ${
                  showOnlyFavorites
                    ? 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B]'
                    : 'border-[#CBD5E1] bg-white text-[#334155] hover:border-[#DC2626]'
                }`}
              >
                <Heart size={16} className={showOnlyFavorites ? 'text-[#DC2626]' : ''} fill={showOnlyFavorites ? 'currentColor' : 'none'} />
                <span className="hidden sm:inline">Favoritos</span>
                {favorites.length > 0 && <span className="tabular-nums">{favorites.length}</span>}
              </button>
              <button
                type="button"
                onClick={() => setShowMoreFilters((v) => !v)}
                aria-expanded={showMoreFilters}
                className={`flex min-h-[46px] shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-all cursor-pointer ${
                  showMoreFilters || activeFilterCount > 0
                    ? 'border-[#F59E0B] bg-[#FFFBEB] text-[#92400E]'
                    : 'border-[#CBD5E1] bg-white text-[#334155] hover:border-[#F59E0B]'
                }`}
              >
                <SlidersHorizontal size={16} />
                <span className="hidden sm:inline">Filtros</span>
                {activeFilterCount > 0 && (
                  <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#F59E0B] px-1 text-[10px] font-extrabold text-[#0F172A]">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            </div>

            {/* Categorías en celular y tableta: una tira deslizable */}
            <div ref={categoryStripRef} className="mt-3 -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] lg:hidden">
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat.id;
                const count = categoryCounts[cat.id] ?? 0;
                if (cat.id !== 'all' && count === 0) return null;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`min-h-[40px] shrink-0 rounded-full border px-3.5 text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? 'border-[#0F172A] bg-[#0F172A] text-white'
                        : 'border-[#E5E7EB] bg-white text-[#334155]'
                    }`}
                  >
                    {cat.id === 'all' ? 'Todo' : cat.label}
                  </button>
                );
              })}
            </div>
            <ScrollRail targetRef={categoryStripRef} className="lg:hidden" />

            {/* Panel de filtros (plegado por defecto) */}
            {showMoreFilters && (
              <div className="mt-3 space-y-3 rounded-2xl border border-[#E5E7EB] bg-white p-4">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <div className="relative">
                <select
                  value={selectedBrand}
                  onChange={(e) =>
                    setSelectedBrand(e.target.value as BrandName | 'all')
                  }
                  aria-label="Filtrar por línea o marca"
                  className="min-h-[46px] w-full appearance-none rounded-xl border border-[#CBD5E1] bg-[#F6F7F9] pr-8 pl-3 text-xs font-semibold text-[#0F172A] focus:border-[#F59E0B] focus:bg-white focus:outline-none cursor-pointer"
                >
                  <option value="all">Todas las líneas</option>
                  {BRANDS.map((b) => (
                    <option key={b.name} value={b.name}>
                      {b.name}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={14}
                  className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-[#475569]"
                />
              </div>

              <div className="relative">
                <select
                  value={priceFilter}
                  onChange={(e) => setPriceFilter(e.target.value as PriceFilter)}
                  aria-label="Filtrar por rango de precio"
                  className="min-h-[46px] w-full appearance-none rounded-xl border border-[#CBD5E1] bg-[#F6F7F9] pr-8 pl-3 text-xs font-semibold text-[#0F172A] focus:border-[#F59E0B] focus:bg-white focus:outline-none cursor-pointer"
                >
                  <option value="all">Todos los precios</option>
                  <option value="under1500">Hasta $1,500 MXN</option>
                  <option value="1500to4500">$1,500 – $4,500 MXN</option>
                  <option value="over4500">Más de $4,500 MXN</option>
                  <option value="quote">Solo «Cotizar»</option>
                </select>
                <ChevronDown
                  size={14}
                  className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-[#475569]"
                />
              </div>

              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  aria-label="Ordenar productos"
                  className="min-h-[46px] w-full appearance-none rounded-xl border border-[#CBD5E1] bg-[#F6F7F9] pr-8 pl-3 text-xs font-semibold text-[#0F172A] focus:border-[#F59E0B] focus:bg-white focus:outline-none cursor-pointer"
                >
                  <option value="relevance">Orden: Relevancia</option>
                  <option value="price-asc">Precio: Menor a mayor</option>
                  <option value="price-desc">Precio: Mayor a menor</option>
                </select>
                <SlidersHorizontal
                  size={13}
                  className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-[#475569]"
                />
              </div>
                </div>
                <div className="flex flex-col gap-2.5 border-t border-[#E5E7EB] pt-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            {availableBadges.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold tracking-wider text-[#475569] uppercase">
                  Etiqueta:
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedBadge('all')}
                  aria-pressed={selectedBadge === 'all'}
                  className={`min-h-[36px] rounded-full border px-3 py-1 text-xs font-bold transition-all cursor-pointer ${
                    selectedBadge === 'all'
                      ? 'border-[#0F172A] bg-[#0F172A] text-white'
                      : 'border-[#E5E7EB] bg-[#F6F7F9] text-[#334155] hover:border-[#CBD5E1]'
                  }`}
                >
                  Todas
                </button>
                {availableBadges.map((badgeLabel) => {
                  const active = selectedBadge === badgeLabel;
                  return (
                    <button
                      key={badgeLabel}
                      type="button"
                      onClick={() => setSelectedBadge(active ? 'all' : badgeLabel)}
                      aria-pressed={active}
                      className={`min-h-[36px] rounded-full border px-3 py-1 text-xs font-extrabold transition-all cursor-pointer ${
                        active
                          ? 'border-[#F59E0B] bg-[#F59E0B] text-[#0F172A] shadow-2xs'
                          : 'border-[#E5E7EB] bg-white text-[#0F172A] hover:border-[#F59E0B]'
                      }`}
                    >
                      {badgeLabel}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold tracking-wider text-[#475569] uppercase">
                Color de luz:
              </span>
              <button
                type="button"
                onClick={() => setSelectedLightColor('all')}
                aria-pressed={selectedLightColor === 'all'}
                className={`min-h-[36px] rounded-full border px-3 py-1 text-xs font-bold transition-all cursor-pointer ${
                  selectedLightColor === 'all'
                    ? 'border-[#0F172A] bg-[#0F172A] text-white'
                    : 'border-[#E5E7EB] bg-[#F6F7F9] text-[#334155] hover:border-[#CBD5E1]'
                }`}
              >
                Todos
              </button>
              {LIGHT_COLOR_FILTERS.map((cf) => {
                const active = selectedLightColor === cf.id;
                return (
                  <button
                    key={cf.id}
                    type="button"
                    onClick={() => setSelectedLightColor(active ? 'all' : cf.id)}
                    aria-pressed={active}
                    className={`flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? 'border-[#0F172A] bg-[#FFFBEB] text-[#0F172A] ring-1 ring-[#F59E0B]'
                        : 'border-[#E5E7EB] bg-white text-[#334155] hover:border-[#CBD5E1]'
                    }`}
                  >
                    <span
                      className="h-3 w-3 shrink-0 rounded-full ring-1 ring-black/15"
                      style={{ background: cf.dotStyle }}
                    />
                    <span>{cf.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
              </div>
            )}

        {/* Contador de resultados */}
        <div className="mt-4 mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#475569]">
          <span>
            Mostrando <strong className="text-[#0F172A]">{visibleProducts.length}</strong> de{' '}
            <strong className="text-[#0F172A]">{filteredProducts.length}</strong> equipos
            {selectedUnit !== 'todos' ? ` compatibles con ${scene.label}` : ''}
          </span>

          {(selectedUnit !== 'todos' ||
            selectedCategory !== 'all' ||
            selectedBrand !== 'all' ||
            selectedBadge !== 'all' ||
            selectedLightColor !== 'all' ||
            priceFilter !== 'all' ||
            searchQuery !== '' ||
            showOnlyFavorites) && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3 py-1.5 font-bold text-[#0F172A] hover:border-[#F59E0B] cursor-pointer"
            >
              <RotateCcw size={13} />
              <span>Restablecer filtros</span>
            </button>
          )}
        </div>

        {/* Rejilla de tarjetas blancas o Estado Vacío */}
        {filteredProducts.length === 0 ? (
          <div className="rounded-3xl border border-[#E5E7EB] bg-white px-6 py-16 text-center shadow-2xs">
            <p
              className="text-2xl font-extrabold text-[#0F172A] uppercase"
              style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
            >
              No encontramos equipos con esa combinación de filtros
            </p>
            <p className="mx-auto mt-2 max-w-md text-xs text-[#475569]">
              Limpia los filtros o escríbenos el modelo o marca que buscas en el carrito para cotizarlo directamente por WhatsApp.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-[44px] rounded-xl bg-[#F59E0B] px-5 py-2.5 text-xs font-extrabold text-[#0F172A] uppercase cursor-pointer"
              >
                Ver todos los equipos
              </button>
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="min-h-[44px] rounded-xl border border-[#CBD5E1] bg-[#F6F7F9] px-5 py-2.5 text-xs font-bold text-[#0F172A] cursor-pointer"
              >
                Pegar mi cotización especial
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3 2xl:grid-cols-4">
              {visibleProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isFavorite={favorites.includes(product.id)}
                  isCompared={compareList.some((c) => c.id === product.id)}
                  cartQty={
                    cart.find((item) => item.product.id === product.id)?.quantity || 0
                  }
                  reducedMotion={reducedMotion}
                  onToggleFavorite={toggleFavorite}
                  onToggleCompare={toggleCompare}
                  onAddToCart={addToCart}
                  onUpdateCartQty={updateCartQty}
                  onRemoveFromCart={removeFromCart}
                  onOpenDetail={setActiveProductModal}
                  onOpenNotify={setNotifyProduct}
                  onShare={handleShareProduct}
                />
              ))}
            </div>

            {/* Paginación "Ver más" */}
            {visibleCount < filteredProducts.length && (
              <div className="mt-9 flex justify-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + 10)}
                  className="flex min-h-[50px] items-center gap-2 rounded-2xl bg-[#F59E0B] px-8 py-3 text-sm font-extrabold tracking-wide text-[#0F172A] uppercase shadow-sm transition-all hover:bg-[#FBBF24] cursor-pointer"
                  style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: '1.08rem' }}
                >
                  <span>
                    Ver más equipos ({filteredProducts.length - visibleCount} restantes)
                  </span>
                </button>
              </div>
            )}

          </>
        )}
          </div>
        </div>
      </main>

      {/* 6b. KITS: después del catálogo, como venta extra (antes estaban arriba y estorbaban) */}
      <KitsShowcase
        kits={displayedKits}
        accentHex={scene.primaryHex}
        onAddToCart={addToCart}
        onOpenDetail={setActiveProductModal}
        favoriteIds={favorites}
        onToggleFavorite={toggleFavorite}
      />


      {/* 7. POR QUÉ NOSOTROS: garantía, envío y cotización (Código Ámbar solo vende, no instala) */}
      <TrustGuaranteeStrip />

      {/* 8. CONTACTO: te llamamos + cita previa. Las reseñas viven en el botón «Opina». */}
      <LeadCaptureBlocks sectionRef={leadBlocksRef} />

      {/* 9. FOOTER EN #0F172A */}
      <CodigoAmbarFooter
        onOpenPrivacy={() => setIsPrivacyModalOpen(true)}
        onOpenQR={() => setIsQRModalOpen(true)}
      />

      {/* BARRA FLOTANTE DE COMPARADOR */}
      <CompareFloatingBar
        items={compareList}
        onOpenModal={() => setIsCompareModalOpen(true)}
        onRemove={(id) =>
          setCompareList((prev) => prev.filter((p) => p.id !== id))
        }
        onClear={() => setCompareList([])}
      />

      {/* COLUMNA FLOTANTE DERECHA: MI PEDIDO -> OPINA -> VOLVER ARRIBA */}
      <FloatingActions
        totalItems={totalCartItems}
        totalSubtotal={totalCartSubtotal}
        hasOnlyQuoteItems={hasOnlyQuoteItems}
        showScrollTop={showScrollTop}
        hasCompareBar={compareList.length > 0}
        hidden={anyModalOpen}
        reducedMotion={reducedMotion}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenReviews={() => setIsReviewModalOpen(true)}
        onScrollTop={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      />

      {/* TOAST DE FEEDBACK */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed top-20 left-1/2 z-[100] flex max-w-[90vw] -translate-x-1/2 items-center gap-2.5 rounded-2xl border border-[#E5E7EB] bg-[#0F172A] px-4 py-3 text-xs font-bold text-white shadow-2xl"
          >
            <span className="h-2 w-2 shrink-0 rounded-full bg-[#F59E0B]" />
            <span className="truncate">{toastMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODALES */}
      <ProductModal
        product={activeProductModal}
        isFavorite={
          activeProductModal ? favorites.includes(activeProductModal.id) : false
        }
        isCompared={
          activeProductModal
            ? compareList.some((c) => c.id === activeProductModal.id)
            : false
        }
        reducedMotion={reducedMotion}
        onClose={() => setActiveProductModal(null)}
        onToggleFavorite={toggleFavorite}
        onToggleCompare={toggleCompare}
        onAddToCart={addToCart}
        onOpenNotify={setNotifyProduct}
      />

      <CartDrawer
        isOpen={isCartOpen}
        items={cart}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={updateCartQty}
        onRemove={removeFromCart}
        onClearCart={() => setCart([])}
        onValidateCoupon={async (rawCode) => {
          const clean = rawCode.trim().toUpperCase();
          if (!clean) return null;
          const found = adminCoupons.find((c) => c.active && c.code.toUpperCase() === clean);
          if (found) {
            return found.discountType === 'percentage'
              ? { code: found.code, percent: found.discountValue }
              : { code: found.code, amount: found.discountValue };
          }
          return validateDemoCoupon(clean);
        }}
      />

      <ReviewsModal
        open={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        reviews={approvedReviews.length > 0 ? approvedReviews : DEMO_REVIEW_ITEMS}
        products={products.map((p) => ({ id: p.id, name: p.name }))}
        onSubmit={async (r) => {
          await submitReview({
            name: r.name,
            rating: r.rating,
            comment: r.comment,
            productName: products.find((p) => p.id === r.productId)?.name,
          });
        }}
      />

      <RobotAssistantModal
        open={isAssistantModalOpen}
        products={products}
        onClose={() => setIsAssistantModalOpen(false)}
        onSelectUnit={(u) => {
          setSelectedUnit(u);
          catalogRef.current?.scrollIntoView({ behavior: 'smooth' });
        }}
        onOpenDetail={setActiveProductModal}
        onAddToCart={addToCart}
      />

      <CompareModal
        isOpen={isCompareModalOpen}
        items={compareList}
        onClose={() => setIsCompareModalOpen(false)}
        onRemove={(id) =>
          setCompareList((prev) => prev.filter((p) => p.id !== id))
        }
        onAddToCart={addToCart}
      />

      <FavoritesModal
        isOpen={isFavoritesModalOpen}
        products={favoriteProducts}
        onClose={() => setIsFavoritesModalOpen(false)}
        onRemoveFavorite={toggleFavorite}
        onAddToCart={addToCart}
        onOpenDetail={setActiveProductModal}
      />

      <NotifyModal
        product={notifyProduct}
        onClose={() => setNotifyProduct(null)}
      />

      <QRModal isOpen={isQRModalOpen} onClose={() => setIsQRModalOpen(false)} />

      <PrivacyModal
        isOpen={isPrivacyModalOpen}
        onClose={() => setIsPrivacyModalOpen(false)}
      />
    </div>
  );
}
