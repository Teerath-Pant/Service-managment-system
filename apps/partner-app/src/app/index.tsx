import { Redirect } from 'expo-router';

import { useSessionUser } from '@/lib/shared/auth-client';

/** Partners only: a signed-in partner goes to the job list, everyone else to log in. */
export default function Index() {
  const { role, isPending } = useSessionUser();
  if (isPending) return null; // the splash overlay covers this frame
  return <Redirect href={role === 'partner' ? '/partner' : '/login'} />;
}
