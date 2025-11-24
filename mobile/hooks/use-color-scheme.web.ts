import { useEffect, useState } from 'react';
import { useColorScheme as useRNColorScheme } from 'react-native';

import { useAppStore } from '@/store/use-app-store';

/**
 * To support static rendering, this value needs to be re-calculated on the client side for web
 */
export function useColorScheme() {
  const [hasHydrated, setHasHydrated] = useState(false);
  const preference = useAppStore((state) => state.themePreference);

  useEffect(() => {
    setHasHydrated(true);
  }, []);

  const systemScheme = useRNColorScheme();

  if (!hasHydrated) {
    return preference === 'dark' ? 'dark' : 'light';
  }

  if (preference === 'system') {
    return systemScheme;
  }

  return preference;
}
