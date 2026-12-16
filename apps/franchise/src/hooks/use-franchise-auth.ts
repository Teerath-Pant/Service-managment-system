import { authClient } from "@shared/lib/auth-client";
import { useCallback, useState } from "react";
import { signInFranchise, signOutFranchise } from "@/lib/franchise-auth";
import type {
  FranchiseAuthSession,
  FranchiseLoginInput,
} from "@/schema/auth.schema";

export function useFranchiseAuth() {
  const { data, isPending: sessionPending, refetch } = authClient.useSession();
  const [mutating, setMutating] = useState(false);

  const session: FranchiseAuthSession | null =
    data?.user.role === "franchise"
      ? {
          authenticated: true,
          email: data.user.email,
          name: data.user.name,
          role: data.user.role,
        }
      : null;

  const login = useCallback(
    async (input: FranchiseLoginInput) => {
      setMutating(true);
      try {
        await signInFranchise(input);
        await refetch();
      } finally {
        setMutating(false);
      }
    },
    [refetch],
  );

  const logout = useCallback(async () => {
    setMutating(true);
    try {
      await signOutFranchise();
    } finally {
      setMutating(false);
    }
  }, []);

  return {
    session,
    isAuthenticated: session?.authenticated === true,
    isPending: sessionPending || mutating,
    login,
    logout,
    refreshSession: refetch,
  };
}
