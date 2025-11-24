import { Tabs } from 'expo-router';
import React from 'react';

import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAppStore } from '@/store/use-app-store';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const role = useAppStore((state) => state.role);

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        headerShown: false,
        tabBarButton: HapticTab,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Farmer Hub',
          href: role === 'dealer' ? null : undefined,
          tabBarIcon: ({ color }) => <IconSymbol size={26} name="speedometer" color={color} />,
        }}
      />
      <Tabs.Screen
        name="dealer-dashboard"
        options={{
          title: 'Dealer Hub',
          href: role === 'dealer' ? undefined : null,
          tabBarIcon: ({ color }) => <IconSymbol size={26} name="building.2.crop.circle" color={color} />,
        }}
      />
      <Tabs.Screen
        name="dealers"
        options={{
          title: 'Dealers',
          tabBarIcon: ({ color }) => <IconSymbol size={26} name="mappin.and.ellipse" color={color} />,
        }}
      />
      <Tabs.Screen
        name="advisory"
        options={{
          title: 'Advisory',
          href: role === 'dealer' ? null : undefined,
          tabBarIcon: ({ color }) => <IconSymbol size={26} name="leaf.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="disease"
        options={{
          title: 'Disease',
          href: role === 'dealer' ? null : undefined,
          tabBarIcon: ({ color }) => <IconSymbol size={26} name="camera.viewfinder" color={color} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color }) => <IconSymbol size={26} name="gearshape.fill" color={color} />,
        }}
      />
    </Tabs>
  );
}
