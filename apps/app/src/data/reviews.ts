// Sample reviews and assigned professionals. Replace with data from the API.
import type { Pro } from './pros';

export type ProReview = { id: string; name: string; rating: number; text: string; when: string; service: string };

const POOL: Omit<ProReview, 'id' | 'service'>[] = [
  { name: 'Ananya R.', rating: 5, text: 'Came on time, brought everything and left the place spotless. Booking again next month.', when: '2 days ago' },
  { name: 'Rahul M.', rating: 5, text: 'Very polite and careful with the furniture. Explained what was done before leaving.', when: '5 days ago' },
  { name: 'Sneha P.', rating: 4, text: 'Good work overall. Took a little longer than planned but the result was worth it.', when: '1 week ago' },
  { name: 'Vikram S.', rating: 5, text: 'Honest pricing, no surprise charges. Fixed it in one visit.', when: '2 weeks ago' },
  { name: 'Meera K.', rating: 5, text: 'Super professional. Wore a mask, used covers, cleaned up after. Highly recommend.', when: '3 weeks ago' },
  { name: 'Arjun T.', rating: 4, text: 'Nice and quick. Would have liked a call before arriving.', when: '1 month ago' },
];

/** A few reviews for a professional, picked from the pool so each page looks a little different. */
export function reviewsFor(pro: Pro): ProReview[] {
  const start = pro.id.length % POOL.length;
  return [...POOL.slice(start), ...POOL.slice(0, start)].slice(0, 5).map((r, i) => ({
    ...r,
    id: `${pro.id}-${i}`,
    service: pro.services[i % pro.services.length].name,
  }));
}

/** Share of ratings at 5, 4, 3, 2 and 1 stars, in percent, shaped by the average. */
export function ratingSplit(avg: number): number[] {
  const five = Math.round(Math.min(92, Math.max(40, (avg - 3.9) * 90)));
  const four = Math.round((100 - five) * 0.65);
  const three = Math.round((100 - five - four) * 0.6);
  const two = Math.round((100 - five - four - three) * 0.6);
  return [five, four, three, two, 100 - five - four - three - two];
}

/** The person a provider sends for a booking. */
export type Expert = { name: string; years: number; rating: number; jobs: string };

const EXPERTS: Record<string, Expert> = {
  sparkle: { name: 'Ravi Kumar', years: 6, rating: 4.9, jobs: '1.2k' },
  glow: { name: 'Pooja Sharma', years: 5, rating: 4.9, jobs: '980' },
  coolair: { name: 'Imran Khan', years: 8, rating: 4.8, jobs: '1.6k' },
  fixit: { name: 'Suresh Yadav', years: 10, rating: 4.7, jobs: '2.1k' },
  brightwire: { name: 'Manoj Verma', years: 7, rating: 4.8, jobs: '1.4k' },
  trimbar: { name: 'Aakash Gupta', years: 4, rating: 4.8, jobs: '760' },
  woodcraft: { name: 'Harish Patel', years: 12, rating: 4.7, jobs: '1.9k' },
  colorcoat: { name: 'Deepak Singh', years: 9, rating: 4.6, jobs: '640' },
  safenest: { name: 'Naveen Rao', years: 6, rating: 4.7, jobs: '1.1k' },
};

export const expertFor = (proId: string | undefined): Expert => (proId && EXPERTS[proId]) || { name: 'Your professional', years: 5, rating: 4.8, jobs: '1k' };
