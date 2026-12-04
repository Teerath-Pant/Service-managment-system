import { AtSign, CreditCard, Smartphone, Truck, type LucideIcon } from 'lucide-react-native';

import type { PaymentMethod } from '@/api/orders';
import type { Brand } from './components/brand-cluster';

export const METHODS: { key: PaymentMethod; title: string; note: string; icon: LucideIcon; brands?: Brand[] }[] = [
  { key: 'upi_app', title: 'UPI app', note: 'Pay with any UPI app on this phone', icon: Smartphone, brands: ['googlepay', 'phonepe', 'paytm'] },
  { key: 'upi_id', title: 'UPI ID', note: 'Get a payment request on your UPI ID', icon: AtSign, brands: ['googlepay', 'phonepe', 'paytm'] },
  { key: 'card', title: 'Credit or debit card', note: 'Enter card details on the secure payment page', icon: CreditCard, brands: ['visa', 'mastercard', 'americanexpress'] },
  { key: 'after_service', title: 'Pay after service', note: 'Cash or UPI once the job is done', icon: Truck },
];

export const methodTitle = (key: PaymentMethod) => METHODS.find((m) => m.key === key)?.title ?? key;

/** name@bank: 2+ characters, @, then the bank handle. */
export const isValidUpiId = (id: string) => /^[\w.-]{2,}@[a-z][a-z0-9]+$/i.test(id);
