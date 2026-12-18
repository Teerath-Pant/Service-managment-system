import { expoClient } from '@better-auth/expo/client';
import { inferAdditionalFields } from 'better-auth/client/plugins';
import { createAuthClient } from 'better-auth/react';
import * as SecureStore from 'expo-secure-store';

/** The backend (apps/server). On a phone use your computer's LAN IP, not localhost. */
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';

/** better-auth client; the session cookie is kept in SecureStore and sent on every request. */
export const authClient = createAuthClient({
  baseURL: API_URL,
  plugins: [
    expoClient({ scheme: 'odynowpartner', storagePrefix: 'odynowpartner', storage: SecureStore }),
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
