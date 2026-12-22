import { AmbarProduct } from '../types';

import imgKitPatrulla from '../assets/products/kit-patrulla-pro.webp';
import imgKitAmbulancia from '../assets/products/kit-ambulancia-pro.webp';
import imgKitMoto from '../assets/products/kit-moto-pro.webp';

import imgVtg48rb1 from '../assets/products/torreta-vtg48rb-1.webp';
import imgVtg48rb3 from '../assets/products/torreta-vtg48rb-3.webp';
import imgMegalux1 from '../assets/products/torreta-megalux-1.webp';
import imgMegalux2 from '../assets/products/torreta-megalux-2.webp';
import imgMegalux3 from '../assets/products/torreta-megalux-3.webp';
import imgCob205rb1 from '../assets/products/torreta-cob205rb-1.webp';
import imgCob205rb2 from '../assets/products/torreta-cob205rb-2.webp';

import imgVtg48r1 from '../assets/products/torreta-vtg48r-1.webp';
import imgX67r1 from '../assets/products/torreta-x67r-1.webp';
import imgPerimetral295_1 from '../assets/products/perimetral-295r-1.webp';
import imgPerimetral295_2 from '../assets/products/perimetral-295r-2.webp';
import imgPerimetral595_1 from '../assets/products/perimetral-595r-1.webp';

import imgCob205a1 from '../assets/products/torreta-cob205a-1.webp';
import imgCob205a2 from '../assets/products/torreta-cob205a-2.webp';
import imgCobE202a1 from '../assets/products/torreta-cobe202a-1.webp';

import imgMiniC403_1 from '../assets/products/minitorreta-c403-1.webp';
import imgMiniC403_2 from '../assets/products/minitorreta-c403-2.webp';
import imgMiniKf26_1 from '../assets/products/minitorreta-kf26-1.webp';
import imgMiniKf26_2 from '../assets/products/minitorreta-kf26-2.webp';

import imgBurbujaWl57 from '../assets/products/burbuja-wl57-1.webp';
import imgBurbujaWl100 from '../assets/products/burbuja-wl100-1.webp';

import imgMotoPvm12r from '../assets/products/moto-pvm12r-1.webp';
import imgMotoXmwl1 from '../assets/products/moto-xmwl100-1.webp';
import imgMotoXmwl2 from '../assets/products/moto-xmwl100-2.webp';

import imgSirena100_1 from '../assets/products/sirena-100ad-1.webp';
import imgSirena100_2 from '../assets/products/sirena-100ad-2.webp';
import imgSirenaHt85 from '../assets/products/sirena-ht85-1.webp';
import imgSirenaMotoM30 from '../assets/products/sirena-moto-m30.webp';
import imgSirenaMotoScs from '../assets/products/sirena-moto-scs1000-box.webp';

import imgBocinaXyd200 from '../assets/products/bocina-xyd200.webp';
import imgBocinaPvha4100 from '../assets/products/bocina-pvha4100.webp';
import imgBocinaEs333 from '../assets/products/bocina-es333.webp';

import imgEstrobosFederal from '../assets/products/estrobos-federal.webp';
import imgEstrobosPve8c from '../assets/products/estrobos-pve8c.webp';
import imgViseraXll106 from '../assets/products/visera-xll106rb.webp';
import imgViseraPvt18 from '../assets/products/visera-pvt18rb.webp';
import imgParrillaPvc3_1 from '../assets/products/parrilla-pvc3-1.webp';
import imgParrillaPvc3_2 from '../assets/products/parrilla-pvc3-2.webp';
import imgParrillaPvc4_1 from '../assets/products/parrilla-pvc4-1.webp';

import imgBarraXll1084_1 from '../assets/products/barra-xll1084-1.webp';
import imgBarraXll1084_2 from '../assets/products/barra-xll1084-2.webp';
import imgBarraX3214 from '../assets/products/barra-x3214-1.webp';

import imgControladorSsw7l from '../assets/products/controlador-ssw7l.webp';
import imgControladorX303n from '../assets/products/controlador-x303n.webp';

import imgAlarmaX600 from '../assets/products/alarma-x600.webp';
import imgAlarmaSa951 from '../assets/products/alarma-sa951.webp';

import imgRadioIcf3003 from '../assets/products/radio-icf3003.webp';
import imgRadioIcf3013 from '../assets/products/radio-icf3013.webp';
import imgRadioMovil5023 from '../assets/products/radio-movil-icf5023.webp';

import imgBiciCa75 from '../assets/products/bici-ca75.webp';
import imgBiciCa48 from '../assets/products/bici-ca48.webp';

