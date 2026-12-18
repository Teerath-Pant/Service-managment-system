/**
 * Every colour in the app lives in this file.
 * Components read the light or dark set through `useTheme()` (hooks/use-theme.ts).
 * `common`, `tiles` and `promos` look the same in both modes.
 *
 * OdyNow brand: blue (#2952FE) leads, for main buttons, the home header and icons;
 * orange (#FC7A1D) is the small spark, for badges, discounts and the active tab.
 */

const light = {
  isDark: false,

  // Surfaces: a clean white page, white cards with a light cool border, and light-grey fills
  // for search, inputs, chips and tiles, so blocks separate without the screen feeling glaring.
  bg: '#FFFFFF',
  /** Grey page behind white section cards (cart). */
  canvas: '#F2F4F8',
  surface: '#FFFFFF',
  field: '#F3F4F6',
  thumb: '#FFFFFF',
  line: '#E8EAED',
  /** Empty part of switches and progress rings. */
  track: '#D1D5DB',
  scrim: 'rgba(15,26,82,0.42)',

  // Text: neutral greys, in step with the cool grey fills.
  fg: '#111827',
  muted: '#6B7280',
  faint: '#9CA3AF',

  // Brand orange from the logo's flag. Use sparingly (2–3 spots a screen): badges, the active tab,
  // links, discounts, the selected chip. White text does not read on `brand` at body size,
  // so `brand` is for fills and icons, `brandInk` for orange text (5.1:1 on white).
  brand: '#FC7A1D',
  brandInk: '#B4510C',
  brandSoft: '#FFF2E8',

  // Menu and tab icons: brand-blue strokes with a soft blue fill (duotone).
  icon: '#2952FE',
  iconSoft: '#EAEFFF',
  /** Home header: the brand-blue band that fades into the page below it. White text on it. */
  head: '#2952FE',
  /** Coloured page headers (booking, cart, checkout, notifications): the same blue as the home header. White text on it. */
  live: '#2952FE',

  // Accent fills (selected chips, the cart bar), and the text and icons drawn on them: deep navy.
  accent: '#0F1A52',
  onAccent: '#FFFFFF',
  onAccentMuted: 'rgba(255,255,255,0.86)',
  onAccentFaint: 'rgba(255,255,255,0.22)',
  accentSoft: '#E3E8FA',
  accentInk: '#0A1240',
  accentShadow: '#081038',

  // Main action buttons, focused fields and checkboxes: brand blue (white text 5.6:1).
  primary: '#2952FE',
  onPrimary: '#FFFFFF',

  // Status, each with a soft tint for pills and banners behind it.
  good: '#15803D',
  goodSoft: '#ECFDF3',
  /** Finished bookings and jobs. */
  done: '#2952FE',
  doneSoft: '#EEF2FF',
  warn: '#D97706',
  warnSoft: '#FFF7E6',
  danger: '#DC2626',
  /** Soft halo behind danger icons. */
  dangerSoft: '#FEECEC',
  verified: '#2952FE',
  heartOff: '#111827',

  // Raised thumb of the booking switch
  thumbShadow: '#0F1A52',
  thumbShadowOpacity: 0.14,
};

export type Theme = typeof light;

const dark: Theme = {
  isDark: true,

  // Cool navy-black, in step with the blue brand.
  bg: '#0B0D14',
  canvas: '#0B0D14',
  surface: '#151823',
  field: '#181C28',
  thumb: '#30364A',
  line: '#232838',
  track: '#30364A',
  scrim: 'rgba(0,0,0,0.6)',

  fg: '#F4F6FC',
  muted: '#9BA1B5',
  faint: '#5F667D',

  brand: '#FF8A3D',
  brandInk: '#FF9A4D',
  brandSoft: 'rgba(252,122,29,0.16)',

  // Dark mode keeps icons monochrome.
  icon: '#F4F6FC',
  iconSoft: 'rgba(255,255,255,0.08)',
  // Deep brand blue: blue identity without a glaring band at night.
  head: '#17246B',
  // Same as the home header at night.
  live: '#17246B',

  // Inverted on dark: a navy accent would vanish into the background.
  accent: '#F4F6FC',
  onAccent: '#0B0D14',
  onAccentMuted: 'rgba(11,13,20,0.72)',
  onAccentFaint: 'rgba(11,13,20,0.14)',
  accentSoft: '#2A3045',
  accentInk: '#EEF1FA',
  accentShadow: '#000000',

  // A lighter brand blue, so it stands off the dark page (white text 5:1).
  primary: '#3B5EFF',
  onPrimary: '#FFFFFF',

  good: '#4ADE80',
  goodSoft: 'rgba(74,222,128,0.14)',
  done: '#6B87FF',
  doneSoft: 'rgba(107,135,255,0.16)',
  warn: '#F5B13D',
  warnSoft: 'rgba(245,177,61,0.14)',
  danger: '#F87171',
  dangerSoft: 'rgba(248,113,113,0.14)',
  verified: '#6B87FF',
  heartOff: '#F4F6FC',

  thumbShadow: '#000000',
  thumbShadowOpacity: 0.4,
};

