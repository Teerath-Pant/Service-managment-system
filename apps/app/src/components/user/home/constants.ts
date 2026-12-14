import { LinearTransition } from 'react-native-reanimated';

/** Address row: the part of the header that scrolls away. */
export const TOP_H = 56;
/** Header height under the status bar: was 122; +10 for the gap above the search now that it sits off the blue. */
export const HEADER_H = 132;
export const CART_H = 56;
export const PROMO_H = 148;

/** Layout transition for blocks that glide into place. */
export const MOVE = LinearTransition.duration(300);
