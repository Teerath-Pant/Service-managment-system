/**
 * Every colour in the app lives in this file.
 * Components read the light or dark set through `useTheme()` (hooks/use-theme.ts).
 * `common`, `tiles` and `promos` look the same in both modes.
 */

const light = {
  isDark: false,

  // Surfaces, Blinkit-style: a clean white page, white cards with a light neutral border, and cool light-grey
  // fills for search, inputs, chips and tiles, so blocks separate without the screen feeling glaring.
  bg: '#FFFFFF',
  surface: '#FFFFFF',
  field: '#F3F4F6',
  thumb: '#FFFFFF',
  line: '#E8EAED',
  /** Empty part of switches and progress rings. */
  track: '#D1D5DB',
  scrim: 'rgba(17,24,39,0.42)',

  // Text: neutral greys, in step with the cool grey fills.
  fg: '#111827',
  muted: '#6B7280',
  faint: '#9CA3AF',

  // Brand orange from the logo's smile. Use sparingly (2–3 spots a screen): badges, the active tab,
  // links, discounts, the selected chip. Main buttons stay `primary`; white text does not read on `brand`
  // at body size, so `brand` is for fills and icons, `brandInk` for orange text.
  brand: '#FF6A3D',
  brandInk: '#C2410C',
  brandSoft: '#FFF1EB',

  // Menu and tab icons, Flipkart-style: blue strokes with a soft blue fill (duotone).
  icon: '#2874F0',
  iconSoft: '#E3EEFF',
  /** Home header: a blue band that fades into the page below it. White text on it. */
  head: '#2874F0',
  /** Booking page header: deep charcoal, pairs with the black main button and lets status colours pop. White text on it. */
  live: '#1C1C1E',

  // Accent fills, and the text and icons drawn on them
  accent: '#111111',
  onAccent: '#FFFFFF',
  onAccentMuted: 'rgba(255,255,255,0.86)',
  onAccentFaint: 'rgba(255,255,255,0.22)',
  accentSoft: '#E6E6E6',
  accentInk: '#000000',
  accentShadow: '#0D0D0D',

  // Main action buttons, focused fields and checkboxes: always high contrast against `bg`
  primary: '#111111',
  onPrimary: '#FFFFFF',

  // Status, each with a soft tint for pills and banners behind it.
  good: '#15803D',
  goodSoft: '#ECFDF3',
  /** Finished bookings and jobs. */
  done: '#2563EB',
  doneSoft: '#EFF4FF',
  warn: '#D97706',
  warnSoft: '#FFF7E6',
  danger: '#DC2626',
  /** Soft halo behind danger icons. */
  dangerSoft: '#FEECEC',
  verified: '#2563EB',
  heartOff: '#111827',

  // Raised thumb of the booking switch
  thumbShadow: '#3A1D10',
  thumbShadowOpacity: 0.14,
};

export type Theme = typeof light;

const dark: Theme = {
  isDark: true,

  bg: '#0F0D0C',
  surface: '#1B1816',
  field: '#1E1B19',
  thumb: '#3A3430',
  line: '#2A2623',
  track: '#3A3430',
  scrim: 'rgba(0,0,0,0.6)',

  fg: '#FAF6F3',
  muted: '#A69D97',
  faint: '#5E5651',

  brand: '#FF7A4F',
  brandInk: '#FF9A6B',
  brandSoft: 'rgba(255,122,79,0.14)',

  // Dark mode keeps icons monochrome.
  icon: '#FAF6F3',
  iconSoft: 'rgba(255,255,255,0.08)',
  // Deep navy: blue identity without a glaring band at night.
  head: '#1B2C4D',
  // A step above `bg`, so the bar still reads as a bar at night.
  live: '#26221F',

  // Inverted on dark: a near-black accent would vanish into the background.
  accent: '#FAF6F3',
  onAccent: '#0F0D0C',
  onAccentMuted: 'rgba(15,13,12,0.72)',
  onAccentFaint: 'rgba(15,13,12,0.14)',
  accentSoft: '#313131',
  accentInk: '#F2EEEB',
  accentShadow: '#000000',

  primary: '#FAF6F3',
  onPrimary: '#0F0D0C',

  good: '#4ADE80',
  goodSoft: 'rgba(74,222,128,0.14)',
  done: '#60A5FA',
  doneSoft: 'rgba(96,165,250,0.14)',
  warn: '#F5B13D',
  warnSoft: 'rgba(245,177,61,0.14)',
  danger: '#F87171',
  dangerSoft: 'rgba(248,113,113,0.14)',
  verified: '#60A5FA',
  heartOff: '#FAF6F3',

  thumbShadow: '#000000',
  thumbShadowOpacity: 0.4,
};

export const themes = { light, dark };

/** Same in both modes. */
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
  route: '#2F7BF5',
  routeEdge: '#1A56C4',
};

/**
 * Toasts stand out from the screen, like Linear or Vercel: a near-black card in light mode,
 * a lighter graphite card in dark mode. Each set's status colours read on its own card.
 */
export const toastColors = {
  onLight: {
    bg: '#161412',
    border: 'rgba(255,255,255,0.09)',
    title: '#FAF6F3',
    body: 'rgba(250,246,243,0.64)',
    button: 'rgba(255,255,255,0.1)',
    success: '#4ADE80',
    error: '#F87171',
    warning: '#F5B13D',
    info: '#60A5FA',
  },
  // Raised warm graphite: clearly above the near-black screen without a white flash.
  onDark: {
    bg: '#2E2A27',
    border: 'rgba(255,255,255,0.14)',
    title: '#FAF6F3',
    body: 'rgba(250,246,243,0.7)',
    button: 'rgba(255,255,255,0.12)',
    success: '#4ADE80',
    error: '#F87171',
    warning: '#F5B13D',
    info: '#60A5FA',
  },
};

/** Toast card per situation (white icon and text on top). Plain `toast()` is info. */
export const toastTone = {
  success: '#16A34A',
  error: '#DC2626',
  warning: '#D97706',
  info: '#2874F0',
};

/** Logo colours (also baked into assets/images icon PNGs; keep both in step). */
export const brand = {
  tile: '#17120F',
  roof: '#FFFFFF',
  smileFrom: '#FFB547',
  smileTo: '#FF6A3D',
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
  welcome: { gradient: ['#171717', '#000000'] as const, ink: '#FFFFFF', pill: '#FFFFFF', pillInk: '#000000' },
  plus: { gradient: ['#1F7A5C', '#0E4433'] as const, ink: '#FFFFFF', pill: '#FFFFFF', pillInk: '#0E4433' },
  summer: { gradient: ['#FFCB52', '#FF9F1C'] as const, ink: '#2A1803', pill: '#2A1803', pillInk: '#FFD877' },
};