export const themes = { light, dark };

/** Same in both modes. */
/** Deep green of the booking-confirmed screen, behind white text in both themes (white on it is 4.6:1). */
export const SUCCESS_GREEN = '#16883F';

export const common = {
  star: '#F5A623',
  /** A liked heart; reads on white buttons and dark cards alike. */
  heart: '#F43F5E',
  white: '#FFFFFF',
  /** Icons and badges on the white round buttons that float over photos. */
  ink: '#111111',
  shadow: '#000000',
  plateRing: 'rgba(255,255,255,0.9)',
  /** Secondary text and round button fills on the coloured home header. */
  onHeadMuted: 'rgba(255,255,255,0.8)',
  onHeadFill: 'rgba(255,255,255,0.18)',
  /** In-app navigation: the route line, its darker edge (also the turn banner), and the partner's dot. */
  route: '#2952FE',
  routeEdge: '#1A33B8',
};

/**
 * Toasts stand out from the screen, like Linear or Vercel: a near-black card in light mode,
 * a lighter slate card in dark mode. Each set's status colours read on its own card.
 */
export const toastColors = {
  onLight: {
    bg: '#12141C',
    border: 'rgba(255,255,255,0.09)',
    title: '#F4F6FC',
    body: 'rgba(244,246,252,0.64)',
    button: 'rgba(255,255,255,0.1)',
    success: '#4ADE80',
    error: '#F87171',
    warning: '#F5B13D',
    info: '#6B87FF',
  },
  // Raised slate: clearly above the near-black screen without a white flash.
  onDark: {
    bg: '#262B3B',
    border: 'rgba(255,255,255,0.14)',
    title: '#F4F6FC',
    body: 'rgba(244,246,252,0.7)',
    button: 'rgba(255,255,255,0.12)',
    success: '#4ADE80',
    error: '#F87171',
    warning: '#F5B13D',
    info: '#6B87FF',
  },
};

/** Toast card per situation (white icon and text on top). Plain `toast()` is info. */
export const toastTone = {
  success: '#16A34A',
  error: '#DC2626',
  warning: '#D97706',
  info: '#2952FE',
};

/** Logo colours. `blue` and `orange` are baked into the assets/images icon PNGs and app.json; keep them in step. */
export const brand = {
  blue: '#2952FE',
  /** Deeper blue for gradients that start on `blue` (splash). */
  blueDeep: '#1A33B8',
  orange: '#FC7A1D',
  // Warm orange pair for pins and celebration bits (the names are from the old logo's smile).
  smileFrom: '#FFA654',
  smileTo: '#FC7A1D',
};

/** Soft tile behind each service icon: `bg` fill, `ink` icon colour. */
export const tiles = {
  cleaning: { bg: '#D7EEF2', ink: '#525A5C' },
  salon: { bg: '#F8DDE6', ink: '#5E5457' },
  grooming: { bg: '#E3E1F7', ink: '#56565E' },
  ac: { bg: '#DCEBFA', ink: '#54595F' },
  plumbing: { bg: '#D9EFE4', ink: '#525B57' },
  electrician: { bg: '#FBEFC8', ink: '#5F5B4C' },
  carpenter: { bg: '#EFE2D3', ink: '#5B5650' },
  painting: { bg: '#F6E0D3', ink: '#5D5550' },
  pest: { bg: '#E4ECD5', ink: '#575A51' },
};

/** Offer cards: gradient, text colour, and the button pill. */
export const promos = {
  // Berry, so it stands apart from the blue header above it and the green and yellow cards beside it.
  welcome: { gradient: ['#B0306A', '#6E1446'] as const, ink: '#FFFFFF', pill: '#FFFFFF', pillInk: '#6E1446' },
  plus: { gradient: ['#1F7A5C', '#0E4433'] as const, ink: '#FFFFFF', pill: '#FFFFFF', pillInk: '#0E4433' },
  summer: { gradient: ['#FFCB52', '#FF9F1C'] as const, ink: '#2A1803', pill: '#2A1803', pillInk: '#FFD877' },
};
