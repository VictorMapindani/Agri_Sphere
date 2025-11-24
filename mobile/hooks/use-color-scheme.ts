import { useColorScheme as useNativeColorScheme } from 'react-native';

import { useAppStore } from '@/store/use-app-store';

export function useColorScheme() {
  const preference = useAppStore((state) => state.themePreference);
  const systemScheme = useNativeColorScheme();

  if (preference === 'system') {
    return systemScheme;
  }

  return preference;
}
