// Sample past bookings so the Bookings tab has history. Replace with the user's bookings from the API.
import { priceCart } from '@/api/pricing';
import type { Order } from '@/store/app-store';

import { ADDRESSES } from './addresses';
import { PHOTOS } from './photos';
import { ART } from './pros';

const DAY = 24 * 60 * 60 * 1000;

export const SAMPLE_ORDERS: Order[] = [
  {
    id: 'HEM3K9Q2',
    items: [{ id: 'sparkle:bathroom:11 AM', name: 'Bathroom deep clean', price: 499, qty: 1, detail: 'Sparkle Home Cleaning', slot: 'Sat, 22 Nov, 11 AM', art: { ...ART.Cleaning, image: PHOTOS.bathroom } }],
    address: ADDRESSES[0],
    method: 'upi_app',
    bill: priceCart(499, null),
    status: 'paid',
    state: 'completed',
    placedAt: Date.now() - 12 * DAY,
  },
  {
    id: 'HEM1X7B4',
    items: [{ id: 'coolair:jet:3 PM', name: 'AC jet service', price: 549, qty: 2, detail: 'CoolAir Experts', slot: 'Mon, 17 Nov, 3 PM', art: { ...ART['AC repair'], image: PHOTOS.jet } }],
    address: ADDRESSES[1],
    method: 'after_service',
    bill: priceCart(1098, null),
    status: 'pay_after_service',
    state: 'cancelled',
    placedAt: Date.now() - 17 * DAY,
  },
];
