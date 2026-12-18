import { useState } from 'react';
import { Appearance } from 'react-native';
import * as SecureStore from 'expo-secure-store';

import { APPEARANCE_KEY } from '@/constants/app';

export type AppearanceChoice = 'system' | 'light' | 'dark';

// Light until the user picks something else (System or Dark) in Edit profile.
const saved = (): AppearanceChoice => {
  const v = SecureStore.getItem(APPEARANCE_KEY);
  return v === 'system' || v === 'dark' ? v : 'light';
};

// Overrides the scheme useColorScheme() reports, so useTheme() and every screen follow it with no other change.
const apply = (choice: AppearanceChoice) => Appearance.setColorScheme(choice === 'system' ? 'unspecified' : choice);

/** Call once at startup, before the first screen renders. */
export const applySavedAppearance = () => apply(saved());

/** The current choice and a setter that applies it right away and remembers it. */
export function useAppearance() {
  const [choice, setChoice] = useState(saved);
  const set = (next: AppearanceChoice) => {
    setChoice(next);
    apply(next);
    SecureStore.setItem(APPEARANCE_KEY, next);
  };
  return [choice, set] as const;
}