// 30 productos fieles a los SKUs y líneas reales de codigoambar.com:
// Línea propia "Código Ámbar" donde el sitio no muestra marca externa, y marcas reales
// (ECCO, Epcom, Federal Signal, ICOM) únicamente donde la ficha original las incluye.
// Mezcla: 21 con precio ficticio realista (70%) y 9 con "Cotizar" (30%).
export const INITIAL_PRODUCTS: AmbarProduct[] = [
  // ── KITS SUGERIDOS (3 paquetes con ahorro visible) ───────────────────────
  {
    id: 'kit-patrulla',
    sku: 'KIT-PATRULLA',
    name: 'Kit Patrulla Completo: Torreta CA64RB + Sirena CAT8 + Bocina CA15',
    shortDescription: 'Torreta LED rojo/azul con controlador, sirena a control remoto de 100 W y bocina de uso rudo.',
    description: 'Paquete sugerido para equipar unidades policiales con una sola compra. Integra torreta de bajo perfil CA64RB en rojo/azul, sirena con mando remoto CAT8 y bocina de 100 W CA15 lista para instalar.',
    category: 'kits',
    units: ['patrulla'],
    brand: 'Código Ámbar',
    price: 10890,
    originalPrice: 12690,
    badge: 'Más vendido',
    lightMode: 'red-blue',
    images: [imgKitPatrulla, imgVtg48rb1, imgSirenaHt85, imgBocinaXyd200],
    alt: 'Kit completo para patrulla Código Ámbar con torreta LED rojo azul CA64RB, sirena CAT8 y bocina CA15',
    isKit: true,
    kitIncludes: ['Torreta LED Rojo/Azul CA64RB', 'Sirena a Control Remoto CAT8 (100 W)', 'Bocina de Uso Rudo CA15 (100 W)', 'Herrajes de montaje incluidos'],
    kitSavings: 1800,
    specs: {
      voltage: '12 VDC',
      power: 'Torreta LED + Sirena 100 W',
      decibels: '120 dB con bocina 100 W',
      mounting: 'Ganchos de sujeción a toldo y soporte para bocina',
      protection: 'Sellado contra lluvia y polvo',
      warranty: 'Hasta 5 años de garantía',
    },
  },
  {
    id: 'kit-ambulancia',
    sku: 'KIT-AMBULANCIA',
    name: 'Kit Ambulancia: Torreta Roja CA-290X + 2 Luces CA5R + Sirena CA109',
    shortDescription: 'Torreta LED roja con módulos ICE, par de luces perimetrales de 66 LEDs y sirena electrónica de 100 W.',
    description: 'Configuración integral de señalización visual y acústica para ambulancias y unidades de rescate. Incluye torreta roja CA-290X, dos luces de advertencia laterales CA5R y sirena CA109 de 6 tonos con micrófono.',
    category: 'kits',
    units: ['ambulancia'],
    brand: 'Código Ámbar',
    price: 9650,
    originalPrice: 11200,
    badge: 'Oferta',
    lightMode: 'red-white',
    images: [imgKitAmbulancia, imgVtg48r1, imgPerimetral295_1, imgSirena100_1],
    alt: 'Kit para ambulancia Código Ámbar con torreta roja CA-290X, luces perimetrales CA5R y sirena CA109',
    isKit: true,
    kitIncludes: ['Torreta LED Roja CA-290X', '2 Luces Perimetrales CA5R (66 LEDs)', 'Sirena Electrónica CA109 (100 W)', 'Bocina de 100 W incluida'],
    kitSavings: 1550,
    specs: {
      voltage: '12 VDC',
      power: 'Iluminación LED + Sirena 100 W',
      decibels: '6 tonos de emergencia y perifoneo',
      mounting: 'Montaje en toldo + superficie lateral',
      protection: 'Uso exterior automotriz',
      warranty: 'Hasta 5 años de garantía',
    },
  },
  {
    id: 'kit-moto',
    sku: 'KIT-MOTO',
    name: 'Kit Motopatrulla: Torreta Telescópica MOT-3302-MT + Sirena 30 W + 2 Luces CA29RB',
    shortDescription: 'Torreta telescópica trasera de 12 LEDs, sirena/bocina de 30 W y par de módulos auxiliares.',
    description: 'Paquete diseñado para motocicletas de patrullaje, tránsito y escolta. Bajo consumo a 12 VDC con mástil trasero extensible MOT-3302-MT, sirena MOT-CA3209 de 105 dB y dos luces auxiliares CA29RB.',
    category: 'kits',
    units: ['moto'],
    brand: 'Código Ámbar',
    price: 3890,
    originalPrice: 4590,
    badge: 'Nuevo',
    lightMode: 'red-blue',
    images: [imgKitMoto, imgMotoPvm12r, imgSirenaMotoM30, imgParrillaPvc3_1],
    alt: 'Kit para motopatrulla Código Ámbar con torreta telescópica MOT-3302-MT, sirena de 30 watts y módulos LED',
    isKit: true,
    kitIncludes: ['Torreta Telescópica MOT-3302-MT', 'Sirena/Bocina Moto MOT-CA3209 (30 W)', '2 Luces Auxiliares CA29RB (3 LEDs)'],
    kitSavings: 700,
    specs: {
      voltage: '12 VDC',
      power: 'Sistema LED + Sirena 30 W',
      decibels: '105 dB',
      mounting: 'Base trasera telescópica y soportes frontales',
      protection: 'Sellado IP67 contra intemperie',
      warranty: 'Hasta 3 años de garantía',
    },
  },

  // ── TORRETAS LARGAS Y DE MOTO (SKUs exactos de codigoambar.com) ──────────
  {
    id: 'ca64rb',
    sku: 'CA64RB',
    name: 'Torreta LED Bajo Perfil Rojo/Azul CA64RB',
    shortDescription: 'Módulos con tecnología óptica ICE, perfil aerodinámico y controlador digital de cabina.',
    description: 'Torreta de LEDs en color rojo/azul con módulos de tecnología ICE de alta visibilidad diurna y nocturna. Incluye luces de acercamiento, callejoneras laterales y mando cableado para selección de patrones.',
    category: 'torretas',
    units: ['patrulla'],
    brand: 'Código Ámbar',
    price: 6490,
    badge: 'Más vendido',
    lightMode: 'red-blue',
    images: [imgVtg48rb1, imgVtg48rb3],
    alt: 'Torreta LED en color rojo y azul modelo CA64RB con controlador digital',
    specs: {
      voltage: '12–24 VDC',
      power: 'Módulos LED tecnología ICE',
      mounting: 'Ganchos ajustables al marco de la unidad',
      protection: 'IP67 · SAE',
      warranty: 'Hasta 5 años de garantía',
    },
  },
  {
    id: 'ca88rb',
    sku: 'CA88RB',
    name: 'Torreta LED Aluminio Extruido Rojo/Azul CA88RB',
    shortDescription: 'Cubiertas de aluminio extruido de alta resistencia y domos transparentes con módulos rojo/azul.',
    description: 'Torreta larga en tecnología de LEDs rojo/azul con estructura reforzada en aluminio extruido para operación continua en unidades de seguridad pública y patrullaje carretero.',
    category: 'torretas',
    units: ['patrulla'],
    brand: 'Código Ámbar',
    price: null, // Cotizar
    badge: 'Más vendido',
    lightMode: 'red-blue',
    images: [imgMegalux1, imgMegalux2, imgMegalux3],
    alt: 'Torreta LED rojo y azul con cubiertas de aluminio extruido modelo CA88RB',
    specs: {
      voltage: '12 VDC',
      power: 'LEDs de 3 W de alta intensidad',
      mounting: 'Soportes laterales para toldo vehicular',
      protection: 'IP67 · SAE',
      warranty: 'Hasta 4 años de garantía',
    },
  },
  {
    id: 'ca293rb',
    sku: 'CA293RB',
    name: 'Torreta LED Rojo/Azul 16 Patrones CA293RB',
    shortDescription: 'Domos bicolores en policarbonato, 16 patrones de destello seleccionables y alimentación a 12 VDC.',
    description: 'Torreta en tecnología de LEDs color rojo y azul con 16 secuencias de destello. Excelente visibilidad en 360° y bajo consumo eléctrico para patrullas municipales y unidades de reacción.',
    category: 'torretas',
    units: ['patrulla', 'seguridad'],
    brand: 'Código Ámbar',
    price: 4250,
    originalPrice: 4890,
    badge: 'Oferta',
    lightMode: 'red-blue',
    images: [imgCob205rb1, imgCob205rb2],
    alt: 'Torreta LED bicolor rojo y azul de 16 patrones modelo CA293RB',
    specs: {
      voltage: '12 VDC',
      power: 'Paneles LED de alto brillo (16 patrones)',
      mounting: 'Patas de sujeción con goma protectora',
      protection: 'IP67 sellado contra lluvia',
      warranty: 'Hasta 3 años de garantía',
    },
  },
  {
    id: 'ca-290x',
    sku: 'CA-290X',
    name: 'Torreta LED Color Rojo para Ambulancia CA-290X',
    shortDescription: 'Configuración en color rojo con módulos de tecnología ICE y controlador de funciones en cabina.',
    description: 'Torreta larga de LEDs en color rojo diseñada para ambulancias, unidades de rescate y emergencias médicas. Perfil delgado que reduce la resistencia al viento e incorpora luces blancas auxiliares.',
    category: 'torretas',
    units: ['ambulancia'],
    brand: 'Código Ámbar',
    price: null, // Cotizar
    lightMode: 'red-white',
    images: [imgVtg48r1, imgX67r1],
    alt: 'Torreta LED en color rojo para ambulancia modelo CA-290X con controlador',
    specs: {
      voltage: '12–24 VDC',
      power: 'Módulos LED tecnología ICE',
      mounting: 'Permanente o ganchos a marco',
      protection: 'IP67 · SAE',
      warranty: 'Hasta 5 años de garantía',
    },
  },
  {
    id: 'ca-te290',
    sku: 'CA-TE290',
    name: 'Torreta de Emergencia LED Ámbar Larga CA-TE290',
    shortDescription: 'Visibilidad ámbar de 360° en 120 cm de largo para grúas, plataformas de arrastre y auxilio vial.',
    description: 'Torreta larga de emergencia en tecnología de LEDs color ámbar, ideal para grúas, vehículos de mantenimiento carretero y transporte de carga.',
    category: 'torretas',
    units: ['grua', 'seguridad'],
    brand: 'Código Ámbar',
    price: 3980,
    badge: 'Más vendido',
    lightMode: 'amber',
    images: [imgCob205a1, imgCob205a2, imgCobE202a1],
    alt: 'Torreta larga de emergencia LED color ámbar de 120 cm modelo CA-TE290 para grúas',
    specs: {
      voltage: '12–24 VDC',
      power: 'Bloques LED ámbar 360°',
      mounting: 'Soportes ajustables con herrajes',
      protection: 'IP67 uso exterior',
      warranty: 'Hasta 4 años de garantía',
      dimensions: '120 × 40 × 17 cm',
    },
  },
  {
    id: 'mot-3302',
    sku: 'MOT-3302-MT',
    name: 'Torreta Telescópica Trasera para Motocicleta MOT-3302-MT',
    shortDescription: 'Mástil extensible con cabezal de 12 LEDs de alto brillo a 12 VDC para motopatrulla.',
    description: 'Torreta telescópica trasera para motocicleta con 12 LEDs de alta luminosidad. Permite ajustar la altura por encima del conductor para visibilidad completa en 360°.',
    category: 'torretas',
    units: ['moto'],
    brand: 'Código Ámbar',
    price: 1890,
    lightMode: 'red',
    images: [imgMotoPvm12r, imgMotoXmwl1],
    alt: 'Torreta telescópica trasera de 12 LEDs para motocicleta modelo MOT-3302-MT',
    specs: {
      voltage: '12 VDC',
      power: '12 LEDs de alto brillo',
      mounting: 'Telescópico trasero para motocicleta',
      protection: 'Sellado contra lluvia y vibración',
      warranty: 'Hasta 3 años de garantía',
    },
  },
  {
    id: 'mot-4120',
    sku: 'MOT-4120-RBA',
    name: 'Torreta Telescópica 9 LEDs para Motocicleta MOT-4120-RBA',
    shortDescription: '9 LEDs de 3 W de potencia a 12 VDC con tubo telescópico reforzado contra vibración.',
    description: 'Torreta telescópica para motocicleta equipada con 9 LEDs de 3 W de potencia para máxima señalización preventiva y policial en unidades de dos ruedas.',
    category: 'torretas',
    units: ['moto'],
    brand: 'Código Ámbar',
    price: null, // Cotizar
    lightMode: 'red-blue',
    images: [imgMotoXmwl1, imgMotoXmwl2],
    alt: 'Torreta telescópica de 9 LEDs de 3 watts para motocicleta modelo MOT-4120-RBA',
    specs: {
      voltage: '12 VDC',
      power: '9 LEDs × 3 W (27 W)',
      mounting: 'Brida trasera con mástil extensible',
      protection: 'Resistente a intemperie',
      warranty: 'Hasta 4 años de garantía',
    },
  },

  // ── MINI TORRETAS Y BURBUJAS ─────────────────────────────────────────────
  {
    id: 'ca-b6545',
    sku: 'CA-B6545',
    name: 'Mini Torreta Preventiva LED Ámbar CA-B6545',
    shortDescription: 'Domo de policarbonato transparente con módulos LED ámbar y cable conector para encendedor.',
    description: 'Mini torreta preventiva de LEDs con domo de policarbonato resistente a impactos. Fácil colocación y retiro para camionetas de supervisión, seguridad privada, escoltas y grúas.',
    category: 'mini-burbujas',
    units: ['grua', 'seguridad', 'montacargas'],
    brand: 'Código Ámbar',
    price: 1190,
    badge: 'Más vendido',
    lightMode: 'amber',
    images: [imgMiniC403_1, imgMiniC403_2],
    alt: 'Mini torreta preventiva LED ámbar con domo de policarbonato modelo CA-B6545',
    specs: {
      voltage: '12–24 VDC (conector a encendedor)',
      power: 'Paneles LED de alta visibilidad',
      mounting: 'Base magnética o fija',
      protection: 'IP67 domo de policarbonato',
      warranty: 'Hasta 3 años de garantía',
      dimensions: '33.5 × 21.5 × 7.5 cm',
    },
  },
  {
    id: 'ca-b6546',
    sku: 'CA-B6546',
    name: 'Mini Torreta Preventiva Domo Ámbar CA-B6546',
    shortDescription: 'Domo ámbar envolvente de policarbonato con múltiples patrones de destello preventivo.',
    description: 'Torreta preventiva compacta en tecnología de LEDs con domo ámbar de alto contraste. Ideal para vehículos utilitarios, obras viales, vigilancia y mantenimiento.',
    category: 'mini-burbujas',
    units: ['grua', 'seguridad', 'montacargas'],
    brand: 'Código Ámbar',
    price: 790,
    originalPrice: 950,
    badge: 'Oferta',
    lightMode: 'amber',
    images: [imgMiniKf26_1, imgMiniKf26_2],
    alt: 'Mini torreta preventiva con domo ámbar de policarbonato modelo CA-B6546',
    specs: {
      voltage: '12–24 VDC',
      power: 'LEDs SMD de alto brillo',
      mounting: 'Magnética o permanente',
      protection: 'IP67 intemperie',
      warranty: 'Hasta 3 años de garantía',
      dimensions: '41.5 × 13.5 × 20 cm',
    },
  },
  {
    id: 'ca24',
    sku: 'CA24',
    name: 'Torreta Tipo Burbuja LED Ámbar CA24',
    shortDescription: 'Operación a 12–24 VDC con opción de montaje magnético o permanente para montacargas y almacén.',
    description: 'Torreta tipo burbuja de LEDs color ámbar sin partes mecánicas móviles, diseñada para montacargas, maquinaria industrial, unidades de patio y seguridad.',
    category: 'mini-burbujas',
    units: ['montacargas', 'grua', 'seguridad'],
    brand: 'Código Ámbar',
    price: 540,
    lightMode: 'amber',
    images: [imgBurbujaWl57],
    alt: 'Torreta tipo burbuja LED color ámbar modelo CA24 para montacargas y seguridad industrial',
    specs: {
      voltage: '12–24 VDC',
      power: 'LEDs de bajo consumo',
      mounting: 'Magnética o permanente a toldo',
      protection: 'IP67 polvo y humedad',
      warranty: 'Hasta 3 años de garantía',
      dimensions: '20 × 15 cm',
    },
  },
  {
    id: 'ca25',
    sku: 'CA25',
    name: 'Torreta Tipo Burbuja Industrial Domo Alto CA25',
    shortDescription: 'Torreta burbuja LED ámbar de 20 × 15 cm para maquinaria pesada, grúas y montacargas.',
    description: 'Baliza tipo burbuja de LEDs de alta visibilidad con base reforzada para uso rudo en patios logísticos, plantas industriales y flotillas de servicio.',
    category: 'mini-burbujas',
    units: ['montacargas', 'grua'],
    brand: 'Código Ámbar',
    price: null, // Cotizar
    lightMode: 'amber',
    images: [imgBurbujaWl100],
    alt: 'Torreta tipo burbuja LED ámbar modelo CA25 de uso industrial',
    specs: {
      voltage: '12–24 VDC',
      power: 'Corona LED 360°',
      mounting: 'Magnética o permanente con tornillería',
      protection: 'IP67 uso rudo',
      warranty: 'Hasta 4 años de garantía',
      dimensions: '20 × 15 cm',
    },
  },

  // ── SIRENAS Y BOCINAS ────────────────────────────────────────────────────
  {
    id: 'ca109',
    sku: 'CA109',
    name: 'Sirena Electrónica 100 W con 6 Tonos y Micrófono CA109',
    shortDescription: 'Sirena vehicular de 100 W a 12 VDC con 6 tonos oficiales, perifoneo y botones auxiliares.',
    description: 'Sirena electrónica de 100 W de potencia con 6 tonos de emergencia, micrófono para voceo y controles frontales integrados para accionar luces desde el tablero.',
    category: 'sirenas-bocinas',
    units: ['patrulla', 'ambulancia', 'grua', 'seguridad'],
    brand: 'Código Ámbar',
    price: 1850,
    badge: 'Más vendido',
    lightMode: 'blue',
    images: [imgSirena100_1, imgSirena100_2],
    alt: 'Sirena electrónica vehicular de 100 watts con 6 tonos y micrófono modelo CA109',
    specs: {
      voltage: '12 VDC',
      power: '100 W de potencia',
      decibels: '6 tonos + micrófono PA',
      mounting: 'Soporte metálico para tablero o consola',
      protection: 'Chasis metálico ventilado',
      warranty: 'Hasta 3 años de garantía',
    },
  },
  {
    id: 'cat8',
    sku: 'CAT8',
    name: 'Sirena a Control Remoto con Botonera Iluminada CAT8',
    shortDescription: 'Módulo amplificador oculto de 100 W con mando compacto retroiluminado y micrófono.',
    description: 'Sirena electrónica a control remoto que permite instalar el módulo principal oculto bajo el asiento o tablero y operar todos los tonos e interruptores de luces desde su control de mano.',
    category: 'sirenas-bocinas',
    units: ['patrulla', 'ambulancia'],
    brand: 'Código Ámbar',
    price: null, // Cotizar
    lightMode: 'red-blue',
    images: [imgSirenaHt85],
    alt: 'Sirena electrónica a control remoto de 100 watts con botonera iluminada modelo CAT8',
    specs: {
      voltage: '12 VDC',
      power: '100 W salida de audio + control de luces',
      decibels: 'Tonos Wail, Yelp, Hi-Lo y Horn',
      mounting: 'Módulo oculto + mando en cabina',
      protection: 'Salidas protegidas con fusible',
      warranty: 'Hasta 4 años de garantía',
    },
  },
  {
    id: 'mot-ca3209',
    sku: 'MOT-CA3209',
    name: 'Sirena / Bocina para Motocicleta 30 W MOT-CA3209',
    shortDescription: 'Cono de ABS resistente a intemperie, 30 W de potencia (105 dB) y botonera para manubrio.',
    description: 'Sirena con bocina integrada para motocicleta fabricada en ABS de alta resistencia. Entrega 30 W de potencia y 105 dB con mando directo al manubrio.',
    category: 'sirenas-bocinas',
    units: ['moto'],
    brand: 'Código Ámbar',
    price: 1150,
    lightMode: 'blue',
    images: [imgSirenaMotoM30, imgSirenaMotoScs],
    alt: 'Sirena con bocina de 30 watts y 105 decibeles para motocicleta modelo MOT-CA3209',
    specs: {
      voltage: '12 VDC',
      power: '30 W de potencia',
      decibels: '105 dB',
      mounting: 'A defensa de motocicleta + control al manubrio',
      protection: 'IP67 cono de ABS',
      warranty: 'Hasta 2 años de garantía',
    },
  },
  {
    id: 'ca105',
    sku: 'CA15',
    name: 'Bocina de Uso Rudo 100 W para Sirena CA15',
    shortDescription: 'Bocina vehicular de 100 W a 12 VDC lista para instalarse detrás de parrilla o en defensa.',
    description: 'Bocina de 100 W de potencia para sirena electrónica de patrulla, ambulancia o unidad de emergencia. Construcción sólida resistente al calor del motor y lluvia.',
    category: 'sirenas-bocinas',
    units: ['patrulla', 'ambulancia', 'grua', 'seguridad'],
    brand: 'Código Ámbar',
    price: 1490,
    lightMode: 'blue',
    images: [imgBocinaXyd200, imgBocinaEs333],
    alt: 'Bocina de uso rudo de 100 watts para sirena vehicular modelo CA15',
    specs: {
      voltage: '12 VDC · 8 Ω',
      power: '100 W de potencia',
      decibels: 'Alta proyección frontal',
      mounting: 'Escuadra metálica ajustable',
      protection: 'IP67 uso rudo exterior',
      warranty: 'Hasta 4 años de garantía',
      dimensions: '20.9 × 13.4 × 14.6 cm',
    },
  },
  {
    id: 'ca56-bocina',
    sku: 'CA56',
    name: 'Bocina Compacta 100 W (122 dB) para Patrulla CA56',
    shortDescription: 'Diseño delgado de 100 W de potencia e intensidad sonora de 122 dB para espacios reducidos.',
    description: 'Bocina vehicular de perfil compacto con 100 W de potencia y 122 dB de intensidad sonora, ideal para montarse detrás de parrillas modernas con poco espacio.',
    category: 'sirenas-bocinas',
    units: ['patrulla', 'ambulancia', 'seguridad'],
    brand: 'Código Ámbar',
    price: 1680,
    outOfStock: true, // Para probar modal "Avísame"
    lightMode: 'red-blue',
    images: [imgBocinaPvha4100],
    alt: 'Bocina compacta de 100 watts y 122 decibeles para patrulla modelo CA56',
    specs: {
      voltage: '12 VDC',
      power: '100 W de potencia',
      decibels: '122 dB',
      mounting: 'Soporte plano multiposición',
      protection: 'IP67 sellada contra agua y polvo',
      warranty: 'Hasta 4 años de garantía',
    },
  },

  // ── VISERA, PARRILLA, EMERGENCIA Y ESTROBOS ──────────────────────────────
  {
    id: 'ca5r',
    sku: 'CA5R',
    name: 'Luz Perimetral de Advertencia 66 LEDs Roja CA5R',
    shortDescription: 'Plafón exterior con 66 LEDs ultrabrillantes a 12 VDC y bisel cromado para ambulancia.',
    description: 'Luz de advertencia perimetral equipada con 66 LEDs brillantes en color rojo para montaje lateral o trasero en carrocerías de ambulancia y unidades de emergencia.',
    category: 'visera-parrilla-estrobos',
    units: ['ambulancia'],
    brand: 'Código Ámbar',
    price: null, // Cotizar
    lightMode: 'red',
    images: [imgPerimetral295_1, imgPerimetral295_2, imgPerimetral595_1],
    alt: 'Luz perimetral de advertencia roja de 66 LEDs con bisel cromado modelo CA5R',
    specs: {
      voltage: '12 VDC',
      power: '66 LEDs brillantes',
      mounting: 'Superficial con empaque y bisel cromado',
      protection: 'Uso exterior automotriz',
      warranty: 'Hasta 4 años de garantía',
    },
  },
  {
    id: 'ca129',
    sku: 'CA129',
    name: 'Super Kit de Estrobos Federal Signal 416129 (4 Lámparas) CA129',
    shortDescription: 'Kit de 2 pares de lámparas estroboscópicas ocultas a 12 VDC para faros y calaveras.',
    description: 'Super Kit Silver Series con 2 pares de lámparas para instalar dentro de faros y calaveras originales, manteniendo una apariencia discreta cuando el equipo está apagado.',
    category: 'visera-parrilla-estrobos',
    units: ['patrulla', 'ambulancia', 'seguridad'],
    brand: 'Federal Signal',
    price: null, // Cotizar
    lightMode: 'red-blue',
    images: [imgEstrobosFederal, imgEstrobosPve8c],
    alt: 'Super kit de estrobos ocultos Federal Signal Silver Series de 4 lámparas modelo CA129',
    specs: {
      voltage: '12 VDC',
      power: '2 pares de lámparas con fuente',
      mounting: 'Oculto en faros y calaveras',
      protection: 'Cabezales sellados contra humedad',
      warranty: 'Hasta 5 años de garantía',
    },
  },
  {
    id: 'ca520x',
    sku: 'CA520X',
    name: 'Luz de Advertencia Interior para Visera Rojo/Azul CA520X',
    shortDescription: '2 módulos interiores de 8 LEDs cada uno a 12 VDC con visera antirreflejo hacia cabina.',
    description: 'Luz de advertencia para interior de parabrisas integrada por 2 módulos de 8 LEDs cada uno a 12 VDC. Diseño discreto que evita reflejos molestos hacia el conductor.',
    category: 'visera-parrilla-estrobos',
    units: ['patrulla', 'seguridad'],
    brand: 'Código Ámbar',
    price: 1750,
    badge: 'Nuevo',
    lightMode: 'red-blue',
    images: [imgViseraXll106, imgViseraPvt18],
    alt: 'Luz de advertencia interior para visera de parabrisas modelo CA520X',
    specs: {
      voltage: '12 VDC',
      power: '2 módulos × 8 LEDs (16 LEDs)',
      mounting: 'Interior en parabrisas / visera',
      protection: 'Carcasa con pantalla antirreflejo',
      warranty: 'Hasta 3 años de garantía',
    },
  },
  {
    id: 'ca29rb',
    sku: 'CA29RB',
    name: 'Luz Auxiliar de Parrilla 3 LEDs (16 Patrones) CA29RB',
    shortDescription: 'Módulo compacto de 3 poderosos LEDs a 12 VDC para parrilla, defensa, estribos o moto.',
    description: 'Luz auxiliar de 3 LEDs de alta intensidad con 16 patrones de destello a 12 VDC. Tamaño compacto ideal para parrillas frontales, portaplacas, costados o motocicletas.',
    category: 'visera-parrilla-estrobos',
    units: ['patrulla', 'ambulancia', 'moto', 'grua', 'seguridad'],
    brand: 'Código Ámbar',
    price: 520,
    lightMode: 'red',
    images: [imgParrillaPvc3_1, imgParrillaPvc3_2, imgParrillaPvc4_1],
    alt: 'Módulo de luz auxiliar para parrilla de 3 LEDs modelo CA29RB',
    specs: {
      voltage: '12 VDC',
      power: '3 LEDs de alto brillo · 16 patrones',
      mounting: 'Superficial con bisel y empaque',
      protection: 'Sellado contra agua y polvo',
      warranty: 'Hasta 4 años de garantía',
    },
  },

  // ── BARRAS LED Y CONTROLADORES ───────────────────────────────────────────
  {
    id: 'ca56r',
    sku: 'CA56R',
    name: 'Barra de Luz de Advertencia LED 8 Módulos CA56R',
    shortDescription: 'Barra direccional y de advertencia en tecnología LED a 12 VDC para medallón, patrulla o grúa.',
    description: 'Barra de luz de advertencia con 8 módulos ópticos en tecnología LED a 12 VDC para señalización trasera o frontal. Temporalmente agotada para demostración de alerta de stock.',
    category: 'barras-controladores',
    units: ['patrulla', 'grua', 'ambulancia', 'seguridad'],
    brand: 'Código Ámbar',
    price: 2690,
    outOfStock: true, // Segundo producto agotado para probar "Avísame"
    lightMode: 'amber',
    images: [imgBarraXll1084_1, imgBarraXll1084_2, imgBarraX3214],
    alt: 'Barra de luz de advertencia en tecnología LED de 8 módulos modelo CA56R',
    specs: {
      voltage: '12 VDC',
      power: '8 módulos LED de alta visibilidad',
      mounting: 'Soportes ajustables en ángulo',
      protection: 'Chasis de aluminio para intemperie',
      warranty: 'Hasta 3 años de garantía',
    },
  },
  {
    id: 'ca2l',
    sku: 'CA2L',
    name: 'Controlador de 7 Interruptores para Barra de Luces CA2L',
    shortDescription: 'Botonera de cabina con 7 interruptores iluminados y protección con fusibles independientes.',
    description: 'Caja controladora con 7 interruptores iluminados para operar de manera ordenada torreta, luces de parrilla, visera, estrobos y accesorios auxiliares desde la cabina.',
    category: 'barras-controladores',
    units: ['patrulla', 'ambulancia', 'grua', 'seguridad'],
    brand: 'Código Ámbar',
    price: 1180,
    lightMode: 'red',
    images: [imgControladorSsw7l, imgControladorX303n],
    alt: 'Caja controladora de 7 interruptores iluminados para luces de emergencia modelo CA2L',
    specs: {
      voltage: '12 VDC',
      power: '7 circuitos con fusibles integrados',
      mounting: 'Escuadra metálica para tablero',
      protection: 'Gabinete metálico reforzado',
      warranty: 'Hasta 2 años de garantía',
    },
  },

  // ── ALARMAS DE REVERSA ───────────────────────────────────────────────────
  {
    id: 'ca8663',
    sku: 'CA8663',
    name: 'Sirena de Reversa Sellada 12–24 V CA8663',
    shortDescription: 'Alarma acústica de marcha atrás sellada contra polvo y humedad para camiones, grúas y flotillas.',
    description: 'Sirena de reversa de uso rudo totalmente sellada contra polvo y humedad con operación multivoltaje de 12 a 24 VDC para grúas, camionetas de carga y maquinaria.',
    category: 'alarmas-reversa',
    units: ['grua', 'montacargas'],
    brand: 'Código Ámbar',
    price: 480,
    lightMode: 'amber',
    images: [imgAlarmaX600],
    alt: 'Sirena de reversa sellada contra polvo y humedad 12 a 24 volts modelo CA8663',
    specs: {
      voltage: '12–24 VDC',
      power: 'Alarma acústica de reversa',
      decibels: '107 dB',
      mounting: 'Base universal ranurada al chasis',
      protection: 'IP67 sellada contra polvo y humedad',
      warranty: 'Hasta 3 años de garantía',
    },
  },
  {
    id: 'ca574',
    sku: 'CA574',
    name: 'Sirena de Reversa Multivoltaje 12–48 V Uso Pesado CA574',
    shortDescription: 'Amplio rango de 12 a 48 VDC ideal para montacargas eléctricos, camiones y maquinaria industrial.',
    description: 'Sirena de reversa de alto desempeño con operación de 12 a 48 VDC, sellada contra polvo, agua y vibración para almacenes industriales, montacargas y unidades pesadas.',
    category: 'alarmas-reversa',
    units: ['grua', 'montacargas', 'ambulancia'],
    brand: 'Código Ámbar',
    price: null, // Cotizar
    lightMode: 'amber',
    images: [imgAlarmaSa951],
    alt: 'Sirena de reversa multivoltaje de 12 a 48 volts uso pesado modelo CA574',
    specs: {
      voltage: '12–48 VDC',
      power: 'Uso industrial continuo',
      decibels: '97–112 dB',
      mounting: 'Soporte reforzado de 2 pernos',
      protection: 'IP67 sellada contra polvo y humedad',
      warranty: 'Hasta 4 años de garantía',
    },
  },

  // ── RADIOS Y BICICLETA ───────────────────────────────────────────────────
  {
    id: 'ic-f3003',
    sku: 'IC-F3003/18',
    name: 'Radio Portátil Analógico VHF 5 W (16 Canales) IC-F3003/18',
    shortDescription: 'Transceptor portátil ICOM de 5 W y 16 canales con audio potente y carcasa de uso rudo.',
    description: 'Radio portátil analógico marca ICOM modelo IC-F3003/18 con 5 W de potencia en banda VHF y 16 canales programables. Fácil operación y gran autonomía de batería para rondines y coordinación operativa.',
    category: 'radios-bici',
    units: ['patrulla', 'seguridad', 'grua', 'montacargas', 'bicicleta'],
    brand: 'ICOM',
    price: 3690,
    lightMode: 'amber',
    images: [imgRadioIcf3003, imgRadioIcf3013],
    alt: 'Radio portátil analógico VHF ICOM IC-F3003/18 de 5 watts y 16 canales',
    specs: {
      voltage: 'Batería recargable Li-Ion (cargador incluido)',
      power: '5 W VHF (136–174 MHz) · 16 canales',
      decibels: 'Audio frontal de alta claridad',
      mounting: 'Clip de cinturón incluido',
      protection: 'Gabinete resistente a polvo y salpicaduras',
      warranty: 'Hasta 3 años de garantía',
    },
  },
  {
    id: 'ic-f5023',
    sku: 'IC-F5023',
    name: 'Radio Móvil Vehicular VHF 50 W ICOM IC-F5023',
    shortDescription: 'Radio móvil de 50 W de potencia con pantalla alfanumérica y micrófono de palma para unidad o base.',
    description: 'Radio móvil vehicular marca ICOM de 50 W en banda VHF (136–174 MHz) para instalación fija en patrullas, ambulancias, grúas o centrales de despacho.',
    category: 'radios-bici',
    units: ['patrulla', 'ambulancia', 'grua', 'seguridad'],
    brand: 'ICOM',
    price: null, // Cotizar
    lightMode: 'blue',
    images: [imgRadioMovil5023],
    alt: 'Radio móvil vehicular VHF de 50 watts marca ICOM modelo IC-F5023',
    specs: {
      voltage: '13.6 VDC vehicular',
      power: '50 W VHF (136–174 MHz)',
      decibels: 'Bocina frontal integrada de 4 W',
      mounting: 'Soporte metálico para tablero con micrófono',
      protection: 'Chasis de aluminio fundido',
      warranty: 'Hasta 3 años de garantía',
    },
  },
  {
    id: 'ca75',
    sku: 'CA75',
    name: 'Luz Ultrabrillante Multicolor para Bicicleta CA75',
    shortDescription: 'Luz de seguridad multicolor y multiposición recargable para patrullaje y vigilancia en bicicleta.',
    description: 'Luz ultrabrillante de seguridad modelo CA75 con funciones multicolor y soporte multiposición de colocación rápida para bicicletas de vigilancia y seguridad.',
    category: 'radios-bici',
    units: ['bicicleta', 'seguridad'],
    brand: 'Código Ámbar',
    price: 890,
    badge: 'Nuevo',
    lightMode: 'red-blue',
    images: [imgBiciCa75, imgBiciCa48],
    alt: 'Luz ultrabrillante de seguridad multicolor para bicicleta modelo CA75',
    specs: {
      voltage: 'Batería interna recargable USB',
      power: 'LED COB multicolor alto brillo',
      mounting: 'Abrazadera multiposición para poste o manubrio',
      protection: 'IP67 resistente a lluvia',
      warranty: '1 año de garantía',
    },
  },
];
