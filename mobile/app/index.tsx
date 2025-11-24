import { Redirect } from 'expo-router';

import { useAppStore } from '@/store/use-app-store';

export default function Index() {
  const role = useAppStore((state) => state.role);
  const token = useAppStore((state) => state.accessToken);

  if (!role || !token) {
    return <Redirect href="/auth/login" />;
  }

  return <Redirect href="/(tabs)" />;
}

