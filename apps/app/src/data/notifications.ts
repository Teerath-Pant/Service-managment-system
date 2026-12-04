// Sample inbox. Replace with notifications from the API (and push notifications via expo-notifications).
export type NoticeKind = 'booking' | 'offer' | 'reminder' | 'update';

export type Notice = {
  id: string;
  kind: NoticeKind;
  title: string;
  body: string;
  at: number;
  read: boolean;
  /** Opens this booking when tapped. */
  orderId?: string;
};

const HOUR = 3_600_000;
const now = Date.now();

export const SAMPLE_NOTICES: Notice[] = [
  { id: 'n1', kind: 'offer', title: 'Flat ₹250 off deep cleaning', body: 'Use CLEAN250 on bookings above ₹999. Valid this week only.', at: now - 2 * HOUR, read: false },
  { id: 'n2', kind: 'reminder', title: 'AC service due', body: 'It’s been 6 months since your last AC service. Book before the summer rush.', at: now - 26 * HOUR, read: false },
  { id: 'n3', kind: 'booking', title: 'How was Sparkle Home Cleaning?', body: 'Rate your bathroom deep clean and help others choose.', at: now - 3 * 24 * HOUR, read: true, orderId: 'HEM3K9Q2' },
  { id: 'n4', kind: 'update', title: 'Pay after service is here', body: 'Book now and pay the professional by cash or UPI once the job is done.', at: now - 6 * 24 * HOUR, read: true },
];
