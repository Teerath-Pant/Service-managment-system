import { Redirect } from 'expo-router';

import { useSessionUser } from '@/lib/auth-client';

/** Sends a stored session straight to its home: customers to /home, partners to /partner. */
export default function Index() {
  const { user, role, isPending } = useSessionUser();
  if (isPending) return null; // the splash overlay covers this frame
  if (!user) return <Redirect href="/onboarding" />;
  return <Redirect href={role === 'partner' ? '/partner' : '/home'} />;
}
