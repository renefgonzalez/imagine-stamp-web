export type UnitId =
  | 'todos'
  | 'patrulla'
  | 'ambulancia'
  | 'moto'
  | 'grua'
  | 'montacargas'
  | 'seguridad'
  | 'bicicleta';

export type CategoryId =
  | 'all'
  | 'kits'
  | 'torretas'
  | 'mini-burbujas'
  | 'sirenas-bocinas'
  | 'visera-parrilla-estrobos'
  | 'barras-controladores'
  | 'alarmas-reversa'
  | 'radios-bici';

export type LightGlowMode = 'red-blue' | 'red' | 'amber' | 'blue' | 'red-white';

export type ProductBadge = 'Más vendido' | 'Nuevo' | 'Oferta';

export type BrandName =
  | 'Código Ámbar'
  | 'Whelen'
  | 'Federal Signal'
  | 'STL'
  | 'Epcom'
  | 'ECCO'
  | 'ICOM';

export interface ProductSpecs {
  voltage: string;
  power: string;
  decibels?: string;
  mounting: string;
  protection: string;
  warranty: string;
  dimensions?: string;
}

export interface AmbarProduct {
  id: string;
  sku: string;
  name: string;
  shortDescription: string;
  description: string;
  category: Exclude<CategoryId, 'all'>;
  units: Exclude<UnitId, 'todos'>[];
  brand: BrandName;
  /** null = "Cotizar" (~30% del catálogo) */
  price: number | null;
  originalPrice?: number;
  badge?: ProductBadge;
  outOfStock?: boolean;
  active?: boolean;
  lightMode: LightGlowMode;
  /** Enlace opcional de YouTube o TikTok (solo URL, nada se sube a Supabase) */
  videoUrl?: string;
  images: string[];
  alt: string;
  specs: ProductSpecs;
  isKit?: boolean;
  kitIncludes?: string[];
  kitSavings?: number;
}

export interface CartItem {
  product: AmbarProduct;
  quantity: number;
}

export interface CustomerCheckoutInfo {
  name: string;
  phone: string;
  companyOrAgency: string;
  deliveryMethod: 'Envío gratis a domicilio' | 'Recoger en CDMX con cita';
  address: string;
  cityState: string;
  locationUrl?: string;
  paymentMethod: 'Transferencia SPEI' | 'Efectivo en mostrador' | 'Tarjeta (próximamente)';
  cashAmount: string;
  couponCode?: string;
  competitorQuote: string;
  notes: string;
}

export interface CouponResult {
  code: string;
  percent?: number;
  amount?: number;
}

export interface ReviewItem {
  id: string;
  name: string;
  rating: 1 | 2 | 3 | 4 | 5;
  comment: string;
  productName?: string;
  createdAt: string;
  isExample?: boolean;
}

export interface UnitSceneConfig {
  id: UnitId;
  label: string;
  shortLabel: string;
  subtitle: string;
  heroHeadline: string;
  heroDescription: string;
  primaryHex: string;
  secondaryHex: string;
  beamLeftHex: string;
  beamRightHex: string;
  badgeText: string;
}
