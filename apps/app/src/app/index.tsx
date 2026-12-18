import { Redirect } from 'expo-router';
import * as SecureStore from 'expo-secure-store';

import { ONBOARDED_KEY } from '@/constants/app';
import { useSessionUser } from '@/lib/shared/auth-client';

/** First launch shows the intro; guests then browse /home and log in only when they book. */
export default function Index() {
  const { user, role, isPending } = useSessionUser();
  if (isPending) return null; // the splash overlay covers this frame
  if (!user) return <Redirect href={SecureStore.getItem(ONBOARDED_KEY) ? '/home' : '/onboarding'} />;
  return <Redirect href={role === 'partner' ? '/partner' : '/home'} />;
}
  