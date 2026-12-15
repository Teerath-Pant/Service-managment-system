import { useCallback, useState } from "react";
import {
  getFranchiseSession,
  signInFranchiseTemp,
  signOutFranchise,
} from "@/lib/franchise-auth";
import type {
  FranchiseAuthSession,
  FranchiseLoginInput,
} from "@/schema/auth.schema";

export function useFranchiseAuth() {
  const [session, setSession] = useState<FranchiseAuthSession | null>(() =>
    getFranchiseSession(),
  );
  const [isPending, setIsPending] = useState(false);

  const login = useCallback(async (input: FranchiseLoginInput) => {
    setIsPending(true);
    try {
      const nextSession = await signInFranchiseTemp(input);
      setSession(nextSession);
      return nextSession;
    } finally {
      setIsPending(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setIsPending(true);
    try {
      await signOutFranchise();
      setSession(null);
    } finally {
      setIsPending(false);
    }
  }, []);

  const refreshSession = useCallback(() => {
    setSession(getFranchiseSession());
  }, []);

  return {
    session,
    isAuthenticated: session?.authenticated === true,
    isPending,
    login,
    logout,
    refreshSession,
  };
}
