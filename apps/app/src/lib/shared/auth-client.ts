import { expoClient } from '@better-auth/expo/client';
import { inferAdditionalFields } from 'better-auth/client/plugins';
import { createAuthClient } from 'better-auth/react';
import * as SecureStore from 'expo-secure-store';

/** The backend (apps/server). On a phone use your computer's LAN IP, not localhost. */
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';

/** Where the login library keeps the session cookie and its cached copy: `<prefix>_cookie`, `<prefix>_session_data`. */
const STORAGE_PREFIX = 'homeease';

/**
 * Wipes the saved session once it has expired. The library only stops sending an expired cookie and leaves it
 * in the phone's store. A cookie that is still valid (or one with no end date) is never touched.
 */
export function clearExpiredSession() {
  const key = `${STORAGE_PREFIX}_cookie`;
  try {
    const jar = JSON.parse(SecureStore.getItem(key) ?? '{}') as Record<string, { expires: string | null }>;
    const cookies = Object.values(jar);
    if (!cookies.length || !cookies.every((c) => c.expires && new Date(c.expires).getTime() < Date.now())) return;
    SecureStore.setItem(key, '{}');
    SecureStore.setItem(`${STORAGE_PREFIX}_session_data`, '{}');
  } catch {
    // Unreadable or missing: nothing worth clearing.
  }
}

/** better-auth client; the session cookie is kept in SecureStore and sent on every request. */
export const authClient = createAuthClient({
  baseURL: API_URL,
  plugins: [
    // `ps-user`: behind the live domain the server can answer with the customer web app's cookie name.
    expoClient({ scheme: 'odynow', storagePrefix: STORAGE_PREFIX, storage: SecureStore, cookiePrefix: ['better-auth', 'ps-user'] }),
    // Mirrors user.additionalFields in packages/auth/src/auth.ts.
    inferAdditionalFields({
      user: {
        phone: { type: 'string', required: false },
        role: { type: 'string', required: true, input: false },
        isActive: { type: 'boolean', required: true, input: false },
      },
    }),
  ],
});

export type Role = 'customer' | 'partner' | 'admin';

export const useSessionUser = () => {
  const { data, isPending, refetch } = authClient.useSession();
  return { user: data?.user ?? null, role: data?.user.role as Role | undefined, isPending, refetch };
};
