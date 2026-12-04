import type { ImageSourcePropType } from 'react-native';

// Placeholder CC0 stock photos keyed by service id (sources in assets/images/photos/SOURCES.md).
// Swap for real photos or API image URLs ({ uri }) when they exist.
export const PHOTOS = {
  bathroom: require('@/assets/images/photos/bathroom.webp'),
  kitchen: require('@/assets/images/photos/kitchen.webp'),
  fullhome: require('@/assets/images/photos/fullhome.webp'),
  facial: require('@/assets/images/photos/facial.webp'),
  waxing: require('@/assets/images/photos/waxing.webp'),
  mani: require('@/assets/images/photos/mani.webp'),
  jet: require('@/assets/images/photos/jet.webp'),
  gas: require('@/assets/images/photos/gas.webp'),
  install: require('@/assets/images/photos/install.webp'),
  tap: require('@/assets/images/photos/tap.webp'),
  drain: require('@/assets/images/photos/drain.webp'),
  fitting: require('@/assets/images/photos/fitting.webp'),
  switch: require('@/assets/images/photos/switch.webp'),
  fan: require('@/assets/images/photos/fan.webp'),
  light: require('@/assets/images/photos/light.webp'),
  haircut: require('@/assets/images/photos/haircut.webp'),
  beard: require('@/assets/images/photos/beard.webp'),
  massage: require('@/assets/images/photos/massage.webp'),
  repair: require('@/assets/images/photos/repair.webp'),
  door: require('@/assets/images/photos/door.webp'),
  assembly: require('@/assets/images/photos/assembly.webp'),
  room: require('@/assets/images/photos/room.webp'),
  water: require('@/assets/images/photos/water.webp'),
  texture: require('@/assets/images/photos/texture.webp'),
  cockroach: require('@/assets/images/photos/cockroach.webp'),
  termite: require('@/assets/images/photos/termite.webp'),
  bedbug: require('@/assets/images/photos/bedbug.webp'),
  // Checkout address kinds.
  placeHome: require('@/assets/images/photos/place-home.webp'),
  placeWork: require('@/assets/images/photos/place-work.webp'),
  placeFamily: require('@/assets/images/photos/place-family.webp'),
  placeOther: require('@/assets/images/photos/place-other.webp'),
} satisfies Record<string, ImageSourcePropType>;
