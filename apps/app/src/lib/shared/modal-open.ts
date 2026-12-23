import { useEffect, useSyncExternalStore } from 'react';

// How many Modals are on screen. Each Modal draws its own toaster, so the app's root one hides meanwhile
// (it would show through the Modal's dimmed backdrop as a second, faded copy).
let open = 0;
const listeners = new Set<() => void>();
const set = (n: number) => {
  open = n;
  listeners.forEach((l) => l());
};

/** Call from a Modal's component with whether the Modal is on screen. */
export function useRegisterModal(shown: boolean) {
  useEffect(() => {
    if (!shown) return;
    set(open + 1);
    return () => set(open - 1);
  }, [shown]);
}

export const useModalOpen = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => open > 0,
  );
