import { useColorScheme } from 'react-native';

import { themes, type Theme } from '@/constants/colors';

/** Light or dark colour set, following the system setting. */
export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? themes.dark : themes.light;
}
